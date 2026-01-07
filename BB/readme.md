# Evidence Request Workflow API

A compliance evidence management API implementing the buyer request workflow with explicit access control on evidence versions.

## Features

- Buyer can request specific document types
- Factories fulfill by attaching evidence
- Buyer can access only were is shared with buyer.
- Version update

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL
- Environment variable: `DATABASE_URL`

### Installation

```bash
npm install
```

### Database Setup

```bash
# Run migrations
npm run db:migrate

# Seed test data
npm run seed
```

### Start Server

```bash
npm run dev
```

Server runs on http://localhost:3001

## API Endpoints

### Requests

| Method | Endpoint                | Description                  |
| ------ | ----------------------- | ---------------------------- |
| POST   | `/requests`             | Create a document request    |
| GET    | `/requests/:id`         | Get request status           |
| GET    | `/requests`             | List requests (with filters) |
| POST   | `/requests/:id/fulfill` | Factory fulfills request     |

### Evidence Access (Part C Implementation)

| Method | Endpoint                                 | Description                      |
| ------ | ---------------------------------------- | -------------------------------- |
| GET    | `/evidence/versions/:buyerId`            | List buyer's accessible versions |
| GET    | `/evidence/versions/:buyerId/:versionId` | Access specific version          |

## Part C: Access Control Change Request

### The Rule

"Buyer can access evidence versions that explicitly shared fulfill or included a pack."

### What Was Changed

1. **New Database Model**: `BuyerEvidenceAccess`

   - Tracks explicit access grants between buyers and evidence versions
   - Records how access was granted (`fulfill` or `pack`)
   - Links to source request or pack for audit

2. **Modified `BuyerRequest` Model**:

   - Added `fulfilledVersionId` to track which specific version was shared

3. **Fulfill Endpoint** (`POST /requests/:id/fulfill`):

   - Now creates a `BuyerEvidenceAccess` record when fulfilling
   - Grants buyer access to the specific version being shared

4. **New Evidence Endpoints**:
   - `GET /evidence/versions/:buyerId` - Lists ONLY versions buyer has access to
   - `GET /evidence/versions/:buyerId/:versionId` - Returns 403 if no access

 
## Project Structure

```
├── prisma/
│   └── schema.prisma      # Database schema
├── src/
│   ├── server.ts          # Express app entry point
│   ├── seed.ts            # Test data seeder
│   └── routes/
│       ├── requests.ts    # Request workflow endpoints
│       └── evidence.ts    # Evidence access endpoints
├── docs/
│   ├── DESIGN.md          # Design document
│   └── RISKS.md           # Top 3 risks + mitigation
└── package.json
```

## Scripts

```bash
npm run dev
npm run seed
npm run db:migrate
npm run db:generate
```
