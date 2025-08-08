# 📄 Product Requirements Document (PRD)

## 1. Overview
The MVP will be a **web-first application** built with Next.js to optimize for desktop power users, enable rapid development, and integrate seamlessly with Clerk (authentication) and Supabase (backend).

The application will be fully responsive to support mobile browsers but will not ship as a native mobile app for the MVP. Native builds via Expo/React Native may be considered in later phases.

---

## 2. Target Audience
- Individual and institutional investors interested in U.S. tax lien certificates
- Users seeking an easy-to-navigate, data-rich interface for finding, tracking, and researching active certificates
- Both domestic and international investors (depending on jurisdiction rules)

---

## 3. User Roles
**Public Visitor**
- Limited preview access to active certificates and bidding rules
- Prompted to subscribe for full access

**Authenticated Subscriber (via Clerk)**
- Browse and sort active certificates
- Filter by minimum face amount
- View certificate details
- View bidding rules
- Save certificates to watchlist
- Manage notification preferences
- Export data to CSV/PDF

---

## 4. MVP Features
- **Certificates List View**
  - Sort by Face Amount or Bid Count
  - Filter by minimum Face Amount
  - Show total and filtered certificate counts
- **Certificate Detail View**
- **Bidding Rules View**
- **Watchlist**
- **CSV/PDF export**
- **Responsive design** (desktop-first)
- **Authentication + Subscription Billing** via Clerk
- **Supabase integration** for all data queries

---

## 5. Technology Stack
- **Framework**: Next.js (React, file-based routing, API routes)
- **UI Library**: shadcn/ui (headless, accessible, themeable components) + Tailwind CSS
- **Authentication & Billing**: Clerk (SSR integration with Next.js)
- **Database/Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Hosting**: Vercel (optimized for Next.js)
- **Styling**: Tailwind CSS with shadcn/ui component patterns

---

## 6. Rationale for Web-First
- No React Native Web complexity
- Optimized for desktop use cases
- First-class support from both Clerk and Supabase for Next.js
- Faster iteration for MVP
- No app store approval or update delays

---

## 7. Future Considerations
- **Native mobile** builds using Expo/React Native
- **PWA install support** for mobile users
- **Advanced analytics & reporting**
- **Map-based browsing** for certificates
