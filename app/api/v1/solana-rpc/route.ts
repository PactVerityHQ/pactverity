import { ApiInputError, readBoundedJson } from "../../../../lib/api-response";
import {
  OwnerRpcInputError,
  assertOwnerMintTransaction,
  parseOwnerRpcEnvelope,
} from "../../../../lib/solana-rpc-relay";

const WINDOW_MS = 60_000;
const REQUEST_LIMIT = 240;
const SEND_LIMIT = 4;
const UPSTREAM_RPC_URLS = [
  "https://mainnet-beta.solflare.network",
  "https://solana-rpc.publicnode.com",
  "https://api.mainnet-beta.solana.com",
] as const;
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

async function relayToSolana(envelope: ReturnType<typeof parseOwnerRpcEnvelope>) {
  let lastTransportFailure = "No Solana RPC endpoint accepted the request.";
  for (const endpoint of UPSTREAM_RPC_URLS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "accept": "application/json",
          "content-type": "application/json",
        },
        body: JSON.stringify(envelope),
      });
      if (!response.ok) {
        lastTransportFailure = `Solana RPC transport returned HTTP ${response.status}.`;
        continue;
      }
      const body = await response.json().catch(() => null);
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        lastTransportFailure = "Solana RPC returned an invalid response.";
        continue;
      }
      return body;
    } catch {
      lastTransportFailure = "Solana RPC transport was temporarily unavailable.";
    }
  }
  throw new OwnerRpcInputError(503, lastTransportFailure);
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
    const upstream = await relayToSolana(envelope);
    return json(upstream, 200);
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
  return json({ ok: false, error: "Use the owner launch console for restricted PVTY mainnet RPC access." }, 405);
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
