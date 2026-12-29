/**
 * Reads the text of a request body, or returns null when it has more than `maxBytes` bytes, without
 * reading the rest of it.
 */
export async function readRequestBody(request: Request, maxBytes: number): Promise<string | null> {
  if (Number(request.headers.get('Content-Length')) > maxBytes) return null;
  if (!request.body) return '';

  const decoder = new TextDecoder();
  let text = '';
  let bytesRead = 0;

  // The declared size can be missing, so what arrives is counted too. Leaving the loop early
  // cancels the rest.
  for await (const part of request.body) {
    bytesRead += part.byteLength;
    if (bytesRead > maxBytes) return null;
    text += decoder.decode(part, { stream: true });
  }

  return text + decoder.decode();
}
