# RiEliOS Frontend

<div align="center">

# RiEliOS

### Personal Life & Finance Operating System

A modern web-based platform for managing **finance, goals, savings, investments, life areas, budgeting, and personal growth** — all in one intelligent dashboard.

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![Vite](https://img.shields.io/badge/Vite-6-purple)
![Tailwind](https://img.shields.io/badge/TailwindCSS-4-cyan)
![License](https://img.shields.io/badge/license-MIT-green)

</div>

---

## Overview

RiEliOS Frontend is the client-side application for **RiEliOS**, a **Personal Life Operating System** developed under the **RiEliTech** ecosystem.

Instead of juggling multiple disconnected apps, RiEliOS gives you one centralized platform to track money, set and achieve goals, monitor investments, and organize your life.

---

## Vision

> **Organize life, manage money, build discipline, and achieve goals — all from one platform.**

---

## Tech Stack

### Core
| Package | Version | Purpose |
|---------|---------|---------|
| React | 19 | UI framework |
| Vite | 6 | Build tool & dev server |
| TypeScript | 5.8 | Type safety |
| Tailwind CSS | 4 | Utility-first styling |

### UI & Components
| Package | Purpose |
|---------|---------|
| Radix UI (avatar, dialog, dropdown-menu, label, popover, progress, select, separator, slot, tabs, tooltip) | Headless UI primitives |
| Lucide React | Icon library |
| class-variance-authority | Component variant management |
| clsx + tailwind-merge | Class merging utilities |

### State & Data
| Package | Purpose |
|---------|---------|
| Zustand 5 | Signed-in user and selected month |
| TanStack Query 5 | Server state, caching & mutations |
| Axios | HTTP client |

### Forms & Validation
| Package | Purpose |
|---------|---------|
| React Hook Form 7 | Form state management |
| @hookform/resolvers | Zod adapter for RHF |
| Zod | Schema validation |

### Routing & Notifications
| Package | Purpose |
|---------|---------|
| React Router DOM 6 | Client-side routing |
| Sonner 2 | Toast notifications |

---

## Project Structure

```
rielios-frontend/
│
├── public/
│   └── sitemap.xml
│
├── src/
│   ├── assets/                      # Module icons, and fonts/ (self-hosted, with their licence)
│   │
│   ├── components/
│   │   ├── kit/                     # Design system: buttons, cards, fields, modal, pills, meters, states
│   │   ├── records/                 # Add/edit dialog and forms for expense, income, saving, investment, target
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx        # App shell, loads the user and theme
│   │   │   ├── Navbar.tsx           # Month picker, search, quick add, account menu
│   │   │   ├── Sidebar.tsx          # Desktop navigation
│   │   │   ├── TabBar.tsx           # Phone and tablet navigation
│   │   │   ├── ProtectedRoute.tsx   # Auth guard
│   │   │   ├── AuthLayout.tsx       # Sign-in pages shell
│   │   │   ├── PublicLayout.tsx     # Marketing pages shell
│   │   │   └── PublicNavbar.tsx
│   │   └── ui/                      # Base inputs and avatar that the kit builds on
│   │
│   ├── pages/
│   │   ├── landing/                 # Landing, About, Pricing, Contact
│   │   ├── auth/                    # Login, Register, Forgot/Reset password
│   │   ├── dashboard/               # DashboardPage — cash, spending chart, budgets, latest records
│   │   ├── finance/
│   │   │   ├── FinancePage.tsx      # Tabs shell
│   │   │   └── components/          # Income, Expenses, Budgets, Categories tabs
│   │   ├── goals/                   # TargetsPage
│   │   ├── savings/                 # SavingsPage + deposits
│   │   ├── investments/             # InvestmentsPage + entries
│   │   ├── life-areas/              # LifeAreasPage
│   │   ├── reports/                 # ReportsPage — six-month history and monthly statements
│   │   ├── more/                    # MorePage — pages not in the phone tab bar
│   │   └── settings/                # SettingsPage — profile, preferences, password
│   │
│   ├── hooks/
│   │   ├── useAuth.ts               # Login, register, logout, current user
│   │   ├── useCurrencyFormat.ts     # Formats amounts in the user's currency
│   │   ├── useDateFormat.ts         # Formats dates in the user's timezone
│   │   └── useRecords.ts            # Queries for every record type, and the shared mutation hook
│   │
│   ├── services/
│   │   ├── api.ts                   # Axios instance, redirects expired sessions to login
│   │   ├── auth.service.ts          # Auth API helpers
│   │   └── finance.service.ts       # Finance API helpers
│   │
│   ├── store/
│   │   ├── auth.store.ts            # Signed-in user
│   │   ├── month.store.ts           # Selected month
│   │   └── record-dialog.store.ts   # Which add/edit dialog is open
│   │
│   ├── types/                       # Shared TypeScript types
│   │
│   ├── lib/
│   │   ├── records.ts               # Progress, budget and investment calculations
│   │   ├── utils.ts                 # cn() helper
│   │   └── validation.ts            # Amount field validation
│   │
│   ├── App.tsx                      # Routes
│   ├── index.css                    # Tailwind, design tokens (light and dark)
│   └── main.tsx
│
├── index.html
├── package.json
├── vercel.json
├── vite.config.ts
└── tsconfig.json
```

---

## Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | LandingPage | Marketing home page |
| `/about` | AboutPage | About RiEliOS |
| `/pricing` | PricingPage | Pricing |
| `/contact` | ContactPage | Contact form (display only: messages are not sent yet) |
| `/login` | LoginPage | Email + password login |
| `/register` | RegisterPage | New account creation |
| `/forgot-password` | ForgotPasswordPage | Request password reset email |
| `/reset-password` | ResetPasswordPage | Set new password via token |
| `/dashboard` | DashboardPage | Cash available, spending chart, budgets, savings, investments, targets, latest transactions |
| `/finance` | FinancePage | Tabbed: Income · Expenses · Budgets · Categories |
| `/targets` | TargetsPage | Personal goals with linked savings & investments |
| `/savings` | SavingsPage | Savings goals with deposits and withdrawals |
| `/investments` | InvestmentsPage | Investment tracking with entries log |
| `/life-areas` | LifeAreasPage | Life area organization (shown as "Life Aspects") |
| `/reports` | ReportsPage | Finance, goals, savings, investments, life area & budget analytics |
| `/settings` | SettingsPage | Profile, preferences & account management |
| `/more` | MorePage | Links to the pages not in the phone tab bar |

Routes from `/dashboard` down need a login. Unknown routes redirect to `/`.

---

## Core Features

### Authentication ✅
- Registration, login, forgot password, password reset
- Session kept in an httpOnly cookie set by the backend
- Protected routes with auth guard

### Month picker ✅
- One selected month in the top bar drives the dashboard, finance pages and reports

### Dashboard ✅
- Cash available, and where the month's money went: spent, invested, saved, still available
- Running total of spending against the total budget
- Budgets closest to their limit, with near-limit and over-budget labels
- Active savings, investments and targets
- Latest transactions (income + expenses, newest first)
- **Quick add**, on every page — add an expense, income, saving, investment or target without leaving it

### Finance — Income ✅
- Log income entries: source name, amount, date, optional category & note
- Shows entries for the selected month
- Human-readable date formatting (e.g. "May 19, 2026")
- Edit and delete with confirmation dialog

### Finance — Expenses ✅
- Log expenses: description, amount, date, optional category, payment method & note
- Shows entries for the selected month
- Budget hint — shows remaining budget for the selected category when adding
- Human-readable date formatting
- Edit and delete with confirmation dialog

### Finance — Budgets ✅
- Set monthly spending limits per expense category
- Real-time progress bars with color coding (green → amber at 80% → red when over)
- Edit and delete with confirmation dialog

### Finance — Categories ✅
- Create income, expense, saving, or investment categories
- Custom color with color picker
- Type badges with distinct color coding
- Edit and delete with confirmation dialog

### Savings Goals ✅
- Create savings goals with name, target amount, deadline, status
- Record deposits and withdrawals; the saved amount is calculated from them
- Link to a Personal Goal
- Progress bar per goal, total saved vs total target summary stats
- Status: active, completed, paused, cancelled
- Edit and delete with confirmation dialog

### Personal Goals (My Targets) ✅
- Create goals with title, description, priority (low/medium/high), target date, life area
- Status management: active, completed, paused, cancelled
- Priority and status badges with color coding
- Linked savings goals shown as embedded progress bars
- Linked investments summary
- Target date display
- Edit and delete with confirmation dialog

### Investments ✅
- Track investments with planned budget, expected return
- Link to Personal Goal and Life Area
- Budget usage progress bar (red if over budget)
- Contributed vs Returned metrics with color-coded comparison
- **Entries panel** — log contributions, expenses, returns, and notes with a timestamped history
- **Close an investment** — records the realized gain or loss
- Edit and delete with confirmation dialog

### Life Areas (Life Aspects) ✅
- Define life pillars (Health, Career, Finance, etc.) with emoji picker and description
- Used as a linking dimension across Goals and Investments
- Edit and delete with confirmation dialog

### Reports ✅
- Follows the selected month
- Finance summary: income, expenses, investments, savings, net balance, available cash
- Goals summary: total count, breakdown by status
- Savings summary: deposits, withdrawals, progress toward targets
- Investments summary: budget usage, contributed vs returned, realized and unrealized P&L
- Life areas: linked goals and investments
- Budget performance: planned vs spent per category

### Settings ✅
- Profile: full name, phone, avatar upload
- Preferences: currency, timezone, theme (light, dark, system)
- Account: change password

---

## Shared UI Patterns

### `EmptyState` component
Reusable empty state with icon, title, description, and optional call-to-action button. Used across all list pages.

### `ConfirmDialog` component
Reusable delete confirmation dialog. Applied consistently across all pages — no destructive action fires immediately on click.

### Design system conventions
- Cards: `bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700`
- All mutations show `toast.success` / `toast.error` feedback via Sonner
- Loading states use skeleton pulse animations
- Mobile-responsive tab overflow via `overflow-x-auto` on Finance tabs
- Dark mode toggled via `.dark` class on `<html>` from the user's saved theme preference
- `@custom-variant dark` in `index.css` enables class-based dark mode for Tailwind v4

---

## System Architecture

```
User
 ↓
React Frontend (Vite, React 19)
 ↓
Axios API Layer (services/api.ts)
 ↓
NestJS Backend API
 ↓
Drizzle ORM
 ↓
Supabase PostgreSQL
```

---

## Installation

```bash
git clone https://github.com/RiEliOS/rielios-frontend.git
cd rielios-frontend
pnpm install
cp .env.example .env
```

---

## Environment Variables

```env
# Local
VITE_API_URL=http://localhost:3000

# Production
VITE_API_URL=https://api.os.rielitech.com
```

---

## Run Locally

```bash
pnpm dev
```

Visit: [http://localhost:5173](http://localhost:5173)

---

## Build & Preview

```bash
pnpm build
pnpm preview
```

---

## Deployment

Frontend is deployed on **Vercel**.

**Production:** [https://os.rielitech.com](https://os.rielitech.com)

DNS (managed in Vercel):
| Type | Name | Target |
|------|------|--------|
| CNAME | os | Vercel Target |

`vercel.json` sends every path to `index.html` so client-side routes work on reload.

---

## Git Workflow

| Branch | Purpose |
|--------|---------|
| `main` | Production |
| `develop` | Development |
| `feature/*` | New features |
| `fix/*` | Bug fixes |

---

## Roadmap

### Phase 1 — Authentication ✅ Complete
- Register, login, forgot password, JWT auth, protected routes

### Phase 2 — Finance ✅ Complete
- Income, expenses, budgets, categories
- Month filtering, budget hints

### Phase 3 — Savings ✅ Complete
- Savings goals with deposits, progress tracking, deadlines, status, linked personal goals

### Phase 4 — Goals ✅ Complete
- Personal goals with priority, status, linked savings and investments, life area linking

### Phase 5 — Investments ✅ Complete
- Investment tracking, budget vs contributed vs returned, entries log, closing with realized P&L

### Phase 6 — Life Areas ✅ Complete
- Life area definition with emoji picker, linked to goals and investments

### Phase 7 — Reports ✅ Complete
- Finance, goals, savings, investments, life area, and budget analytics panels

### Phase 8 — Dashboard & UX Polish ✅ Complete
- Real-time KPI cards, linked panels, recent transactions
- Quick Add income/expense from dashboard
- Delete confirmation dialogs across all pages
- Human-readable date formatting everywhere
- Toast notifications on all create/update/delete actions
- EmptyState and ConfirmDialog shared components
- Mobile-responsive finance tab overflow

### Phase 9 — Dark Mode ✅ Complete
- Full system dark mode across every page and component
- Class-based dark mode via `@custom-variant dark` in Tailwind v4
- Theme persisted in user profile (light / dark / system)
- Applied to: Dashboard, Finance, Savings, Investments, Goals, Life Areas, Reports, Settings, and all shared components
- PNG icon blend-mode fix (`dark:mix-blend-normal`) for visibility on dark backgrounds

### Phase 10 — Documents 📋 Planned
- Upload and manage receipts, contracts, and financial records

### Phase 11 — Advanced Analytics 📋 Planned
- Income/expense trend charts (bar, line)
- Category filter on income/expense lists
- Goal progress inline update
- CSV export

---

## License

MIT License

---

<div align="center">

### Built with ❤️ by RiEliTech

**RiEliOS — Your Personal Life Operating System**

</div>
