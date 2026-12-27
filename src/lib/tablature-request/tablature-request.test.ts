import {
  compileTablatureRequestSchema,
  parseTablatureRequest,
} from '@/lib/tablature-request/tablature-request';

const VALID_REQUEST = {
  initialSpacing: 1,
  instructions: '1-0',
  numberOfStrings: 6,
  rowsLength: 30,
};

const parse = (body: unknown) =>
  parseTablatureRequest(compileTablatureRequestSchema, JSON.stringify(body));

describe(parseTablatureRequest.name, () => {
  it.each([
    ['only the required fields', {}],
    ['a title and observations', { title: 'Canção', observations: ' Afinação padrão ' }],
    ['null title and observations', { title: null, observations: null }],
    ['the smallest options', { initialSpacing: 1, numberOfStrings: 1, rowsLength: 15 }],
    ['the largest options', { initialSpacing: 1000, numberOfStrings: 12, rowsLength: 500 }],
  ])('accepts a request with %s', (_, fields) => {
    const request = { ...VALID_REQUEST, ...fields };

    expect(parse(request)).toEqual({ success: true, request });
  });

  it('trims the instructions', () => {
    expect(parse({ ...VALID_REQUEST, instructions: '  1-0 2-0\n' })).toEqual({
      success: true,
      request: { ...VALID_REQUEST, instructions: '1-0 2-0' },
    });
  });

  it.each([
    ['initialSpacing', undefined, 'invalid_type'],
    ['initialSpacing', '1', 'invalid_type'],
    ['initialSpacing', 0, 'too_small'],
    ['initialSpacing', 1.5, 'invalid_type'],
    ['instructions', undefined, 'invalid_type'],
    ['instructions', 1, 'invalid_type'],
    ['instructions', ' ', 'too_small'],
    ['numberOfStrings', null, 'invalid_type'],
    ['numberOfStrings', 0, 'too_small'],
    ['numberOfStrings', 13, 'too_big'],
    ['rowsLength', undefined, 'invalid_type'],
    ['rowsLength', 14, 'too_small'],
    ['rowsLength', 501, 'too_big'],
    ['title', 1, 'invalid_type'],
    ['observations', [], 'invalid_type'],
    ['unknownField', 'some value', 'unrecognized_keys'],
  ])('rejects a request where %s is %p, because of %s', (field, value, reason) => {
    expect(parse({ ...VALID_REQUEST, [field]: value })).toEqual({
      success: false,
      cause: { code: 'VALIDATION_ERROR', details: [{ field, reason }] },
    });
  });

  it('reports every problem, naming each unknown field', () => {
    const result = parse({ ...VALID_REQUEST, title: 1, rowsLength: 501, first: 1, second: 2 });

    expect(result).toEqual({
      success: false,
      cause: {
        code: 'VALIDATION_ERROR',
        details: expect.arrayContaining([
          { field: 'title', reason: 'invalid_type' },
          { field: 'rowsLength', reason: 'too_big' },
          { field: 'first', reason: 'unrecognized_keys' },
          { field: 'second', reason: 'unrecognized_keys' },
        ]),
      },
    });
    expect(!result.success && result.cause.details).toHaveLength(4);
  });

  it.each([[null], [[]], ['some text'], [1]])(
    'rejects %j, which is not an object, without naming a field',
    (body) => {
      expect(parse(body)).toEqual({
        success: false,
        cause: { code: 'VALIDATION_ERROR', details: [{ field: null, reason: 'invalid_type' }] },
      });
    }
  );

  it.each([[''], ['{"initialSpacing": 1']])('rejects %j as malformed JSON', (body) => {
    expect(parseTablatureRequest(compileTablatureRequestSchema, body)).toEqual({
      success: false,
      cause: { code: 'INVALID_JSON', details: [] },
    });
  });
});
