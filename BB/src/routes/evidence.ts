import { Router } from 'express';
import { prisma } from '../../prisma.js';

const router = Router();

/**
 * GET /evidence/versions/:buyerId
 *
 * PART C IMPLEMENTATION: ACCESS CONTROL RULE
 * "BUYER CAN ONLY ACCESS EVIDENCE VERSIONS THAT WERE EXPLICITLY SHARED
 *  VIA FULFILL OR INCLUDED IN A PACK."
 *
 * THIS ENDPOINT RETURNS ONLY THE EVIDENCE VERSIONS THAT A BUYER HAS
 * BEEN EXPLICITLY GRANTED ACCESS TO.
 */
router.get('/versions/:buyerId', async (req, res) => {
	try {
		const { buyerId } = req.params;

		// VALIDATE BUYER EXISTS
		const buyer = await prisma.buyer.findUnique({ where: { id: buyerId } });
		if (!buyer) {
			return res.status(404).json({ error: 'Buyer not found' });
		}

		// GET ALL EVIDENCE VERSIONS THE BUYER HAS EXPLICIT ACCESS TO
		const accessibleVersions = await prisma.buyerEvidenceAccess.findMany({
			where: { buyerId },
			include: {
				evidenceVersion: {
					include: {
						evidence: {
							select: {
								id: true,
								docName: true,
								docType: true,
								status: true,
							},
						},
					},
				},
			},
			orderBy: { grantedAt: 'desc' },
		});

		res.json({
			buyerId,
			buyerName: buyer.name,
			accessibleVersionsCount: accessibleVersions.length,
			versions: accessibleVersions.map((access) => ({
				versionId: access.evidenceVersionId,
				version: access.evidenceVersion.version,
				fileUrl: access.evidenceVersion.fileUrl,
				fileSize: access.evidenceVersion.fileSize,
				uploadedAt: access.evidenceVersion.uploadedAt,
				notes: access.evidenceVersion.notes,
				evidence: access.evidenceVersion.evidence,
				access: {
					grantedAt: access.grantedAt,
					grantedVia: access.grantedVia,
					sourceRequestId: access.sourceRequestId,
					sourcePackId: access.sourcePackId,
				},
			})),
		});
	} catch (error) {
		console.error('ERROR GETTING ACCESSIBLE VERSIONS:', error);
		res.status(500).json({ error: 'Failed to get accessible versions' });
	}
});

/**
 * GET /evidence/versions/:buyerId/:versionId
 *
 * PART C: CHECK IF A SPECIFIC VERSION IS ACCESSIBLE TO A BUYER
 * RETURNS THE VERSION DETAILS ONLY IF ACCESS WAS EXPLICITLY GRANTED.
 */
router.get('/versions/:buyerId/:versionId', async (req, res) => {
	try {
		const { buyerId, versionId } = req.params;

		// CHECK IF BUYER HAS EXPLICIT ACCESS TO THIS VERSION
		const access = await prisma.buyerEvidenceAccess.findUnique({
			where: {
				buyerId_evidenceVersionId: {
					buyerId,
					evidenceVersionId: versionId,
				},
			},
			include: {
				evidenceVersion: {
					include: {
						evidence: {
							select: {
								id: true,
								docName: true,
								docType: true,
								status: true,
							},
						},
					},
				},
			},
		});

		if (!access) {
			return res.status(403).json({
				error: 'Access denied',
				message:
					'This evidence version was not explicitly shared with you. ' +
					'You can only access versions that were shared via fulfill or pack.',
			});
		}

		res.json({
			versionId: access.evidenceVersionId,
			version: access.evidenceVersion.version,
			fileUrl: access.evidenceVersion.fileUrl,
			fileSize: access.evidenceVersion.fileSize,
			uploadedAt: access.evidenceVersion.uploadedAt,
			notes: access.evidenceVersion.notes,
			expiry: access.evidenceVersion.expiry,
			evidence: access.evidenceVersion.evidence,
			access: {
				grantedAt: access.grantedAt,
				grantedVia: access.grantedVia,
				sourceRequestId: access.sourceRequestId,
				sourcePackId: access.sourcePackId,
			},
		});
	} catch (error) {
		console.error('ERROR CHECKING VERSION ACCESS:', error);
		res.status(500).json({ error: 'Failed to check version access' });
	}
});

/**
 * POST /evidence/versions/:versionId/grant-pack-access
 *
 * GRANT A BUYER ACCESS TO AN EVIDENCE VERSION VIA PACK INCLUSION.
 */
router.post('/versions/:versionId/grant-pack-access', async (req, res) => {
	try {
		const { versionId } = req.params;
		const { buyerId, packId } = req.body;

		if (!buyerId || !packId) {
			return res.status(400).json({
				error: 'Missing required fields: buyerId, packId',
			});
		}

		// VERIFY THE VERSION EXISTS
		const version = await prisma.evidenceVersion.findUnique({
			where: { id: versionId },
		});

		if (!version) {
			return res.status(404).json({ error: 'Evidence version not found' });
		}

		// CREATE ACCESS GRANT
		const access = await prisma.buyerEvidenceAccess.upsert({
			where: {
				buyerId_evidenceVersionId: {
					buyerId,
					evidenceVersionId: versionId,
				},
			},
			create: {
				buyerId,
				evidenceVersionId: versionId,
				grantedVia: 'pack',
				sourcePackId: packId,
			},
			update: {
				// IF ALREADY EXISTS, DON'T OVERWRITE
			},
		});

		console.log(`BUYER ${buyerId} GRANTED PACK ACCESS TO VERSION ${versionId}`);

		res.json({
			message: 'Access granted successfully',
			access: {
				buyerId,
				evidenceVersionId: versionId,
				grantedVia: access.grantedVia,
				grantedAt: access.grantedAt,
			},
		});
	} catch (error) {
		console.error('ERROR GRANTING PACK ACCESS:', error);
		res.status(500).json({ error: 'Failed to grant pack access' });
	}
});

export { router as evidenceRoutes };
