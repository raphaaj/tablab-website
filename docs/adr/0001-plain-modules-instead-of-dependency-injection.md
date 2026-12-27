# Plain modules instead of dependency injection and client/server/common layers

The codebase was split into `client`, `server` and `common` layers wired together with TSyringe. The project is too small to benefit from that, the services hold no state, and the split works against the App Router, where server and client code are meant to sit side by side. We decided to use plain functions in ordinary modules, with a single `src` tree and one path alias, and to remove TSyringe, `reflect-metadata` and the injection interfaces.

## Consequences

- Tests exercise behaviour through the browser, the HTTP API or a module's exported functions, not through injected mocks.
- Nothing enforces the server/client boundary structurally, so it depends on the framework's `'use client'` and `server-only` markers.
