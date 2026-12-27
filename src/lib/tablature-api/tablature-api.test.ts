import {
  requestTablatureCompilation,
  requestTablaturePdf,
} from '@/lib/tablature-api/tablature-api';

const TABLATURE_REQUEST = { initialSpacing: 1, instructions: '1-0', numberOfStrings: 6 };
const COMPILE_REQUEST = { ...TABLATURE_REQUEST, rowsLength: 30 };

const fetchMock = jest.spyOn(globalThis, 'fetch');

/** The request that was sent, as the server would see it. */
async function readSentRequest() {
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [path, init] = fetchMock.mock.calls[0];
  const request = new Request(new URL(path as string, 'http://localhost'), init);

  return {
    path,
    method: request.method,
    language: request.headers.get('Accept-Language'),
    contentType: request.headers.get('Content-Type'),
    body: await request.json(),
  };
}

afterAll(() => fetchMock.mockRestore());

describe(requestTablatureCompilation.name, () => {
  it('sends the request in the given language and returns the tablature', async () => {
    const tablature = { ...COMPILE_REQUEST, tablature: [['-0-']] };
    fetchMock.mockResolvedValue(Response.json(tablature, { status: 201 }));

    const result = await requestTablatureCompilation(COMPILE_REQUEST, { locale: 'en-US' });

    expect(result).toEqual({ success: true, tablature });
    expect(await readSentRequest()).toEqual({
      path: '/api/tablature',
      method: 'POST',
      language: 'en-US',
      contentType: 'application/json',
      body: COMPILE_REQUEST,
    });
  });

  it('returns the compilation errors when the instructions are invalid', async () => {
    const details = [{ instruction: '9-1', message: 'Some reason', children: [] }];
    fetchMock.mockResolvedValue(
      Response.json({ code: 'COMPILATION_ERROR', details }, { status: 422 })
    );

    const result = await requestTablatureCompilation(COMPILE_REQUEST, { locale: 'en-US' });

    expect(result).toEqual({ success: false, compilationErrors: details });
  });

  it.each([
    ['another error', () => Response.json({ code: 'INTERNAL_ERROR' }, { status: 500 })],
    ['a 422 of something else', () => Response.json({ code: 'OTHER' }, { status: 422 })],
    ['a 422 that is not JSON', () => new Response('<html>', { status: 422 })],
    ['a 201 that is not JSON', () => new Response('<html>', { status: 201 })],
  ])('rejects on %s', async (_, createResponse) => {
    fetchMock.mockResolvedValue(createResponse());

    await expect(
      requestTablatureCompilation(COMPILE_REQUEST, { locale: 'en-US' })
    ).rejects.toThrow();
  });

  it('can be aborted', async () => {
    const abortController = new AbortController();
    fetchMock.mockImplementation(async (_, init) => {
      init!.signal!.throwIfAborted();
      return Response.json({}, { status: 201 });
    });
    abortController.abort();

    await expect(
      requestTablatureCompilation(COMPILE_REQUEST, {
        locale: 'en-US',
        signal: abortController.signal,
      })
    ).rejects.toThrow('aborted');
  });
});

describe(requestTablaturePdf.name, () => {
  it('sends the request in the given language and returns the file', async () => {
    fetchMock.mockResolvedValue(new Response('%PDF-'));

    const file = await requestTablaturePdf(TABLATURE_REQUEST, { locale: 'pt-BR' });

    expect(await file.text()).toBe('%PDF-');
    expect(await readSentRequest()).toEqual({
      path: '/api/tablature/download',
      method: 'POST',
      language: 'pt-BR',
      contentType: 'application/json',
      body: TABLATURE_REQUEST,
    });
  });

  it.each([422, 500])('rejects on a %d response', async (status) => {
    fetchMock.mockResolvedValue(Response.json({}, { status }));

    await expect(requestTablaturePdf(TABLATURE_REQUEST, { locale: 'pt-BR' })).rejects.toThrow(
      String(status)
    );
  });
});
