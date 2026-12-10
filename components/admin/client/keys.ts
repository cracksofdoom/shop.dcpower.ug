/** A fresh idempotency key. An empty string lets the server mint one if the browser can't. */
export function nextKey(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : '';
}
