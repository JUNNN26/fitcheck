# FitCheck — See it on you. Know your size.
HackTheFashion Global'26 entry (Try-On Commerce). Online fashion is guesswork: shoppers can't tell how a piece looks on them or which size to order, and brands absorb returns. FitCheck pairs a Clothsy AI virtual try-on with a fit-confidence engine: upload a consented photo, pick a garment, see yourself wearing it, and get a size recommendation scored from your chest/waist measurements against the garment's size chart (ease in cm, slim/regular/relaxed preference). Includes catalog, outfit planner, before/after slider, and try-on history.
## Run
`node server.js` → http://localhost:3210 (zero dependencies, Node 18+)
- No key: MOCK MODE, clearly labeled in UI; preview is a labeled composite, not a Clothsy generation.
- Live: `CLOTHSY_API_KEY=... node server.js` — key stays server-side; server uploads person+garment via POST /images, creates POST /tryons (consent:true, Idempotency-Key, title), polls GET /tryons/{id}.
## Test
`npm test` — fit scoring, mocked Clothsy flow, consent gate, mock try-on.
## Privacy
Adult consent checkbox required before any upload; no minors; AI-generated label shown with every result.

## Status (23 Dec 2026)
Clothsy API key requested 20 Dec 2026 has not arrived yet, so the public demo
runs in clearly labeled MOCK MODE. The live Clothsy integration is implemented
server-side and activates as soon as `CLOTHSY_API_KEY` is set in the server
environment. Mock previews are labeled composites, never claimed as Clothsy
generations.

## License
MIT — see LICENSE.
