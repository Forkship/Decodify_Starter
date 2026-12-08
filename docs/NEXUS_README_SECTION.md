# Nexus hints: local setup and behavior

Nexus uses the optional `src/ai/client.ts` OpenAI-compatible client to request
short gameplay hints. Authored `LevelFacts` and `getOfflineHint()` provide
useful hints without a gateway; the game must remain playable with AI offline.

## Local gateway setup

Create `.env.local` in the project root (never commit it) and set:

```dotenv
VITE_AI_BASE_URL=/llm/v1
VITE_AI_API_KEY=your-local-gateway-key
VITE_AI_MODEL=auto
FREELLMAPI_URL=http://localhost:3001
```

Start your local OpenAI-compatible gateway, then run `npm run dev`. The Vite
development proxy forwards `/llm` to `FREELLMAPI_URL`; the browser requests
`/llm/v1/chat/completions`. For another local-compatible gateway, change
`FREELLMAPI_URL` and use the matching client base path.

## Fallback, limits, and caching

- Offline hints are computed first from the current zone and player state.
  Low lives and repeated deaths select cautious fallback wording; unmatched
  zones use the level's default hint.
- A live reply is shown only after it passes plain-text validation. Otherwise
  the offline hint is returned.
- New live requests are limited to one every 25 seconds, and only one request
  may be in flight. Busy or rate-limited requests return the offline hint.
- The caller waits up to about 7 seconds for a live result. A timeout returns
  the offline hint; the in-flight lock remains until the client request
  settles.
- Valid live text is cached by level ID and zone ID. Call `resetHintState()`
  on restart and level change to clear cached text and invalidate old replies.
- Live text is trimmed, HTML tags and control characters are stripped,
  suspicious output is rejected, and accepted text is capped at 160
  characters.

## Security and deployment

Never commit `.env.local`, a provider key, or any secret. `VITE_` variables
are included in browser-visible code: `VITE_AI_API_KEY` is acceptable only as
a throwaway key on a machine you control during a local demo. Do not use a
private production key in a `VITE_` variable. The hint prompt contains only
the level ID, zone ID, phase, deaths, lives, dash readiness, and matching
level facts; it does not include player coordinates, score, coins, or personal
data.

GitHub Pages is static hosting. The Vite `/llm` proxy exists only in the
development server, so it does not exist on the deployed GitHub Pages site.
With the current setup, the deployed game therefore shows offline hints only.
Demonstrate live AI locally with the gateway and `npm run dev`; live AI in
production would require a separately hosted server-side proxy that protects
the provider key.
