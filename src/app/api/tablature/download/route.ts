import { respondToTablatureRequest } from '@/lib/tablature-endpoint/tablature-endpoint';
import { createTablaturePdf, getPdfRowsLength } from '@/lib/tablature-pdf/tablature-pdf';
import { tablatureRequestSchema } from '@/lib/tablature-request/tablature-request';

export async function POST(request: Request): Promise<Response> {
  return respondToTablatureRequest(request, {
    schema: tablatureRequestSchema,
    getRowsLength: ({ numberOfStrings }) => getPdfRowsLength(numberOfStrings),
    createResponse: async ({ title, observations }, blocks, locale) => {
      const pdf = await createTablaturePdf({ title, observations, blocks });

      return new Response(pdf, {
        headers: {
          'Content-Disposition': 'attachment; filename=tablature.pdf',
          'Content-Language': locale,
          'Content-Type': 'application/pdf',
        },
      });
    },
  });
}
