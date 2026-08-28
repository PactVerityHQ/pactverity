export const PUBLIC_API_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Cross-Origin-Resource-Policy": "cross-origin",
};

export function apiJson(body: unknown, status = 200, cacheControl = "no-store") {
  return Response.json(body, {
    status,
    headers: {
      ...PUBLIC_API_HEADERS,
      "Cache-Control": cacheControl,
    },
  });
}

export function apiOptions() {
  return new Response(null, { status: 204, headers: PUBLIC_API_HEADERS });
}

export async function readBoundedJson(request: Request, maximumBytes = 65_536) {
  const mediaType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (mediaType !== "application/json") {
    throw new ApiInputError(415, "Content-Type must be application/json.");
  }
  const encoding = request.headers.get("content-encoding")?.trim().toLowerCase();
  if (encoding && encoding !== "identity") throw new ApiInputError(415, "Compressed request bodies are not accepted.");
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > maximumBytes) {
    throw new ApiInputError(413, `Request body exceeds ${maximumBytes} bytes.`);
  }
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maximumBytes) {
        await reader.cancel();
        throw new ApiInputError(413, `Request body exceeds ${maximumBytes} bytes.`);
      }
      chunks.push(value);
    }
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let text = "";
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ApiInputError(400, "Request body is not valid UTF-8.");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiInputError(400, "Request body is not valid JSON.");
  }
}

export class ApiInputError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export function apiError(error: unknown) {
  if (error instanceof ApiInputError) return apiJson({ ok: false, error: error.message }, error.status);
  return apiJson({ ok: false, error: "Request could not be processed." }, 500);
}
