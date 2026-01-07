# SentryLink Comply Phase A - Document

### Frontend Stack

- **Next.js 15** (React 19)

  - SSR, SSG, CSR support
  - Built-in routing and Image and Font Optimize

- **TanStack Table (React Table)**

  - Easy for sorting, filtering, pagination
  - column and row customize option

- **Radix UI**

  - Keyboard support
  - Easy to customize

- **Tailwind CSS**

  - Utility-first design

- **nuqs (Next.js URL State)**
  - URL query parameter management

### Backend

- **Node.js/Express or Node.js/Nest JS**
  - RESTful API for evidence management
  - File upload handling
  - Authentication/authorization

### Database

- **PostgreSQL**
  - Relational data model for evidence, versions, requests
  - ACID compliance for data integrity
  - JSONB support for flexible metadata

### Storage

- **AWS S3 or Azure Blob Storage**
  - Scalable file storage
  - Version control support
  - CDN integration for fast downloads

## Data Model

#### Evidence

```typescript
{
  id: string (UUID)
  docName: string
  docType: 'certificate' | 'license' | 'permit' | 'inspection' | 'audit'
  status: 'active' | 'expired' | 'expiring_soon' | 'pending'
  expiry: Date | null
  createdAt: Date
  lastUpdated: Date
  metadata: JSONB (flexible schema)
  organizationId: string (FK)
}
```

#### EvidenceVersion

```typescript
{
  id: string (UUID)
  evidenceId: string (FK)
  version: number
  uploadedAt: Date
  uploadedBy: string (FK to User)
  notes: string
  fileSize: number
  fileUrl: string (S3/blob URL)
  expiry: Date | null
}
```

#### BuyerRequest

```typescript
{
	id: string(UUID);
	buyerId: string(FK);
	factoryId: string(FK);
	docType: DocType;
	dueDate: Date;
	status: 'pending' | 'fulfilled' | 'overdue';
	requestedAt: Date;
	fulfilledAt: Date | null;
	evidenceId: string | null(FK, nullable);
}
```

#### Pack

```typescript
{
	id: string(UUID);
	name: string;
	factoryId: string(FK);
	createdAt: Date;
	status: 'draft' | 'exporting' | 'completed' | 'failed';
	exportedAt: Date | null;
	exportUrl: string | null;
}
```

#### PackEvidence

```typescript
{
	packId: string(FK);
	evidenceId: string(FK);
	addedAt: Date;
	addedBy: string(FK);
}
```

### Relationships

- **Evidence** 1:N **EvidenceVersion** (one evidence has many versions)
- **Evidence** N:M **Pack** (Evidence have many pack)
- **BuyerRequest** N:1 **Evidence** (many requests for one evidence)
- **Evidence** N:1 **Organization** (many evidence for one organization)
- **EvidenceVersion** N:1 **User** (many versions by one user)

### Basic Rules

1. **Document Type Matching**

   - Buyer requests specific docType
   - Factory can only fulfill with matching docType evidence

2. **Status Validation**

   - Only "active" evidence can be added to packs

3. **Expiry Date Check**

   - Evidence must not be expired

4. **Version Selection**
   - Latest version is used by default

## Export Pack

### Architecture

1. **Pack Creation**

   - User selects evidence items
   - Creates pack with status "draft"
   - Pack stored in database

2. **Export Job Queue**

   - User triggers export → pack status → "exporting"
   - Job added to queue by Redis
   - Background worker processes job

3. **Export Process**

   ```
   For each evidence in pack:
     - Fetch the version
     - Download file from S3/blob storage
     - Add to export

   Generate export package:
     - Create ZIP archive
     - Generate URL also add expires time
   ```

4. **Completion**
   - Update pack status → "completed"
   - Store export URL
   - Send notification to user
   - User can download

## Testing Plan

### Unit Tests

- **Components**: StatusChip, Modal, DataTable
- **Utils**: Date formatting, file size formatting
- **Filters**: Evidence filtering logic

## 8-Week Delivery Plan (4 Milestones)

### Milestone 1: Foundation

**Goal**: Setup and UI

**Deliverables**:

- Project setup (Next.js, TypeScript, Tailwind)
- Component library (StatusChip, Modal, Table)
- Evidence Vault list screen (Screen A)
- Mock data and types
- URL query parameter

### Milestone 2: Evidence Management

**Goal**: Complete evidence detail and versioning

**Deliverables**:

- Evidence detail screen (Screen B)
- Version list, Status, Expiry manage
- File upload and Version manage

### Milestone 3: Buyer Requests

**Goal**: Request fulfillment workflow

**Deliverables**:

- Buyer request list (Screen C)
- Fulfill modal
- Request status updates
- New evidence create

### Milestone 4: Pack Export

**Goal**: Pack creation and export functionality

**Deliverables**:

- Pack creation, list, job queue
- Export download and notification
