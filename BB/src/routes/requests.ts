import { Router } from 'express';
import type {
	BuyerRequestStatus,
	DocType,
} from '../../generated/prisma/enums.js';
import { prisma } from '../../prisma.js';

const router = Router();

/**
 * POST /REQUEST
 * BUYER CREATES A NEW DOCUMENT REQUEST
 */
router.post('/', async (req, res) => {
	try {
		const { buyerId, factoryId, docType, dueDate } = req.body;

		// VALIDATE REQUIRED FIELDS
		if (!buyerId || !factoryId || !docType || !dueDate) {
			return res.status(400).json({
				error: 'Missing required fields: buyerId, factoryId, docType, dueDate',
			});
		}

		// VALIDATE BUYER EXISTS
		const buyer = await prisma.buyer.findUnique({ where: { id: buyerId } });
		if (!buyer) {
			return res.status(404).json({ error: 'Buyer not found' });
		}

		// VALIDATE FACTORY EXISTS
		const factory = await prisma.factory.findUnique({
			where: { id: factoryId },
		});
		if (!factory) {
			return res.status(404).json({ error: 'Factory not found' });
		}

		// CREATE THE REQUEST
		const request = await prisma.buyerRequest.create({
			data: {
				buyerId,
				factoryId,
				docType: docType as DocType,
				dueDate: new Date(dueDate),
				status: 'pending' as BuyerRequestStatus,
			},
			include: {
				buyer: { select: { id: true, name: true } },
				factory: { select: { id: true, name: true } },
			},
		});

		console.log(
			`REQUEST ${request.id} CREATED BY BUYER ${buyer.name} TO FACTORY ${factory.name}`
		);

		res.status(201).json({
			message: 'Request created successfully',
			request: {
				id: request.id,
				docType: request.docType,
				dueDate: request.dueDate,
				status: request.status,
				buyer: request.buyer,
				factory: request.factory,
				requestedAt: request.requestedAt,
			},
		});
	} catch (error) {
		console.error('ERROR CREATING REQUEST:', error);
		res.status(500).json({ error: 'Failed to create request' });
	}
});

/**
 * GET /requests/:id
 * BUYER CHECKS THE STATUS
 */
router.get('/:id', async (req, res) => {
	try {
		const { id } = req.params;
		// IN PRODUCTION, GET FROM JWT
		const { buyerId } = req.query;

		const request = await prisma.buyerRequest.findUnique({
			where: { id },
			include: {
				buyer: { select: { id: true, name: true } },
				factory: { select: { id: true, name: true } },
				evidence: {
					select: {
						id: true,
						docName: true,
						docType: true,
						status: true,
					},
				},
			},
		});

		if (!request) {
			return res.status(404).json({ error: 'Request not found' });
		}

		// IF buyerId PROVIDED, VERIFY ACCESS
		if (buyerId && request.buyerId !== buyerId) {
			return res.status(403).json({
				error: 'Access denied: This request belongs to another buyer',
			});
		}

		// BUILD RESPONSE BASED ON STATUS
		const response: any = {
			id: request.id,
			docType: request.docType,
			dueDate: request.dueDate,
			status: request.status,
			requestedAt: request.requestedAt,
			factory: request.factory,
		};

		if (request.status === 'fulfilled') {
			response.fulfilledAt = request.fulfilledAt;
			response.evidence = request.evidence;
			response.fulfilledVersionId = request.fulfilledVersionId;
		}

		res.json(response);
	} catch (error) {
		console.error('ERROR GETTING REQUEST:', error);
		res.status(500).json({ error: 'Failed to get request' });
	}
});

/**
 * POST /requests/:id/fulfill
 * FACTORY FULFILLS A BUYER REQUEST BY ATTACHING EVIDENCE
 */
router.post('/:id/fulfill', async (req, res) => {
	try {
		const { id } = req.params;
		const { factoryId, evidenceId, versionId } = req.body;

		// VALIDATE REQUIRED FIELDS
		if (!factoryId || !evidenceId) {
			return res.status(400).json({
				error: 'Missing required fields: factoryId, evidenceId',
			});
		}

		// GET THE REQUEST
		const request = await prisma.buyerRequest.findUnique({
			where: { id },
			include: { buyer: true },
		});

		// VALIDATE REQUEST EXISTS
		if (!request) {
			return res.status(404).json({ error: 'Request not found' });
		}

		// VERIFY FACTORY OWNS THIS REQUEST
		if (request.factoryId !== factoryId) {
			return res.status(403).json({
				error: 'Access denied: This request is not assigned to your factory',
			});
		}

		// VERIFY REQUEST IS pending
		if (request.status !== 'pending') {
			return res.status(400).json({
				error: `Cannot fulfill: Request status is '${request.status}'`,
			});
		}

		// GET THE EVIDENCE
		const evidence = await prisma.evidence.findUnique({
			where: { id: evidenceId },
			include: {
				versions: {
					orderBy: { version: 'desc' },
					take: 1,
				},
			},
		});

		// VALIDATE EVIDENCE EXISTS
		if (!evidence) {
			return res.status(404).json({ error: 'Evidence not found' });
		}

		// DETERMINE WHICH VERSION TO SHARE
		let targetVersionId = versionId;
		if (!targetVersionId && evidence.versions.length > 0) {
			targetVersionId = evidence.versions[0].id;
		}

		// VALIDATE VERSION EXISTS
		if (!targetVersionId) {
			return res
				.status(400)
				.json({ error: 'No evidence version available to share' });
		}

		// VERIFY THE VERSION EXISTS
		const version = await prisma.evidenceVersion.findUnique({
			where: { id: targetVersionId },
		});

		// VALIDATE VERSION EXISTS
		if (!version) {
			return res.status(404).json({ error: 'Evidence version not found' });
		}

		// USE TRANSACTION TO FULFILL REQUEST AND GRANT ACCESS
		const result = await prisma.$transaction(async (tx) => {
			// UPDATE THE REQUEST TO FULFILLED
			const updatedRequest = await tx.buyerRequest.update({
				where: { id },
				data: {
					status: 'fulfilled',
					fulfilledAt: new Date(),
					evidenceId,
					fulfilledVersionId: targetVersionId,
				},
			});

			// CREATE EXPLICIT ACCESS GRANT FOR THE BUYER TO THIS VERSION
			const accessGrant = await tx.buyerEvidenceAccess.upsert({
				where: {
					buyerId_evidenceVersionId: {
						buyerId: request.buyerId,
						evidenceVersionId: targetVersionId,
					},
				},
				create: {
					buyerId: request.buyerId,
					evidenceVersionId: targetVersionId,
					grantedVia: 'fulfill',
					sourceRequestId: id,
				},
				update: {
					// IF ALREADY EXISTS (E.G., FROM PACK), DON'T OVERWRITE
				},
			});

			return { updatedRequest, accessGrant };
		});

		console.log(
			`REQUEST ${id} FULFILLED. BUYER ${request.buyer.name} GRANTED ACCESS TO VERSION ${targetVersionId}`
		);

		res.json({
			message: 'Request fulfilled successfully',
			request: {
				id: result.updatedRequest.id,
				status: result.updatedRequest.status,
				fulfilledAt: result.updatedRequest.fulfilledAt,
				evidenceId: result.updatedRequest.evidenceId,
				fulfilledVersionId: result.updatedRequest.fulfilledVersionId,
			},
			accessGranted: {
				buyerId: request.buyerId,
				evidenceVersionId: targetVersionId,
				grantedVia: 'fulfill',
			},
		});
	} catch (error) {
		console.error('Error fulfilling request:', error);
		res.status(500).json({ error: 'Failed to fulfill request' });
	}
});

/**
 * GET /requests
 * LIST REQUESTS WITH FILTERS
 */
router.get('/', async (req, res) => {
	try {
		const { buyerId, factoryId, status } = req.query;

		const where: any = {};
		if (buyerId) where.buyerId = buyerId;
		if (factoryId) where.factoryId = factoryId;
		if (status) where.status = status;

		const requests = await prisma.buyerRequest.findMany({
			where,
			include: {
				buyer: { select: { id: true, name: true } },
				factory: { select: { id: true, name: true } },
			},
			orderBy: { requestedAt: 'desc' },
		});

		res.json({
			count: requests.length,
			requests: requests.map((r) => ({
				id: r.id,
				docType: r.docType,
				dueDate: r.dueDate,
				status: r.status,
				requestedAt: r.requestedAt,
				fulfilledAt: r.fulfilledAt,
				buyer: r.buyer,
				factory: r.factory,
			})),
		});
	} catch (error) {
		console.error('Error listing requests:', error);
		res.status(500).json({ error: 'Failed to list requests' });
	}
});

export { router as requestRoutes };
