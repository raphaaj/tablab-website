// Adds the secret that opens a protected Vercel preview to every request. Playwright writes the
// headers it sends to its reports and traces, so it must talk to this proxy, not to the preview.
// `playwright.config.ts` runs this file with Node.js alone, so it can't import through `@e2e/*`.
import http from 'node:http';
import https from 'node:https';

const { E2E_BASE_URL, VERCEL_AUTOMATION_BYPASS_SECRET } = process.env;
if (!E2E_BASE_URL || !VERCEL_AUTOMATION_BYPASS_SECRET) {
  fail('Set E2E_BASE_URL and VERCEL_AUTOMATION_BYPASS_SECRET.');
}

const PORT = Number(process.env.E2E_PORT || 3100);
const LOCAL_ORIGIN = `http://localhost:${PORT}`;
const PREVIEW = new URL(E2E_BASE_URL);
const BYPASS_HEADERS = { 'x-vercel-protection-bypass': VERCEL_AUTOMATION_BYPASS_SECRET };

const client = PREVIEW.protocol === 'https:' ? https : http;
const agent = new client.Agent({ keepAlive: true });

/** They describe one connection, and each side of the proxy has its own. */
const CONNECTION_HEADERS = ['connection', 'keep-alive', 'proxy-connection', 'te', 'upgrade'];

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

/** Moves a URL from one origin to another. Relative URLs and those of other origins don't change. */
function changeOrigin(url: string, from: string, to: string): string {
  if (!URL.canParse(url)) return url;
  const { origin, pathname, search, hash } = new URL(url);
  return origin === from ? `${to}${pathname}${search}${hash}` : url;
}

/** The preview must see the request as if it had been opened directly. */
function requestHeaders(original: http.IncomingHttpHeaders): http.OutgoingHttpHeaders {
  const headers: http.OutgoingHttpHeaders = { ...original, ...BYPASS_HEADERS, host: PREVIEW.host };
  for (const name of Object.keys(headers)) {
    if (CONNECTION_HEADERS.includes(name) || name.startsWith('x-forwarded-')) delete headers[name];
  }
  // An origin has no path, unlike a referrer.
  if (original.origin === LOCAL_ORIGIN) headers.origin = PREVIEW.origin;
  if (original.referer) {
    headers.referer = changeOrigin(original.referer, LOCAL_ORIGIN, PREVIEW.origin);
  }
  return headers;
}

/** A list of names and values, which keeps repeated headers such as `Set-Cookie` apart. */
function responseHeaders(rawHeaders: string[]): string[] {
  const headers: string[] = [];
  for (let index = 0; index < rawHeaders.length; index += 2) {
    const [name, value] = [rawHeaders[index], rawHeaders[index + 1]];
    if (CONNECTION_HEADERS.includes(name.toLowerCase())) continue;
    const isLocation = name.toLowerCase() === 'location';
    headers.push(name, isLocation ? changeOrigin(value, PREVIEW.origin, LOCAL_ORIGIN) : value);
  }
  return headers;
}

const server = http.createServer((request, response) => {
  // A complete URL could name another server.
  if (!request.url?.startsWith('/')) {
    response.writeHead(400).end();
    return;
  }

  const forwarded = client.request({
    agent,
    protocol: PREVIEW.protocol,
    hostname: PREVIEW.hostname,
    port: PREVIEW.port,
    method: request.method,
    path: request.url,
    headers: requestHeaders(request.headers),
  });

  let answered = false;
  forwarded.on('response', (answer) => {
    answered = true;
    response.writeHead(answer.statusCode ?? 502, responseHeaders(answer.rawHeaders));
    answer.on('error', () => response.destroy());
    answer.pipe(response);
  });
  forwarded.on('error', (error: NodeJS.ErrnoException) => {
    // The preview may answer without reading the whole body. Its answer still counts.
    request.unpipe(forwarded);
    request.resume();
    if (answered || response.destroyed) return;
    console.error(`${request.method} ${request.url} failed: ${error.code ?? error.message}`);
    response.writeHead(502).end('The preview could not be reached.');
  });

  request.on('error', () => forwarded.destroy());
  // Also happens after a complete response, when there is nothing left to stop.
  response.on('close', () => {
    if (!response.writableFinished) forwarded.destroy();
  });
  request.pipe(forwarded);
});

/** Stops before any test runs if the secret is wrong, since every test would see a sign-in page. */
async function checkAccess() {
  const page = await fetch(new URL('/en-US', PREVIEW), {
    headers: BYPASS_HEADERS,
    redirect: 'manual',
  }).catch((error: Error) => fail(`The preview could not be reached: ${error.message}`));
  await page.body?.cancel();
  if (page.status !== 200) {
    fail(
      `The preview answered ${page.status} instead of opening. If it is a redirect to the sign-in ` +
        'page, VERCEL_AUTOMATION_BYPASS_SECRET was refused.'
    );
  }
}

// Only this computer may use the proxy, since it opens the preview to whoever reaches it.
checkAccess().then(() => server.listen(PORT, '127.0.0.1'));
