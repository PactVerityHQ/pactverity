const DEFAULT_BASE_URL = "https://pactverity.com";

export class PactVerityApiError extends Error {
  constructor(message, { status = 0, body = null } = {}) {
    super(message);
    this.name = "PactVerityApiError";
    this.status = status;
    this.body = body;
  }
}

export class PactVerityClient {
  constructor({ baseUrl = DEFAULT_BASE_URL, timeoutMs = 10_000, fetchImpl = globalThis.fetch } = {}) {
    if (typeof fetchImpl !== "function") throw new TypeError("A fetch implementation is required.");
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl;
  }

  async request(path, { method = "GET", body } = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers: body === undefined ? undefined : { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await response.text();
      let payload = null;
      try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
      if (!response.ok) {
        throw new PactVerityApiError(`PactVerity API returned HTTP ${response.status}.`, {
          status: response.status,
          body: payload,
        });
      }
      return payload;
    } catch (error) {
      if (error?.name === "AbortError") {
        throw new PactVerityApiError(`PactVerity API request timed out after ${this.timeoutMs}ms.`);
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  health() {
    return this.request("/api/v1/health");
  }

  createReceipt(input) {
    return this.request("/api/v1/receipts", { method: "POST", body: input });
  }

  verifyReceipt(receipt) {
    return this.request("/api/v1/receipts/verify", { method: "POST", body: receipt });
  }
}

export const createClient = (options) => new PactVerityClient(options);
