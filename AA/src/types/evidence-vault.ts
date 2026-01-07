// DOC TYPE
export type DocType =
	| 'certificate'
	| 'license'
	| 'permit'
	| 'inspection'
	| 'audit';

// EVIDENCE STATUS
export type EvidenceStatus = 'active' | 'expired' | 'expiring_soon' | 'pending';

// REQUEST STATUS
export type RequestStatus = 'pending' | 'fulfilled' | 'overdue';

// EVIDENCE VERSION
export interface EvidenceVersion {
	id: string;
	version: number;
	uploadedAt: string;
	uploadedBy: string;
	notes: string;
	fileSize: number;
	fileUrl?: string;
	expiry?: string | null;
}

// EVIDENCE
export interface Evidence {
	id: string;
	docName: string;
	docType: DocType;
	status: EvidenceStatus;
	expiry: string | null;
	versions: EvidenceVersion[];
	lastUpdated: string;
	createdAt: string;
	metadata?: {
		description?: string;
		organization?: string;
		[key: string]: any;
	};
}

// BUYER REQUEST
export interface BuyerRequest {
	id: string;
	docType: DocType;
	dueDate: string;
	status: RequestStatus;
	buyerName?: string;
	requestedAt: string;
}

// EVIDENCE VAULT RESPONSE
export interface EvidenceVaultResponse {
	data: Evidence[];
	meta: {
		pagination: {
			page: number;
			page_size: number;
			total: number;
			total_pages: number;
		};
	};
}
