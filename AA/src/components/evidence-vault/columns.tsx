'use client';

import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import type { Evidence } from '@/types/evidence-vault';
import { ColumnDef } from '@tanstack/react-table';
import { Eye } from 'lucide-react';
import Link from 'next/link';
import { StatusChip } from './status-chip';

// COLUMNS
export const columns: ColumnDef<Evidence>[] = [
	// DOC NAME
	{
		accessorKey: 'docName',
		header: 'Doc Name',
		cell: ({ getValue }) => (
			<span className="font-medium text-gray-900 dark:text-gray-100">
				{String(getValue())}
			</span>
		),
	},

	// DOC TYPE
	{
		accessorKey: 'docType',
		header: 'Doc Type',
		cell: ({ getValue }) => (
			<span className="text-gray-600 dark:text-gray-400 capitalize">
				{String(getValue())}
			</span>
		),
	},

	// STATUS
	{
		accessorKey: 'status',
		header: 'Status',
		cell: ({ getValue }) => {
			const status = String(getValue()) as any;
			return <StatusChip status={status} type="evidence" />;
		},
	},

	// EXPIRY
	{
		accessorKey: 'expiry',
		header: 'Expiry',
		cell: ({ getValue }) => {
			const expiry = getValue() as string | null;
			if (!expiry) return <span className="text-gray-400">No expiry</span>;
			return (
				<span className="text-gray-600 dark:text-gray-400">
					{formatDate(expiry)}
				</span>
			);
		},
	},

	// VERSIONS
	{
		accessorKey: 'versions',
		header: 'Versions',
		cell: ({ getValue }) => {
			const versions = getValue() as Evidence['versions'];
			return (
				<span className="text-gray-600 dark:text-gray-400">
					v{versions.length}
				</span>
			);
		},
	},

	// LAST UPDATED
	{
		accessorKey: 'lastUpdated',
		header: 'Last Updated',
		cell: ({ getValue }) => {
			const date = String(getValue());
			return (
				<span className="text-gray-600 dark:text-gray-400">
					{formatDate(date)}
				</span>
			);
		},
	},

	// ACTIONS
	{
		id: 'actions',
		header: 'Actions',
		cell: ({ row }) => {
			const evidence = row.original;
			return (
				<Link href={`/evidence-vault/${evidence.id}`}>
					<Button
						variant="ghost"
						size="sm"
						className="h-8 w-8 p-0 cursor-pointer"
					>
						<Eye className="h-4 w-4" />
						<span className="sr-only">View details</span>
					</Button>
				</Link>
			);
		},
	},
];
