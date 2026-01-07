# Design Document: Evidence Request Workflow

## Overview

This implementation delivers a **Request Workflow Slice** for a compliance evidence management system.

- It enables buyers to request documents from factories
- factories to fulfill those requests
- implements strict access control on evidence versions.

### 1. Buyer Creates Request

```
POST /requests
{ buyerId, factoryId, docType, dueDate }
→ Creates BuyerRequest with status: "pending"
```

### 2. Factory Fulfills Request

```
POST /requests/:id/fulfill
{ factoryId, evidenceId, versionId? }
→ Updates BuyerRequest status to "fulfilled"
→ Creates BuyerEvidenceAccess record (grants explicit access)
```

### 3. Buyer Checks Status

```
GET /requests/:id?buyerId=xxx
→ Returns request details including evidence info if fulfilled
```

## Data Model Changes

### New Model: `BuyerEvidenceAccess`

```prisma
model BuyerEvidenceAccess {
  id                String   @id @default(uuid())
  buyerId           String
  evidenceVersionId String
  grantedAt         DateTime @default(now())
  grantedVia        AccessGrantType  // 'fulfill' | 'pack'
  sourceRequestId   String?          // If granted via fulfill
  sourcePackId      String?          // If granted via pack

  @@unique([buyerId, evidenceVersionId])
}

enum AccessGrantType {
  fulfill
  pack
}
```

### Modified: `BuyerRequest`

Added `fulfilledVersionId` field to track which specific version was shared.

## Access Control Implementation (Part C)

**Rule**: "Buyer can only access evidence versions that were explicitly shared via fulfill or included in a pack."

### How It Works

1. **On Fulfill**: When a factory fulfills a request, a `BuyerEvidenceAccess` record is created linking the buyer to the specific evidence version.

2. **On Evidence Access**: When a buyer requests an evidence version:

   - System checks `BuyerEvidenceAccess` for a record matching (buyerId, evidenceVersionId)
   - If found → Return version details
   - If not found → Return 403 "Access denied"

3. **Audit Trail**: The `grantedVia` and `sourceRequestId/sourcePackId` fields provide full audit capability.

| Method | Endpoint                                          |
| ------ | ------------------------------------------------- |
| POST   | `/requests`                                       |
| GET    | `/requests/:id`                                   |
| GET    | `/requests`                                       |
| POST   | `/requests/:id/fulfill`                           |
| GET    | `/evidence/versions/:buyerId`                     |
| GET    | `/evidence/versions/:buyerId/:versionId`          |
| POST   | `/evidence/versions/:versionId/grant-pack-access` |

## Technology Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL

# Top 3 Risks + Mitigation Strategies

- Buyers could potentially access unshared versions.
  - need a center middleware for check
- Stale Access after evidence
  - need to check expiresAt DateTime? carefully.
- Version Update Evidence if Problem
  - when update version for Buyer need proper check.
