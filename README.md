# Millionaire Interview Game

An English-language React and TypeScript app for practicing technical interview questions. The project is structured around a provider-neutral question-generation contract so the model vendor can be changed through environment configuration.

## Architecture

- `src/domain`: shared, runtime-validated question types, category metadata, and badge definitions.
- `src/server/ai/provider.ts`: the provider contract used by the API route.
- `src/server/ai/providers`: vendor adapters. Gemini is the default; the OpenAI-compatible adapter supports APIs such as DeepSeek or OpenRouter.
- `src/server/ai/create-provider.ts`: the only provider-selection switch.
- `api/questions.ts`: Vercel serverless endpoint. Provider credentials stay server-side.
- `src/data/fallbackQuestions.ts`: 15 offline questions for each top-level category.
- `src/features/game`: scoring, lifelines, and round helpers.
- `src`: React UI. It calls the endpoint without knowing which model vendor handled the request.

To switch providers, set `AI_PROVIDER` and the matching server-only environment variables in Vercel. No React component should import a provider adapter or read an API key.

## Local development

1. Install a current Node.js LTS release and npm.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the selected provider's key.
4. Run `npm run dev:vercel` to load `.env.local` into the local Vercel CLI process and run the interface and `/api` functions together. `npm run dev` starts only the Vite interface.

The app asks the selected provider for a 50-question bank for the chosen topic, caches that bank on the device, and draws 10 questions per game. If generation fails or reaches its limit, the game uses the category's 15-question local fallback set. Player name, question history, and earned badges are stored in local browser storage; no player profile is sent to the AI provider.
