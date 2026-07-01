# Prompt Optimizer API

A TypeScript + Express API for prompt analysis, prompt improvement workflows, user management, and database health/query utilities.

This project is designed to be open-source friendly: easy to run locally, modular, testable, and ready to extend with multiple AI providers.

## Highlights

- Prompt utilities:
  - Fast local prompt summarization
  - Static prompt quality analysis
  - Multi-step prompt analysis pipeline over Server-Sent Events (SSE)
- Pluggable AI providers:
  - OpenAI
  - Azure OpenAI
  - Anthropic
- API key protection for all main API routes
- Health endpoint for monitoring
- DB utilities with read-only query guardrails
- Firebase and in-memory data options
- Validation with Zod
- Test coverage with Vitest + Supertest

## Tech Stack

- Node.js
- TypeScript
- Express
- Zod
- Vitest + Supertest
- Firebase Admin / Firebase Web SDK
- OpenAI / Azure OpenAI / Anthropic SDKs

## Project Structure

```text
src/
  ai/
    provider.factory.ts
    providers/
  config/
  controllers/
  data/
  helper/
  middleware/
  models/
  prompts/
  routes/
  services/
  types/
tests/
```

## Getting Started

### 1. Prerequisites

- Node.js 18+
- npm 9+

### 2. Install

```bash
npm install
```

### 3. Configure environment

Create your local env file from the template:

```bash
cp .env.example .env
```

If you are on Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Then update values in `.env` for your setup.

Important:

- Set a strong `API_KEY` for protected endpoints.
- Choose your DB mode with `DB_PROVIDER` (`firebase` or `memory`).
- Configure Firebase credentials if using Firebase.
- Configure AI provider keys if using deep prompt analysis.

### 4. Run in development

```bash
npm run dev
```

Server starts on `PORT` (default: `3000`).

## Scripts

- `npm run dev` - Start dev server with tsx
- `npm run build` - Compile TypeScript to `dist/`
- `npm run start` - Run compiled server
- `npm run typecheck` - Type checking
- `npm run lint` - Type-check-based lint script
- `npm run test` - Run tests once

## Authentication

All `/api/v1/*` routes are protected by API key middleware.

- Header name: `x-api-key`
- Value: must match `API_KEY` from env

Public endpoint:

- `GET /health`

## API Endpoints

Base URL (local): `http://localhost:3000`

### Health

- `GET /health`

Example:

```bash
curl http://localhost:3000/health
```

### Users

- `GET /api/v1/users`
- `POST /api/v1/users`

Example:

```bash
curl -H "x-api-key: YOUR_API_KEY" \
  http://localhost:3000/api/v1/users
```

### DB

- `GET /api/v1/db/health`
- `POST /api/v1/db/query`

`/query` is intended for read-only usage and guarded against unsafe statements.

Example:

```bash
curl -X POST http://localhost:3000/api/v1/db/query \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"sql":"SELECT * FROM users LIMIT 10","params":[]}'
```

### AI

- `POST /api/v1/ai/summarize`
- `POST /api/v1/ai/prompt-analysis` (SSE stream)

Summarize example:

```bash
curl -X POST http://localhost:3000/api/v1/ai/summarize \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Explain event-driven architecture in simple words.","maxWords":30}'
```

Prompt analysis pipeline example (SSE):

```bash
curl -N -X POST http://localhost:3000/api/v1/ai/prompt-analysis \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider":"openai",
    "model":"gpt-4.1-mini",
    "promptText":"Generate a robust API design checklist.",
    "analysisStep":"refine"
  }'
```

Expected stream events include step updates like:

- `tokenCounting`
- `staticAnalysis`
- `deepAnalysis`
- final `done` event

## AI Provider Configuration

The provider factory supports:

- `openai`
- `azure`
- `anthropic`

Required env vars depend on provider choice:

- OpenAI: `OPENAI_API_KEY`
- Azure OpenAI: `AZURE_OPENAI_KEY`, `AZURE_OPENAI_ENDPOINT`
- Anthropic: `ANTHROPIC_API_KEY`

## Testing

Run tests:

```bash
npm run test
```

Tests are located in `tests/` and use:

- Vitest for test runner/assertions
- Supertest for HTTP endpoint validation

## Open Source Checklist

Before publishing publicly, review:

- Remove any real secrets from `.env.example`
- Add issue/PR templates (optional)
- Enable branch protections and CI checks

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit with clear messages
4. Add or update tests for behavior changes
5. Open a Pull Request with context and screenshots/logs where relevant

## Roadmap Ideas

- OpenAPI/Swagger docs
- Provider-specific retries and circuit breakers
- Rate limiting and quotas per API key
- Observability (structured logs + tracing)
- Docker and deployment templates

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
