---
description: Index of supporting documents for the Tax Lien Aggregator App (Web-First)
alwaysApply: true
globs:
  - prd.md
  - tech_stack.md

files:
  - path: prd.md
    description: Product Requirements Document. Defines the web-first MVP features, tech stack, user flows, and constraints.

  - path: tech_stack.md
    description: Web UI tech stack – Next.js, shadcn/ui, Tailwind CSS, Clerk, Supabase, and Vercel hosting.

notes:
  - The live PostgreSQL schema is accessible via **Supabase MCP** in this Cursor workspace and is the **source of truth**.
  - Always introspect the Supabase schema before writing or modifying queries.
  - Build UI **desktop-first** but ensure it is responsive for mobile browsers.
  - Use **Clerk** for authentication and billing, mapping Clerk `user_id` to Supabase tables (`user_watchlist`, `user_notification_preferences`).

docs:
  - name: Next.js Docs
    url: https://nextjs.org/docs
    note: Routing, API routes, SSR, and deployment.

  - name: shadcn/ui Docs
    url: https://ui.shadcn.com/docs
    note: Component patterns, accessibility, Tailwind integration.

  - name: Tailwind CSS Docs
    url: https://tailwindcss.com/docs
    note: Utility-first styling and responsive design.

  - name: Clerk Docs
    url: https://clerk.com/docs
    note: Authentication and subscription integration with Next.js.

  - name: Supabase Docs
    url: https://supabase.com/docs
    note: Database schema introspection, auth integration, and storage.

  - name: Vercel Docs
    url: https://vercel.com/docs
    note: Hosting and deployment for Next.js.
---
