---
trigger: always_on
glob:
description:
---

# Codebase Style Guide

## Stack

- **Framework**: Next.js 16 with App Router and React Server Components
- **Language**: TypeScript (strict mode)
- **Runtime**: React 19
- **Backend**: Convex (real-time database, functions, cron jobs)
- **Auth**: Clerk v7 (`@clerk/nextjs`)
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui with `radix-maia` style
- **Icons**: HugeIcons (`@hugeicons/react`)
- **AI**: Vercel AI SDK (`ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`)
- **Security**: Arcjet (`@arcjet/next`)
- **Analytics**: PostHog (`posthog-js`)
- **File Upload**: UploadThing (`uploadthing`, `@uploadthing/react`)
- **Validation**: Zod v4
- **Testing**: Vitest + Playwright

## Project Structure

```
app/                    # Next.js App Router pages
  (auth)/               # Auth group (Clerk sign-in/up)
  (protected)/          # Protected routes group
  api/                  # API route handlers
components/
  ui/                   # shadcn/ui primitives (do not edit)
  [feature]/            # Feature-specific components
convex/                 # Convex backend
  schema.ts             # Database schema
  *.ts                  # Queries, mutations, actions, crons
hooks/                  # Custom React hooks
lib/                    # Utilities and service configs
  arcjet.ts
  posthog.ts
  utils.ts
```

## TypeScript

- Always use strict TypeScript — no `any`, no `as unknown`
- Prefer `interface` for object shapes, `type` for unions/intersections
- Export types alongside their implementations
- Use Zod for runtime validation of external data (API inputs, webhooks)

## Components

- Use React Server Components (RSC) by default
- Add `'use client'` only when needed (event handlers, hooks, browser APIs)
- Keep components small and focused — split at ~100 lines if possible
- Co-locate component-specific types in the same file
- Use named exports, not default exports for components

## shadcn / UI

- Style: `radix-maia`
- Base color: `zinc`
- CSS variables: enabled
- Import from `@/components/ui/...`
- Do not modify files inside `components/ui/` — extend via composition
- Use `cn()` from `@/lib/utils` for conditional class merging

## Icons

- Use HugeIcons exclusively: `import { IconName } from '@hugeicons/react'`
- Do not use lucide-react, heroicons, or other icon libraries

## Tailwind CSS

- Tailwind v4 with `@import "tailwindcss"` (no `tailwind.config.js`)
- Use CSS variables defined in `app/globals.css` for colors and radius
- Use `tw-animate-css` for animations via `@import "tw-animate-css"`
- Avoid arbitrary values unless absolutely necessary
- Use `cn()` for conditional classes, never string concatenation

## Convex

- All database access goes through Convex queries/mutations/actions
- Use `useQuery` and `useMutation` from `convex/react` in client components
- Use `fetchQuery` / `fetchMutation` from `convex/nextjs` in server components
- Never call Convex directly from API routes — use actions for external API calls
- Define all validators with `v` from `convex/values`
- Use `internalMutation` / `internalQuery` for functions not exposed to clients

## Clerk Auth

- Use `auth()` from `@clerk/nextjs/server` in Server Components and Route Handlers
- Use `useAuth()` / `useUser()` from `@clerk/nextjs` in Client Components
- Route protection via `clerkMiddleware` + `createRouteMatcher` in `proxy.ts` (Next.js 16 renamed `middleware.ts` → `proxy.ts`, export named `proxy`)
- Sync Clerk users to Convex via Convex HTTP action at `convex/http.ts` (not a Next.js API route)
- The Clerk webhook handler lives in `convex/http.ts` using `httpRouter` and `httpAction`
- Register the webhook endpoint in Clerk dashboard pointing to your Convex HTTP URL (e.g. `https://<deployment>.convex.site/clerk-webhook`)

## Arcjet

- Import configured instances from `@/lib/arcjet`
- Apply `aj.protect(req)` at the top of every API route handler
- Use `ajLLM` for AI generation endpoints, `ajPublic` for unauthenticated routes
- Return 429 with `{ error: 'Rate limited' }` when `decision.isDenied()`

## PostHog

- Initialize once in a client-side provider component
- Use `trackEvent()` and `trackError()` from `@/lib/posthog`
- Identify users after login with `identifyUser(userId, traits)`
- Never log PII (emails, names) as event properties

## API Routes

- All route handlers live in `app/api/`
- Always check auth with `auth()` before processing
- Always apply Arcjet protection before processing
- Return typed responses using `Response.json()`
- Use Zod to validate request bodies

## Error Handling

- Use custom error classes from `lib/errors.ts` (`AppError`, `WebRTCError`, etc.)
- Wrap client subtrees in `<ErrorBoundary>` components
- Always call `trackError()` when catching unexpected errors
- Show user-friendly messages — never expose stack traces to the UI

## Naming Conventions

- Files: `kebab-case.tsx` for components, `camelCase.ts` for utilities
- Components: `PascalCase`
- Hooks: `useCamelCase`
- Convex functions: `camelCase` (e.g., `getCurrentUser`, `joinQueue`)
- Constants: `SCREAMING_SNAKE_CASE`
- CSS variables: `--kebab-case`

## Imports

- Use `@/` path alias for all internal imports
- Group imports: external packages → internal modules → types
- No barrel `index.ts` files unless explicitly needed

## Formatting

- Prettier with `prettier-plugin-tailwindcss` for class sorting
- 2-space indentation
- Single quotes for strings
- Trailing commas in multi-line structures
