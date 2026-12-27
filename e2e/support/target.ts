export const LOCAL_PORT = Number(process.env.E2E_PORT || 3100);

export const IS_REMOTE_TARGET = !!process.env.E2E_BASE_URL;

/** Whether the tests reach a protected preview through `preview-proxy.mts`. */
export const USES_PREVIEW_PROXY = IS_REMOTE_TARGET && !!process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

const LOCAL_URL = `http://localhost:${LOCAL_PORT}`;

export const BASE_URL = USES_PREVIEW_PROXY ? LOCAL_URL : process.env.E2E_BASE_URL || LOCAL_URL;
