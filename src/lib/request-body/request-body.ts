/**
 * Reads the text of a request body, or returns null when it has more than `maxSize` bytes, without
 * reading the rest of it.
 */
export async function readRequestBody(request: Request, maxSize: number): Promise<string | null> {
  if (Number(request.headers.get('Content-Length')) > maxSize) return null;
  if (!request.body) return '';

  const decoder = new TextDecoder();
  let text = '';
  let size = 0;

  // The declared size can be missing, so what arrives is counted too. Leaving the loop early
  // cancels the rest.
  for await (const part of request.body) {
    size += part.byteLength;
    if (size > maxSize) return null;
    text += decoder.decode(part, { stream: true });
  }

  return text + decoder.decode();
}
