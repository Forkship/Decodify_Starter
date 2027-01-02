import { handleHintFromEnv } from '~fixtures/server/hintHandler.js';

/** Vercel function: POST /~fixtures/api/hint. All logic lives in ~fixtures/server/hintHandler.ts. */
export function POST(request: Request): Promise<Response> {
  return handleHintFromEnv(request);
}
