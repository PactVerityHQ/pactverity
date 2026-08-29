export type PactVerityClientOptions = {
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

export class PactVerityApiError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, options?: { status?: number; body?: unknown });
}

export class PactVerityClient {
  constructor(options?: PactVerityClientOptions);
  request(path: string, options?: { method?: string; body?: unknown }): Promise<unknown>;
  health(): Promise<unknown>;
  createReceipt(input: Record<string, unknown>): Promise<unknown>;
  verifyReceipt(receipt: Record<string, unknown>): Promise<unknown>;
  publishReceipt(receipt: Record<string, unknown>): Promise<unknown>;
  getPublicReceipt(digest: string): Promise<unknown>;
}

export function createClient(options?: PactVerityClientOptions): PactVerityClient;
