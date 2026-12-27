import { respondToTablatureRequest } from '@/lib/tablature-endpoint/tablature-endpoint';
import {
  compileTablatureRequestSchema,
  CompileTablatureResponse,
} from '@/lib/tablature-request/tablature-request';

export async function POST(request: Request): Promise<Response> {
  return respondToTablatureRequest(request, {
    schema: compileTablatureRequestSchema,
    getRowsLength: ({ rowsLength }) => rowsLength,
    createResponse: ({ title, observations, ...options }, blocks, locale) => {
      const response: CompileTablatureResponse = {
        ...options,
        // Empty texts are the same as absent ones.
        title: title || null,
        observations: observations || null,
        tablature: blocks,
      };

      return Response.json(response, { status: 201, headers: { 'Content-Language': locale } });
    },
  });
}
