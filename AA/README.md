# SentryLink Comply - Evidence Vault Phase A

A React/Next.js UI demonstration of SentryLink Comply Phase A

## Getting Started

### Prerequisites

- Node.js >= 20.0.0
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Features

### Screen A - Evidence Vault

- Table with columns: Doc Name, Doc Type, Status, Expiry, Versions, Last Updated, Actions
- Filters: Doc Type, Status, Expiry (expired/expiring soon/all), Search
- Bulk select
- "Add to Pack" button
- URL query parameter for all filters

### Screen B - Evidence Detail + Versions

- Evidence metadata display with status chip
- Version list showing: version number, date, uploader, notes, file size
- "Upload New Version" button opens modal with:
  - Notes ,Expiry date, File upload

### Screen C - Buyer Request To-Do

- List of request items with docType, due date, and status
- "Fulfill" action opens modal:
  - Choose existing evidence or create new evidence
  - Mark item as fulfilled

## Tech Stack

- Next.js 15
- TypeScript
- TanStack Table
- Radix UI
- Tailwind CSS
- nuqs
- React Query
- date-fns

### Available Routes

- `/evidence-vault` - Evidence Vault list (Screen A)
- `/evidence-vault/[id]` - Evidence detail and versions (Screen B)
- `/buyer-requests` - Buyer request to-do list (Screen C)
- `/doc` - Small Documentation

## Project Structure

```
src/
├── app/
│   └── (dashboard)/
│       ├── evidence-vault/
│       │   ├── page.tsx
│       │   ├── page.client.tsx
│       │   └── [id]/
│       │       ├── page.tsx
│       │       └── page.client.tsx
│       └── buyer-requests/
│           ├── page.tsx
│           └── page.client.tsx
├── components/
│   └── evidence-vault/
│       ├── status-chip.tsx
│       ├── modal.tsx
│       ├── data-table.tsx
│       ├── columns.tsx
│       └── toolbar.tsx
├── lib/
│   └── evidence-vault-dummy.ts
└── types/
    └── evidence-vault.ts
```
