import { prisma } from '../prisma.js';

/**
 * Seed script to create test data for the request workflow
 */
async function seed() {
	console.log(' Seeding database...\n');

	// Clean up existing data (in reverse order of dependencies)
	await prisma.buyerEvidenceAccess.deleteMany({});
	await prisma.packEvidence.deleteMany({});
	await prisma.pack.deleteMany({});
	await prisma.buyerRequest.deleteMany({});
	await prisma.evidenceVersion.deleteMany({});
	await prisma.evidence.deleteMany({});
	await prisma.factory.deleteMany({});
	await prisma.buyer.deleteMany({});
	await prisma.user.deleteMany({});
	await prisma.organization.deleteMany({});

	console.log('✓ Cleaned existing data\n');

	// Create Organization
	const org = await prisma.organization.create({
		data: {
			name: 'Acme Manufacturing Corp',
		},
	});
	console.log(`✓ Created organization: ${org.name}`);

	// Create User (for evidence uploads)
	const user = await prisma.user.create({
		data: {
			name: 'Abdur Shobur',
			email: 'shobur@example.com',
		},
	});
	console.log(`✓ Created user: ${user.name}`);

	// Create Buyer
	const buyer = await prisma.buyer.create({
		data: {
			name: 'Global Retail Inc',
		},
	});
	console.log(`✓ Created buyer: ${buyer.name}`);

	// Create Factory
	const factory = await prisma.factory.create({
		data: {
			name: 'Acme Factory #1',
		},
	});
	console.log(`✓ Created factory: ${factory.name}`);

	// Create Evidence with versions
	const evidence = await prisma.evidence.create({
		data: {
			docName: 'ISO 9001 Quality Certificate',
			docType: 'certificate',
			status: 'active',
			expiry: new Date('2027-12-31'),
			metadata: { issuer: 'TÜV Rheinland', scope: 'Quality Management' },
			organizationId: org.id,
		},
	});
	console.log(`✓ Created evidence: ${evidence.docName}`);

	// Create evidence versions
	const version1 = await prisma.evidenceVersion.create({
		data: {
			evidenceId: evidence.id,
			version: 1,
			uploadedBy: user.id,
			notes: 'Initial certificate upload',
			fileSize: 1024000,
			fileUrl: 'https://storage.example.com/certificates/iso9001-v1.pdf',
			expiry: new Date('2026-12-31'),
		},
	});

	const version2 = await prisma.evidenceVersion.create({
		data: {
			evidenceId: evidence.id,
			version: 2,
			uploadedBy: user.id,
			notes: 'Renewed certificate with extended scope',
			fileSize: 1200000,
			fileUrl: 'https://storage.example.com/certificates/iso9001-v2.pdf',
			expiry: new Date('2027-12-31'),
		},
	});
	console.log(`✓ Created evidence versions: v1, v2`);

	// Create another evidence for variety
	const evidence2 = await prisma.evidence.create({
		data: {
			docName: 'Factory Audit Report 2025',
			docType: 'audit',
			status: 'active',
			metadata: { auditor: 'SGS', rating: 'A' },
			organizationId: org.id,
		},
	});

	const version3 = await prisma.evidenceVersion.create({
		data: {
			evidenceId: evidence2.id,
			version: 1,
			uploadedBy: user.id,
			notes: 'Annual audit report',
			fileSize: 2500000,
			fileUrl: 'https://storage.example.com/audits/2025-audit.pdf',
		},
	});
	console.log(`✓ Created audit evidence with version`);

	console.log('\n📋 Test Data Summary:');
	console.log('─'.repeat(50));
	console.log(`Organization ID: ${org.id}`);
	console.log(`User ID:         ${user.id}`);
	console.log(`Buyer ID:        ${buyer.id}`);
	console.log(`Factory ID:      ${factory.id}`);
	console.log(`Evidence ID:     ${evidence.id} (ISO Certificate)`);
	console.log(`  Version 1 ID:  ${version1.id}`);
	console.log(`  Version 2 ID:  ${version2.id}`);
	console.log(`Evidence2 ID:    ${evidence2.id} (Audit Report)`);
	console.log(`  Version 3 ID:  ${version3.id}`);
	console.log('─'.repeat(50));

	console.log('\n🎯 Example API Calls:');
	console.log('─'.repeat(50));
	console.log(`
# 1. Create a request (Buyer requests certificate from Factory)
curl -X POST http://localhost:3001/requests \\
  -H "Content-Type: application/json" \\
  -d '{
    "buyerId": "${buyer.id}",
    "factoryId": "${factory.id}",
    "docType": "certificate",
    "dueDate": "2026-02-01"
  }'

# 2. Factory fulfills the request
curl -X POST http://localhost:3001/requests/{REQUEST_ID}/fulfill \\
  -H "Content-Type: application/json" \\
  -d '{
    "factoryId": "${factory.id}",
    "evidenceId": "${evidence.id}"
  }'

# 3. Buyer checks request status
curl http://localhost:3001/requests/{REQUEST_ID}?buyerId=${buyer.id}

# 4. Buyer views accessible evidence versions (Part C)
curl http://localhost:3001/evidence/versions/${buyer.id}
`);

	console.log('\n Seeding complete!\n');
}

seed()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (e) => {
		console.error('Seed error:', e);
		await prisma.$disconnect();
		process.exit(1);
	});
