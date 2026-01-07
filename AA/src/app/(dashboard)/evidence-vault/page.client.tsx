'use client';

import DataTable from '@/components/evidence-vault/data-table';
import { Modal } from '@/components/evidence-vault/modal';
import Toolbar from '@/components/evidence-vault/toolbar';
import { Button } from '@/components/ui/button';
import { fetchEvidenceVault } from '@/lib/evidence-vault-dummy';
import { paramsConfig } from '@/lib/url';
import { useQuery } from '@tanstack/react-query';
import { PackagePlus } from 'lucide-react';
import { parseAsString, useQueryStates } from 'nuqs';
import { useState } from 'react';

// PARAMS CONFIG FOR EVIDENCE VAULT
const docTypeParam = parseAsString.withDefault('');
const expiryParam = parseAsString.withDefault('all');
const searchParam = parseAsString.withDefault('');

const evidenceVaultParams = {
	...paramsConfig,
	docType: docTypeParam,
	expiry: expiryParam,
	search: searchParam,
};

export default function EvidenceVaultPage() {
	// QUERY STATES
	const [params, setParams] = useQueryStates(evidenceVaultParams, {
		shallow: false,
	});
	const { page, limit, docType, status, expiry, search } = params;

	// STATE FOR IDS
	const [selectedIds, setSelectedIds] = useState<string[]>([]);

	// STATE FOR PACK MODAL
	const [showAddToPackModal, setShowAddToPackModal] = useState(false);

	// QUERY FOR VAULT DATA
	const query = useQuery({
		queryKey: ['evidence-vault', page, limit, docType, status, expiry, search],
		queryFn: () =>
			fetchEvidenceVault({
				page,
				limit,
				docType: docType || undefined,
				status: status || undefined,
				expiry: expiry || undefined,
				search: search || undefined,
			}),
		staleTime: 30_000,
	});

	// DATA EXTRACTED FROM QUERY
	const { data, isLoading, error } = query;

	// DATA FROM QUERY OTHERWISE EMPTY ARRAY
	const evidence = data?.data || [];

	// TOTAL ITEMS FROM QUERY
	const total = data?.meta?.pagination?.total || 0;

	return (
		<div className="space-y-6">
			{/* TOOLBAR WITH FILTERS */}
			<Toolbar params={params} setParams={setParams} />

			{/* BULK ACTIONS */}
			{selectedIds.length > 0 && (
				<div className="flex items-center gap-4 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
					<span className="text-sm font-medium text-blue-900 dark:text-blue-100">
						{selectedIds.length} item{selectedIds.length !== 1 ? 's' : ''}{' '}
						selected
					</span>
					<Button
						variant="default"
						onClick={() => setShowAddToPackModal(true)}
						className="gap-2"
					>
						<PackagePlus className="h-4 w-4" />
						Add to Pack
					</Button>
				</div>
			)}

			{/* DATA TABLE */}
			<DataTable
				loading={isLoading}
				error={error?.message || ''}
				data={evidence}
				page={page}
				limit={limit}
				total={total}
				params={params}
				setParams={setParams}
				selectedIds={selectedIds}
				onSelectionChange={setSelectedIds}
			/>

			{/* ADD TO PACK MODAL */}
			<Modal
				open={showAddToPackModal}
				onOpenChange={setShowAddToPackModal}
				title="Add to Pack"
				// DESCRIPTION TEXT
				description={`Add ${selectedIds.length} selected item${
					selectedIds.length !== 1 ? 's' : ''
				} to pack?`}
				footer={
					<>
						<Button
							variant="outline"
							onClick={() => setShowAddToPackModal(false)}
						>
							Cancel
						</Button>
						<Button
							onClick={() => {
								// ACTION - JUST CLOSE MODAL
								setShowAddToPackModal(false);
								setSelectedIds([]);
							}}
						>
							Add to Pack
						</Button>
					</>
				}
			>
				<p className="text-sm text-gray-600 dark:text-gray-400">
					This will add the selected evidence items to a pack for export.
				</p>
			</Modal>
		</div>
	);
}
