import type {
	BuyerRequest,
	DocType,
	Evidence,
	EvidenceStatus,
	EvidenceVaultResponse,
	RequestStatus,
} from '@/types/evidence-vault';
import { addDays, formatISO, subDays } from 'date-fns';

// DOC TYPES
const docTypes: DocType[] = [
	'certificate',
	'license',
	'permit',
	'inspection',
	'audit',
];

// STATUSES
const statuses: EvidenceStatus[] = [
	'active',
	'expired',
	'expiring_soon',
	'pending',
];

// GENERATE MOCK EVIDENCE
function generateMockEvidence(id: string): Evidence {
	// GET DOC TYPE
	const docType = docTypes[Math.floor(Math.random() * docTypes.length)];

	// GET STATUS
	const status = statuses[Math.floor(Math.random() * statuses.length)];

	// GET NOW
	const now = new Date();

	// GET EXPIRY
	const expiry =
		Math.random() > 0.3
			? formatISO(addDays(now, Math.floor(Math.random() * 365)))
			: null;

	// GET VERSIONS
	const versions = Array.from(
		{ length: Math.floor(Math.random() * 3) + 1 }, // GENERATE 1 TO 3 VERSIONS
		(_, i) => ({
			id: `${id}-v${i + 1}`, // ID
			version: i + 1, // VERSION
			uploadedAt: formatISO(subDays(now, Math.floor(Math.random() * 30))), // UPLOADED AT
			uploadedBy: `User ${Math.floor(Math.random() * 10) + 1}`, // UPLOADED BY
			notes: i === 0 ? 'Initial upload' : `Version ${i + 1} update`, // NOTES
			fileSize: Math.floor(Math.random() * 5000000) + 100000, // FILE SIZE
		})
	);

	return {
		id,
		docName: `${
			docType.charAt(0).toUpperCase() + docType.slice(1)
		} Document ${id.slice(-4)}`,
		docType,
		status,
		expiry,
		versions,
		lastUpdated: versions[0].uploadedAt,
		createdAt: formatISO(subDays(now, Math.floor(Math.random() * 90))),
		metadata: {
			description: `Sample ${docType} document`,
		},
	};
}

// GENERATE MOCK REQUESTS
function generateMockRequests(): BuyerRequest[] {
	// GET NOW
	const now = new Date();
	return Array.from({ length: 8 }, (_, i) => {
		// GET DOC TYPE
		const docType = docTypes[Math.floor(Math.random() * docTypes.length)];

		// GET STATUS
		const status: RequestStatus =
			i < 3 ? 'pending' : i < 6 ? 'fulfilled' : 'overdue';

		// GET DUE DATE
		const dueDate = formatISO(addDays(now, Math.floor(Math.random() * 30) - 5));

		return {
			id: `req-${i + 1}`,
			docType,
			dueDate,
			status,
			buyerName: `Buyer ${i + 1}`,
			requestedAt: formatISO(subDays(now, Math.floor(Math.random() * 10))),
		};
	});
}

// GENERATE MOCK EVIDENCE LIST
const allMockEvidence: Evidence[] = Array.from({ length: 25 }, (_, i) =>
	generateMockEvidence(`ev-${String(i + 1).padStart(3, '0')}`)
);

// GENERATE MOCK REQUESTS
export const mockBuyerRequests: BuyerRequest[] = generateMockRequests();

// FETCH EVIDENCE VAULT
export async function fetchEvidenceVault(params: {
	page: number; // PAGE
	limit: number; // LIMIT
	docType?: string; // DOC TYPE
	status?: string; // STATUS
	expiry?: string; // EXPIRY
	search?: string; // SEARCH
}): Promise<EvidenceVaultResponse> {
	// DELAY
	await new Promise((resolve) => setTimeout(resolve, 300));

	// FILTERED EVIDENCE
	let filtered = [...allMockEvidence];

	// FILTER BY DOC TYPE
	if (params.docType && params.docType !== 'all') {
		filtered = filtered.filter((e) => e.docType === params.docType);
	}

	// FILTER BY STATUS
	if (params.status && params.status !== 'all') {
		filtered = filtered.filter((e) => e.status === params.status);
	}

	// FILTER BY EXPIRY
	if (params.expiry && params.expiry !== 'all') {
		// GET NOW
		const now = new Date();

		// GET SOON DATE
		const soonDate = addDays(now, 30);

		// FILTER BY EXPIRED
		if (params.expiry === 'expired') {
			filtered = filtered.filter((e) => e.expiry && new Date(e.expiry) < now);

			// FILTER BY EXPIRING SOON
		} else if (params.expiry === 'expiring_soon') {
			filtered = filtered.filter(
				(e) =>
					e.expiry &&
					new Date(e.expiry) >= now &&
					new Date(e.expiry) <= soonDate
			);
		}
	}

	// FILTER BY SEARCH
	if (params.search) {
		// GET SEARCH TERM
		const searchLower = params.search.toLowerCase();

		// FILTER BY SEARCH
		filtered = filtered.filter(
			(e) =>
				e.docName.toLowerCase().includes(searchLower) ||
				e.docType.toLowerCase().includes(searchLower)
		);
	}

	// PAGINATION
	const start = (params.page - 1) * params.limit;
	const end = start + params.limit;
	const paginated = filtered.slice(start, end);

	return {
		data: paginated,
		meta: {
			pagination: {
				page: params.page,
				page_size: params.limit,
				total: filtered.length,
				total_pages: Math.ceil(filtered.length / params.limit),
			},
		},
	};
}

// FETCH EVIDENCE BY ID
export async function fetchEvidenceById(id: string): Promise<Evidence | null> {
	// DELAY
	await new Promise((resolve) => setTimeout(resolve, 200));

	// FIND EVIDENCE BY ID
	return allMockEvidence.find((e) => e.id === id) || null;
}
