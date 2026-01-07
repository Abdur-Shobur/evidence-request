export default function ApiDocPage() {
	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
			<div className="container mx-auto max-w-4xl px-6 py-12">
				{/* Header */}
				<header className="mb-12 text-center">
					<h1 className="mb-4 text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
						Evidence Request Workflow
					</h1>
					<p className="text-lg text-slate-600 dark:text-slate-400">
						API Design Document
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
								href="#overview"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								1. Overview
							</a>
						</li>
						<li>
							<a
								href="#workflow"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								2. Workflow Steps
							</a>
						</li>
						<li>
							<a
								href="#data-model"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								3. Data Model Changes
							</a>
						</li>
						<li>
							<a
								href="#access-control"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								4. Access Control Implementation
							</a>
						</li>
						<li>
							<a
								href="#api-endpoints"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								5. API Endpoints
							</a>
						</li>
						<li>
							<a
								href="#tech-stack"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								6. Technology Stack
							</a>
						</li>
						<li>
							<a
								href="#risks"
								className="hover:text-blue-600 dark:hover:text-blue-400"
							>
								7. Risks & Mitigation
							</a>
						</li>
					</ul>
				</nav>

				{/* Overview */}
				<Section id="overview" title="Overview">
					<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
						<p className="mb-4 text-slate-600 dark:text-slate-400">
							This implementation delivers a{' '}
							<span className="font-semibold text-blue-600 dark:text-blue-400">
								Request Workflow Slice
							</span>{' '}
							for a compliance evidence management system.
						</p>
						<ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
							<li className="flex items-start gap-2">
								<span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-green-500" />
								Enables buyers to request documents from factories
							</li>
							<li className="flex items-start gap-2">
								<span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" />
								Factories to fulfill those requests
							</li>
							<li className="flex items-start gap-2">
								<span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-purple-500" />
								Implements strict access control on evidence versions
							</li>
						</ul>
					</div>
				</Section>

				{/* Workflow Steps */}
				<Section id="workflow" title="Workflow Steps">
					<div className="space-y-4">
						<WorkflowStep
							step={1}
							title="Buyer Creates Request"
							method="POST"
							endpoint="/requests"
							payload="{ buyerId, factoryId, docType, dueDate }"
							result='Creates BuyerRequest with status: "pending"'
						/>
						<WorkflowStep
							step={2}
							title="Factory Fulfills Request"
							method="POST"
							endpoint="/requests/:id/fulfill"
							payload="{ factoryId, evidenceId, versionId? }"
							result='Updates BuyerRequest status to "fulfilled" → Creates BuyerEvidenceAccess record (grants explicit access)'
						/>
						<WorkflowStep
							step={3}
							title="Buyer Checks Status"
							method="GET"
							endpoint="/requests/:id?buyerId=xxx"
							result="Returns request details including evidence info if fulfilled"
						/>
					</div>
				</Section>

				{/* Data Model Changes */}
				<Section id="data-model" title="Data Model Changes">
					{/* BuyerEvidenceAccess */}
					<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
						<div className="mb-4 flex items-center gap-2">
							<span className="rounded bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
								NEW
							</span>
							<h3 className="text-lg font-semibold text-slate-900 dark:text-white">
								BuyerEvidenceAccess
							</h3>
						</div>
						<div className="rounded-lg bg-slate-900 p-4 font-mono text-sm">
							<pre className="overflow-x-auto text-green-400">
								{`model BuyerEvidenceAccess {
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
}`}
							</pre>
						</div>
					</div>

					{/* Modified BuyerRequest */}
					<div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
						<div className="mb-4 flex items-center gap-2">
							<span className="rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900 dark:text-amber-300">
								MODIFIED
							</span>
							<h3 className="text-lg font-semibold text-slate-900 dark:text-white">
								BuyerRequest
							</h3>
						</div>
						<p className="text-sm text-slate-600 dark:text-slate-400">
							Added{' '}
							<code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-blue-600 dark:bg-slate-700 dark:text-blue-400">
								fulfilledVersionId
							</code>{' '}
							field to track which specific version was shared.
						</p>
					</div>
				</Section>

				{/* Access Control Implementation */}
				<Section id="access-control" title="Access Control Implementation">
					<div className="rounded-xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/30">
						<h3 className="mb-3 text-lg font-semibold text-blue-900 dark:text-blue-100">
							Part C Rule
						</h3>
						<p className="text-sm italic text-blue-800 dark:text-blue-200">
							&quot;Buyer can only access evidence versions that were explicitly
							shared via fulfill or included in a pack.&quot;
						</p>
					</div>

					<div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
						<h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
							How It Works
						</h3>
						<div className="space-y-6">
							<AccessStep
								number={1}
								title="On Fulfill"
								description="When a factory fulfills a request, a BuyerEvidenceAccess record is created linking the buyer to the specific evidence version."
							/>
							<AccessStep
								number={2}
								title="On Evidence Access"
								description="When a buyer requests an evidence version:"
							>
								<ul className="mt-2 space-y-2 text-sm">
									<li className="flex items-center gap-2">
										<span className="text-slate-500">→</span>
										<span className="text-slate-600 dark:text-slate-400">
											System checks{' '}
											<code className="rounded bg-slate-100 px-1 font-mono text-xs dark:bg-slate-700">
												BuyerEvidenceAccess
											</code>{' '}
											for a record matching (buyerId, evidenceVersionId)
										</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="text-green-500">✓</span>
										<span className="text-slate-600 dark:text-slate-400">
											If found → Return version details
										</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="text-red-500">✗</span>
										<span className="text-slate-600 dark:text-slate-400">
											If not found → Return{' '}
											<code className="rounded bg-red-100 px-1 font-mono text-xs text-red-600 dark:bg-red-900/50 dark:text-red-400">
												403 &quot;Access denied&quot;
											</code>
										</span>
									</li>
								</ul>
							</AccessStep>
							<AccessStep
								number={3}
								title="Audit Trail"
								description="The grantedVia and sourceRequestId/sourcePackId fields provide full audit capability."
							/>
						</div>
					</div>
				</Section>

				{/* API Endpoints */}
				<Section id="api-endpoints" title="API Endpoints">
					<div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
						<table className="w-full text-sm">
							<thead>
								<tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
									<th className="px-4 py-3 text-left font-semibold text-slate-900 dark:text-white">
										Method
									</th>
									<th className="px-4 py-3 text-left font-semibold text-slate-900 dark:text-white">
										Endpoint
									</th>
								</tr>
							</thead>
							<tbody>
								<EndpointRow method="POST" endpoint="/requests" />
								<EndpointRow method="GET" endpoint="/requests/:id" />
								<EndpointRow method="GET" endpoint="/requests" />
								<EndpointRow method="POST" endpoint="/requests/:id/fulfill" />
								<EndpointRow
									method="GET"
									endpoint="/evidence/versions/:buyerId"
								/>
								<EndpointRow
									method="GET"
									endpoint="/evidence/versions/:buyerId/:versionId"
								/>
								<EndpointRow
									method="POST"
									endpoint="/evidence/versions/:versionId/grant-pack-access"
								/>
							</tbody>
						</table>
					</div>
				</Section>

				{/* Technology Stack */}
				<Section id="tech-stack" title="Technology Stack">
					<div className="grid gap-4 sm:grid-cols-2">
						<TechCard
							icon="⚡"
							title="Runtime"
							value="Node.js with TypeScript"
						/>
						<TechCard icon="🚀" title="Framework" value="Express.js" />
						<TechCard icon="🗄️" title="ORM" value="Prisma" />
						<TechCard icon="🐘" title="Database" value="PostgreSQL" />
					</div>
				</Section>

				{/* Risks & Mitigation */}
				<Section id="risks" title="Top 3 Risks & Mitigation">
					<div className="space-y-4">
						<RiskCard
							number={1}
							risk="Buyers could potentially access unshared versions"
							mitigation="Need a centralized middleware for access checks"
							severity="high"
						/>
						<RiskCard
							number={2}
							risk="Stale Access after evidence expiration"
							mitigation="Need to check expiresAt DateTime carefully"
							severity="medium"
						/>
						<RiskCard
							number={3}
							risk="Version Update Evidence if Problem"
							mitigation="When updating version for Buyer, need proper validation checks"
							severity="medium"
						/>
					</div>
				</Section>

				{/* Footer */}
				<footer className="mt-16 border-t border-slate-200 pt-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
					<p>Evidence Request Workflow - API Design Document</p>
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
			<div>{children}</div>
		</section>
	);
}

function WorkflowStep({
	step,
	title,
	method,
	endpoint,
	payload,
	result,
}: {
	step: number;
	title: string;
	method: string;
	endpoint: string;
	payload?: string;
	result: string;
}) {
	const methodColors: Record<string, string> = {
		GET: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
		POST: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
		PUT: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
		DELETE: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
	};

	return (
		<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
			<div className="mb-4 flex items-center gap-3">
				<span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-sm font-bold text-white">
					{step}
				</span>
				<h3 className="text-lg font-semibold text-slate-900 dark:text-white">
					{title}
				</h3>
			</div>
			<div className="rounded-lg bg-slate-900 p-4">
				<div className="mb-2 flex items-center gap-2">
					<span
						className={`rounded px-2 py-0.5 text-xs font-bold ${methodColors[method]}`}
					>
						{method}
					</span>
					<code className="font-mono text-sm text-cyan-400">{endpoint}</code>
				</div>
				{payload && (
					<code className="block font-mono text-xs text-slate-400">
						{payload}
					</code>
				)}
				<div className="mt-3 border-t border-slate-700 pt-3">
					<span className="text-xs text-slate-500">→ </span>
					<span className="text-sm text-green-400">{result}</span>
				</div>
			</div>
		</div>
	);
}

function AccessStep({
	number,
	title,
	description,
	children,
}: {
	number: number;
	title: string;
	description: string;
	children?: React.ReactNode;
}) {
	return (
		<div className="flex gap-4">
			<div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 dark:bg-blue-900 dark:text-blue-400">
				{number}
			</div>
			<div>
				<h4 className="font-semibold text-slate-900 dark:text-white">
					{title}
				</h4>
				<p className="text-sm text-slate-600 dark:text-slate-400">
					{description}
				</p>
				{children}
			</div>
		</div>
	);
}

function EndpointRow({
	method,
	endpoint,
}: {
	method: string;
	endpoint: string;
}) {
	const methodColors: Record<string, string> = {
		GET: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
		POST: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
		PUT: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
		DELETE: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
	};

	return (
		<tr className="border-b border-slate-100 last:border-0 dark:border-slate-700/50">
			<td className="px-4 py-3">
				<span
					className={`rounded px-2 py-1 text-xs font-bold ${methodColors[method]}`}
				>
					{method}
				</span>
			</td>
			<td className="px-4 py-3 font-mono text-sm text-slate-600 dark:text-slate-400">
				{endpoint}
			</td>
		</tr>
	);
}

function TechCard({
	icon,
	title,
	value,
}: {
	icon: string;
	title: string;
	value: string;
}) {
	return (
		<div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
			<span className="text-2xl">{icon}</span>
			<div>
				<p className="text-xs font-medium text-slate-500 dark:text-slate-400">
					{title}
				</p>
				<p className="font-semibold text-slate-900 dark:text-white">{value}</p>
			</div>
		</div>
	);
}

function RiskCard({
	number,
	risk,
	mitigation,
	severity,
}: {
	number: number;
	risk: string;
	mitigation: string;
	severity: 'high' | 'medium' | 'low';
}) {
	const severityColors = {
		high: 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30',
		medium:
			'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30',
		low: 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30',
	};

	const severityBadge = {
		high: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
		medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
		low: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
	};

	return (
		<div className={`rounded-xl border p-6 ${severityColors[severity]}`}>
			<div className="mb-3 flex items-center justify-between">
				<div className="flex items-center gap-3">
					<span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-700 shadow-sm dark:bg-slate-800 dark:text-slate-300">
						{number}
					</span>
					<span
						className={`rounded px-2 py-0.5 text-xs font-medium uppercase ${severityBadge[severity]}`}
					>
						{severity}
					</span>
				</div>
			</div>
			<div className="space-y-2">
				<div>
					<span className="text-xs font-medium text-slate-500 dark:text-slate-400">
						Risk:
					</span>
					<p className="text-sm font-medium text-slate-900 dark:text-white">
						{risk}
					</p>
				</div>
				<div>
					<span className="text-xs font-medium text-slate-500 dark:text-slate-400">
						Mitigation:
					</span>
					<p className="text-sm text-slate-600 dark:text-slate-400">
						{mitigation}
					</p>
				</div>
			</div>
		</div>
	);
}
