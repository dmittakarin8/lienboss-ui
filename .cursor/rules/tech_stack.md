# 🧱 UI Tech Stack – Web-First MVP

This document defines the UI technology stack for the **Tax Lien Aggregator App** MVP.

---

## Frontend Framework
- **Next.js**
  - React-based, file-system routing
  - API routes for light backend functions
  - SSR + SSG support for performance and SEO

---

## UI Layer
- **shadcn/ui**
  - Accessible, headless components styled with Tailwind CSS
  - Themeable and easily customizable
- **Tailwind CSS**
  - Utility-first styling
  - Responsive breakpoints for desktop-first but mobile-friendly layouts

---

## Authentication & Billing
- **Clerk**
  - Full SSR integration with Next.js
  - Social logins and passwordless options
  - Subscription management (billing in beta)
  - `user_id` from Clerk maps to Supabase user-scoped tables (`user_watchlist`, `user_notification_preferences`)

---

## Backend / Data Layer
- **Supabase**
  - PostgreSQL database
  - Auth integration
  - Storage for static assets
  - Row-Level Security (RLS) for user data protection
  - Live schema accessible via **Supabase MCP** in Cursor

---

## Hosting
- **Vercel**
  - Optimized for Next.js deployments
  - Built-in preview deployments for PR reviews

---

## Development Environment
- **Cursor** with Supabase MCP enabled for live schema introspection
- Code written with schema as the **source of truth** for database queries and filters

---

## Design Principles
- Desktop-first layout with responsive adjustments for mobile
- High data density for professional users
- Simple, clear filtering/sorting
- Accessibility and keyboard navigation support
