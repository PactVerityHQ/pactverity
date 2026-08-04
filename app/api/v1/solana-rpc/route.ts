import { ApiInputError, readBoundedJson } from "../../../../lib/api-response";
import {
  OwnerRpcInputError,
  assertOwnerMintTransaction,
  parseOwnerRpcEnvelope,
} from "../../../../lib/solana-rpc-relay";

const SOLANA_MAINNET_RPCS = [
  "https://solana-rpc.publicnode.com",
  "https://api.mainnet-beta.solana.com",
] as const;
const WINDOW_MS = 60_000;
const REQUEST_LIMIT = 240;
const SEND_LIMIT = 4;
const counters = new Map<string, { startedAt: number; requests: number; sends: number }>();

const RESPONSE_HEADERS = {
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: RESPONSE_HEADERS });
}

function requestKey(request: Request) {
  return request.headers.get("cf-connecting-ip") ?? "unidentified";
}

function enforceSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const requestOrigin = new URL(request.url).origin;
  if (!origin || origin !== requestOrigin) {
    throw new OwnerRpcInputError(403, "The owner RPC relay accepts same-origin browser requests only.");
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") {
    throw new OwnerRpcInputError(403, "Cross-site RPC requests are not accepted.");
  }
}

function currentCounter(request: Request) {
  const now = Date.now();
  const key = requestKey(request);
  for (const [storedKey, stored] of counters) {
    if (now - stored.startedAt >= WINDOW_MS) counters.delete(storedKey);
  }
  let counter = counters.get(key);
  if (!counter || now - counter.startedAt >= WINDOW_MS) {
    if (!counter && counters.size >= 1_000) {
      throw new OwnerRpcInputError(429, "Owner RPC relay is temporarily at capacity.");
    }
    counter = { startedAt: now, requests: 0, sends: 0 };
    counters.set(key, counter);
  }
  return counter;
}

function enforceGeneralRateLimit(request: Request) {
  const counter = currentCounter(request);
  counter.requests += 1;
  if (counter.requests > REQUEST_LIMIT) {
    throw new OwnerRpcInputError(429, "Owner RPC relay rate limit reached. Wait one minute before reconciling.");
  }
}

function enforceSendRateLimit(request: Request) {
  const counter = currentCounter(request);
  counter.sends += 1;
  if (counter.sends > SEND_LIMIT) {
    throw new OwnerRpcInputError(429, "Owner transaction relay limit reached. Wait one minute before reconciling.");
  }
}

export async function POST(request: Request) {
  let id: string | number | null = null;
  try {
    enforceSameOrigin(request);
    enforceGeneralRateLimit(request);
    const input = await readBoundedJson(request, 12_000);
    const envelope = parseOwnerRpcEnvelope(input);
    id = envelope.id;
    if (envelope.method === "sendTransaction") {
      enforceSendRateLimit(request);
      await assertOwnerMintTransaction(String(envelope.params[0]));
    }

    const upstreamBody = JSON.stringify(envelope);
    let upstream: Response | null = null;
    for (const endpoint of SOLANA_MAINNET_RPCS) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10_000);
      try {
        const candidate = await fetch(endpoint, {
          method: "POST",
          headers: {
            accept: "application/json",
            "content-type": "application/json; charset=utf-8",
          },
          body: upstreamBody,
          redirect: "error",
          signal: controller.signal,
        });
        if (candidate.ok) {
          upstream = candidate;
          break;
        }
        if (candidate.status === 429) upstream = candidate;
      } catch {
        // Try the next fixed mainnet endpoint. Re-sending an identical signed
        // transaction is safe because its Solana signature is its identity.
      } finally {
        clearTimeout(timeout);
      }
    }

    if (!upstream) {
      return json(
        { jsonrpc: "2.0", id, error: { code: -32000, message: "Solana mainnet is temporarily unreachable." } },
        503,
      );
    }

    if (!upstream.ok) {
      return json(
        {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32000,
            message: upstream.status === 429
              ? "Solana mainnet is rate limiting the relay. Wait briefly and reconcile."
              : "Solana mainnet did not accept the relayed request.",
          },
        },
        upstream.status === 429 ? 429 : 502,
      );
    }
    const body = await upstream.text();
    if (new TextEncoder().encode(body).byteLength > 512_000) {
      return json({ jsonrpc: "2.0", id, error: { code: -32000, message: "Solana response exceeded relay bounds." } }, 502);
    }
    return new Response(body, { status: 200, headers: RESPONSE_HEADERS });
  } catch (error) {
    if (error instanceof OwnerRpcInputError || error instanceof ApiInputError) {
      return json({ jsonrpc: "2.0", id, error: { code: -32600, message: error.message } }, error.status);
    }
    return json(
      { jsonrpc: "2.0", id, error: { code: -32000, message: "The Solana relay is temporarily unavailable." } },
      503,
    );
  }
}

export function GET() {
  return json({ ok: false, error: "Use the owner launch console." }, 405);
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Cache-Control": "no-store",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
