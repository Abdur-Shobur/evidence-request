export default function DocPage() {
	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
			<div className="container mx-auto max-w-4xl px-6 py-12">
				{/* Header */}
				<header className="mb-12 text-center">
					<h1 className="mb-4 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
						SentryLink Comply Phase A
					</h1>
					<p className="text-lg text-slate-600 dark:text-slate-400">
						Technical Design Document
					</p>
				</header>

				{/* Table of Contents */}
				<nav className="mb-12 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
					<h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
						Table of Contents
					</h2>
					<ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
						<li>
							<a
								href="#frontend-stack"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								1. Frontend Stack
							</a>
						</li>
						<li>
							<a
								href="#backend"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								2. Backend
							</a>
						</li>
						<li>
							<a
								href="#database"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								3. Database
							</a>
						</li>
						<li>
							<a
								href="#storage"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								4. Storage
							</a>
						</li>
						<li>
							<a
								href="#data-model"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								5. Data Model
							</a>
						</li>
						<li>
							<a
								href="#export-pack"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								6. Export Pack
							</a>
						</li>
						<li>
							<a
								href="#testing"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								7. Testing Plan
							</a>
						</li>
						<li>
							<a
								href="#delivery"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								8. Delivery Plan
							</a>
						</li>
					</ul>
				</nav>

				{/* Frontend Stack */}
				<Section id="frontend-stack" title="Frontend Stack">
					<TechCard
						title="Next.js 15 (React 19)"
						items={[
							'SSR, SSG, CSR support',
							'Built-in routing and Image and Font Optimize',
						]}
					/>
					<TechCard
						title="TanStack Table (React Table)"
						items={[
							'Easy for sorting, filtering, pagination',
							'Column and row customize option',
						]}
					/>
					<TechCard
						title="Radix UI"
						items={['Keyboard support', 'Easy to customize']}
					/>
					<TechCard title="Tailwind CSS" items={['Utility-first design']} />
					<TechCard
						title="nuqs (Next.js URL State)"
						items={['URL query parameter management']}
					/>
				</Section>

				{/* Backend */}
				<Section id="backend" title="Backend">
					<TechCard
						title="Node.js/Express or Node.js/Nest JS"
						items={[
							'RESTful API for evidence management',
							'File upload handling',
							'Authentication/authorization',
						]}
					/>
				</Section>

				{/* Database */}
				<Section id="database" title="Database">
					<TechCard
						title="PostgreSQL"
						items={[
							'Relational data model for evidence, versions, requests',
							'ACID compliance for data integrity',
							'JSONB support for flexible metadata',
						]}
					/>
				</Section>

				{/* Storage */}
				<Section id="storage" title="Storage">
					<TechCard
						title="AWS S3 or Azure Blob Storage"
						items={[
							'Scalable file storage',
							'Version control support',
							'CDN integration for fast downloads',
						]}
					/>
				</Section>

				{/* Data Model */}
				<Section id="data-model" title="Data Model">
					<DataModelCard
						title="Evidence"
						fields={[
							{ name: 'id', type: 'string (UUID)' },
							{ name: 'docName', type: 'string' },
							{
								name: 'docType',
								type: "'certificate' | 'license' | 'permit' | 'inspection' | 'audit'",
							},
							{
								name: 'status',
								type: "'active' | 'expired' | 'expiring_soon' | 'pending'",
							},
							{ name: 'expiry', type: 'Date | null' },
							{ name: 'createdAt', type: 'Date' },
							{ name: 'lastUpdated', type: 'Date' },
							{ name: 'metadata', type: 'JSONB (flexible schema)' },
							{ name: 'organizationId', type: 'string (FK)' },
						]}
					/>
					<DataModelCard
						title="EvidenceVersion"
						fields={[
							{ name: 'id', type: 'string (UUID)' },
							{ name: 'evidenceId', type: 'string (FK)' },
							{ name: 'version', type: 'number' },
							{ name: 'uploadedAt', type: 'Date' },
							{ name: 'uploadedBy', type: 'string (FK to User)' },
							{ name: 'notes', type: 'string' },
							{ name: 'fileSize', type: 'number' },
							{ name: 'fileUrl', type: 'string (S3/blob URL)' },
							{ name: 'expiry', type: 'Date | null' },
						]}
					/>
					<DataModelCard
						title="BuyerRequest"
						fields={[
							{ name: 'id', type: 'string (UUID)' },
							{ name: 'buyerId', type: 'string (FK)' },
							{ name: 'factoryId', type: 'string (FK)' },
							{ name: 'docType', type: 'DocType' },
							{ name: 'dueDate', type: 'Date' },
							{
								name: 'status',
								type: "'pending' | 'fulfilled' | 'overdue'",
							},
							{ name: 'requestedAt', type: 'Date' },
							{ name: 'fulfilledAt', type: 'Date | null' },
							{ name: 'evidenceId', type: 'string | null (FK, nullable)' },
						]}
					/>
					<DataModelCard
						title="Pack"
						fields={[
							{ name: 'id', type: 'string (UUID)' },
							{ name: 'name', type: 'string' },
							{ name: 'factoryId', type: 'string (FK)' },
							{ name: 'createdAt', type: 'Date' },
							{
								name: 'status',
								type: "'draft' | 'exporting' | 'completed' | 'failed'",
							},
							{ name: 'exportedAt', type: 'Date | null' },
							{ name: 'exportUrl', type: 'string | null' },
						]}
					/>
					<DataModelCard
						title="PackEvidence"
						fields={[
							{ name: 'packId', type: 'string (FK)' },
							{ name: 'evidenceId', type: 'string (FK)' },
							{ name: 'addedAt', type: 'Date' },
							{ name: 'addedBy', type: 'string (FK)' },
						]}
					/>

					{/* Relationships */}
					<div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
						<h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
							Relationships
						</h3>
						<ul className="mb-2 space-y-2 text-sm text-slate-600 dark:text-slate-400">
							<li className="flex items-center gap-2">
								<span className="font-medium text-blue-600 dark:text-blue-400">
									Evidence
								</span>
								<span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono dark:bg-slate-700">
									1:N
								</span>
								<span className="font-medium text-green-600 dark:text-green-400">
									EvidenceVersion
								</span>
								<span className="text-slate-500">
									(one evidence has many versions)
								</span>
							</li>
							<li className="flex items-center gap-2">
								<span className="font-medium text-blue-600 dark:text-blue-400">
									Evidence
								</span>
								<span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono dark:bg-slate-700">
									N:M
								</span>
								<span className="font-medium text-purple-600 dark:text-purple-400">
									Pack
								</span>
								<span className="text-slate-500">
									(Evidence have many pack)
								</span>
							</li>
							<li className="flex items-center gap-2">
								<span className="font-medium text-orange-600 dark:text-orange-400">
									BuyerRequest
								</span>
								<span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono dark:bg-slate-700">
									N:1
								</span>
								<span className="font-medium text-blue-600 dark:text-blue-400">
									Evidence
								</span>
								<span className="text-slate-500">
									(many requests for one evidence)
								</span>
							</li>
							<li className="flex items-center gap-2">
								<span className="font-medium text-blue-600 dark:text-blue-400">
									Evidence
								</span>
								<span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono dark:bg-slate-700">
									N:1
								</span>
								<span className="font-medium text-pink-600 dark:text-pink-400">
									Organization
								</span>
								<span className="text-slate-500">
									(many evidence for one organization)
								</span>
							</li>
							<li className="flex items-center gap-2">
								<span className="font-medium text-green-600 dark:text-green-400">
									EvidenceVersion
								</span>
								<span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono dark:bg-slate-700">
									N:1
								</span>
								<span className="font-medium text-cyan-600 dark:text-cyan-400">
									User
								</span>
								<span className="text-slate-500">
									(many versions by one user)
								</span>
							</li>
						</ul>

						<img src="relation.png" alt="Relationships" />
					</div>

					{/* Basic Rules */}
					<div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-900 dark:bg-amber-950/30">
						<h3 className="mb-4 text-lg font-semibold text-amber-900 dark:text-amber-100">
							Basic Rules
						</h3>
						<div className="space-y-4">
							<RuleItem
								number={1}
								title="Document Type Matching"
								items={[
									'Buyer requests specific docType',
									'Factory can only fulfill with matching docType evidence',
								]}
							/>
							<RuleItem
								number={2}
								title="Status Validation"
								items={['Only "active" evidence can be added to packs']}
							/>
							<RuleItem
								number={3}
								title="Expiry Date Check"
								items={['Evidence must not be expired']}
							/>
							<RuleItem
								number={4}
								title="Version Selection"
								items={['Latest version is used by default']}
							/>
						</div>
					</div>
				</Section>

				{/* Export Pack */}
				<Section id="export-pack" title="Export Pack">
					<div className="space-y-6">
						<ProcessStep
							step={1}
							title="Pack Creation"
							items={[
								'User selects evidence items',
								'Creates pack with status "draft"',
								'Pack stored in database',
							]}
						/>
						<ProcessStep
							step={2}
							title="Export Job Queue"
							items={[
								'User triggers export → pack status → "exporting"',
								'Job added to queue by Redis',
								'Background worker processes job',
							]}
						/>
						<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
							<div className="mb-3 flex items-center gap-3">
								<span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 dark:bg-blue-900 dark:text-blue-400">
									3
								</span>
								<h4 className="text-lg font-semibold text-slate-900 dark:text-white">
									Export Process
								</h4>
							</div>
							<div className="rounded-lg bg-slate-900 p-4 font-mono text-sm text-green-400">
								<pre className="whitespace-pre-wrap">
									{`For each evidence in pack:
  - Fetch the version
  - Download file from S3/blob storage
  - Add to export

Generate export package:
  - Create ZIP archive
  - Generate URL also add expires time`}
								</pre>
							</div>
						</div>
						<ProcessStep
							step={4}
							title="Completion"
							items={[
								'Update pack status → "completed"',
								'Store export URL',
								'Send notification to user',
								'User can download',
							]}
						/>
					</div>
				</Section>

				{/* Testing Plan */}
				<Section id="testing" title="Testing Plan">
					<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
						<h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
							Unit Tests
						</h3>
						<div className="space-y-3">
							<div className="flex items-start gap-3">
								<span className="rounded bg-violet-100 px-2 py-1 text-xs font-medium text-violet-700 dark:bg-violet-900 dark:text-violet-300">
									Components
								</span>
								<span className="text-slate-600 dark:text-slate-400">
									StatusChip, Modal, DataTable
								</span>
							</div>
							<div className="flex items-start gap-3">
								<span className="rounded bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
									Utils
								</span>
								<span className="text-slate-600 dark:text-slate-400">
									Date formatting, file size formatting
								</span>
							</div>
							<div className="flex items-start gap-3">
								<span className="rounded bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700 dark:bg-orange-900 dark:text-orange-300">
									Filters
								</span>
								<span className="text-slate-600 dark:text-slate-400">
									Evidence filtering logic
								</span>
							</div>
						</div>
					</div>
				</Section>

				{/* Delivery Plan */}
				<Section id="delivery" title="8-Week Delivery Plan">
					<div className="space-y-6">
						<MilestoneCard
							number={1}
							title="Foundation"
							weeks="Week 1-2"
							goal="Setup and UI"
							deliverables={[
								'Project setup (Next.js, TypeScript, Tailwind)',
								'Component library (StatusChip, Modal, Table)',
								'Evidence Vault list screen (Screen A)',
								'Mock data and types',
								'URL query parameter',
							]}
						/>
						<MilestoneCard
							number={2}
							title="Evidence Management"
							weeks="Week 3-4"
							goal="Complete evidence detail and versioning"
							deliverables={[
								'Evidence detail screen (Screen B)',
								'Version list, Status, Expiry manage',
								'File upload and Version manage',
							]}
						/>
						<MilestoneCard
							number={3}
							title="Buyer Requests"
							weeks="Week 5-6"
							goal="Request fulfillment workflow"
							deliverables={[
								'Buyer request list (Screen C)',
								'Fulfill modal',
								'Request status updates',
								'New evidence create',
							]}
						/>
						<MilestoneCard
							number={4}
							title="Pack Export"
							weeks="Week 7-8"
							goal="Pack creation and export functionality"
							deliverables={[
								'Pack creation, list, job queue',
								'Export download and notification',
							]}
						/>
					</div>
				</Section>

				{/* Footer */}
				<footer className="mt-16 border-t border-slate-200 pt-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
					<p>SentryLink Comply Phase A - Technical Design Document</p>
				</footer>
			</div>
		</div>
	);
}

// Reusable Components

function Section({
	id,
	title,
	children,
}: {
	id: string;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<section id={id} className="mb-12 scroll-mt-8">
			<h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">
				{title}
			</h2>
			<div className="space-y-4">{children}</div>
		</section>
	);
}

function TechCard({ title, items }: { title: string; items: string[] }) {
	return (
		<div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
			<h3 className="mb-3 font-semibold text-slate-900 dark:text-white">
				{title}
			</h3>
			<ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
				{items.map((item, index) => (
					<li key={index} className="flex items-start gap-2">
						<span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" />
						{item}
					</li>
				))}
			</ul>
		</div>
	);
}

function DataModelCard({
	title,
	fields,
}: {
	title: string;
	fields: { name: string; type: string }[];
}) {
	return (
		<div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
			<h3 className="mb-4 font-semibold text-slate-900 dark:text-white">
				{title}
			</h3>
			<div className="overflow-x-auto">
				<table className="w-full text-sm">
					<thead>
						<tr className="border-b border-slate-200 dark:border-slate-700">
							<th className="pb-2 text-left font-medium text-slate-500 dark:text-slate-400">
								Field
							</th>
							<th className="pb-2 text-left font-medium text-slate-500 dark:text-slate-400">
								Type
							</th>
						</tr>
					</thead>
					<tbody>
						{fields.map((field, index) => (
							<tr
								key={index}
								className="border-b border-slate-100 last:border-0 dark:border-slate-700/50"
							>
								<td className="py-2 font-mono text-blue-600 dark:text-blue-400">
									{field.name}
								</td>
								<td className="py-2 font-mono text-xs text-slate-600 dark:text-slate-400">
									{field.type}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

function RuleItem({
	number,
	title,
	items,
}: {
	number: number;
	title: string;
	items: string[];
}) {
	return (
		<div>
			<div className="mb-1 flex items-center gap-2">
				<span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-200 text-xs font-bold text-amber-800 dark:bg-amber-800 dark:text-amber-200">
					{number}
				</span>
				<span className="font-medium text-amber-900 dark:text-amber-100">
					{title}
				</span>
			</div>
			<ul className="ml-7 space-y-0.5 text-sm text-amber-800 dark:text-amber-200/80">
				{items.map((item, index) => (
					<li key={index}>• {item}</li>
				))}
			</ul>
		</div>
	);
}

function ProcessStep({
	step,
	title,
	items,
}: {
	step: number;
	title: string;
	items: string[];
}) {
	return (
		<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
			<div className="mb-3 flex items-center gap-3">
				<span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 dark:bg-blue-900 dark:text-blue-400">
					{step}
				</span>
				<h4 className="text-lg font-semibold text-slate-900 dark:text-white">
					{title}
				</h4>
			</div>
			<ul className="ml-11 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
				{items.map((item, index) => (
					<li key={index} className="flex items-start gap-2">
						<span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" />
						{item}
					</li>
				))}
			</ul>
		</div>
	);
}

function MilestoneCard({
	number,
	title,
	weeks,
	goal,
	deliverables,
}: {
	number: number;
	title: string;
	weeks: string;
	goal: string;
	deliverables: string[];
}) {
	const colors = [
		'from-blue-500 to-cyan-500',
		'from-violet-500 to-purple-500',
		'from-orange-500 to-amber-500',
		'from-emerald-500 to-green-500',
	];

	return (
		<div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
			<div
				className={`bg-gradient-to-r ${
					colors[(number - 1) % colors.length]
				} px-6 py-4`}
			>
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-3">
						<span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-lg font-bold text-white">
							{number}
						</span>
						<h4 className="text-xl font-bold text-white">{title}</h4>
					</div>
					<span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white">
						{weeks}
					</span>
				</div>
			</div>
			<div className="p-6">
				<div className="mb-4">
					<span className="text-sm font-medium text-slate-500 dark:text-slate-400">
						Goal:
					</span>
					<p className="font-medium text-slate-900 dark:text-white">{goal}</p>
				</div>
				<div>
					<span className="text-sm font-medium text-slate-500 dark:text-slate-400">
						Deliverables:
					</span>
					<ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
						{deliverables.map((item, index) => (
							<li key={index} className="flex items-start gap-2">
								<svg
									className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M5 13l4 4L19 7"
									/>
								</svg>
								{item}
							</li>
						))}
					</ul>
				</div>
			</div>
		</div>
	);
}
