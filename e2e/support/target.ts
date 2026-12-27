export const LOCAL_PORT = Number(process.env.E2E_PORT || 3100);

export const IS_REMOTE_TARGET = !!process.env.E2E_BASE_URL;

export const BASE_URL = process.env.E2E_BASE_URL || `http://localhost:${LOCAL_PORT}`;
