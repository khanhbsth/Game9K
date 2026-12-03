/** Give transport failures a stable interface message without changing API responses. */
export async function fetchAdmin(input: string, init: RequestInit, request: typeof fetch = fetch): Promise<Response> {
  try {
    return await request(input, init);
  } catch (error) {
    if (error instanceof TypeError) throw new Error('Could not connect to the Admin API.');
    throw error;
  }
}
