import { readRequestBody } from '@/lib/request-body/request-body';

const MAX_BYTES = 10;

/** A request that sends its body in parts, counting how many are read. */
function createRequest(parts: Uint8Array[], headers: HeadersInit = {}) {
  let partsRead = 0;
  const body = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        if (partsRead === parts.length) return controller.close();
        controller.enqueue(parts[partsRead]);
        partsRead += 1;
      },
    },
    { highWaterMark: 0 }
  );
  const request = new Request('http://localhost', {
    method: 'POST',
    headers,
    body,
    duplex: 'half',
  } as RequestInit);

  return { request, getPartsRead: () => partsRead };
}

const encode = (text: string) => new TextEncoder().encode(text);

describe(readRequestBody.name, () => {
  it('returns the text of a body as large as the limit', async () => {
    const { request } = createRequest([encode('12345'), encode('67890')]);

    expect(await readRequestBody(request, MAX_BYTES)).toBe('1234567890');
  });

  it('returns an empty text when there is no body', async () => {
    const request = new Request('http://localhost', { method: 'POST' });

    expect(await readRequestBody(request, MAX_BYTES)).toBe('');
  });

  it('keeps a character that is divided between two parts', async () => {
    const [first, second] = encode('ç');
    const { request } = createRequest([Uint8Array.of(first), Uint8Array.of(second)]);

    expect(await readRequestBody(request, MAX_BYTES)).toBe('ç');
  });

  it('counts bytes, not characters', async () => {
    const { request } = createRequest([encode('çççççç')]);

    expect(await readRequestBody(request, MAX_BYTES)).toBeNull();
  });

  it('reads nothing when the declared size is over the limit', async () => {
    const { request, getPartsRead } = createRequest([encode('12345')], { 'Content-Length': '11' });

    expect(await readRequestBody(request, MAX_BYTES)).toBeNull();
    expect(getPartsRead()).toBe(0);
  });

  it('stops reading once the limit is passed when no size is declared', async () => {
    const { request, getPartsRead } = createRequest(Array(100).fill(encode('123456')));

    expect(await readRequestBody(request, MAX_BYTES)).toBeNull();
    expect(getPartsRead()).toBe(2);
  });
});
