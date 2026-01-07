'use client';

import { Input } from '@/components/ui/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Search } from 'lucide-react';
import * as React from 'react';
import { useDebouncedCallback } from 'use-debounce';

export default function Toolbar({
	params,
	setParams,
}: {
	params: Record<string, any>;
	setParams: (updater: any) => void;
}) {
	// DEBOUNCED SEARCH 400MS
	const debounced = useDebouncedCallback((v: string) => {
		setParams((p: any) => ({ ...p, page: 1, search: v }));
	}, 400);

	// ON DOC TYPE CHANGE
	const onDocType = React.useCallback(
		(v: string) => {
			setParams((p: any) => ({ ...p, page: 1, docType: v === 'all' ? '' : v }));
		},
		[setParams]
	);

	// ON STATUS CHANGE
	const onStatus = React.useCallback(
		(v: string) => {
			setParams((p: any) => ({ ...p, page: 1, status: v === 'all' ? '' : v }));
		},
		[setParams]
	);

	// ON EXPIRY CHANGE
	const onExpiry = React.useCallback(
		(v: string) => {
			setParams((p: any) => ({ ...p, page: 1, expiry: v }));
		},
		[setParams]
	);

	return (
		<div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
			{/* SEARCH BAR */}
			<div className="relative flex-1 max-w-md">
				<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
				<Input
					defaultValue={params.search ?? ''}
					placeholder="Search documents..."
					// ON DEBOUNCED SEARCH
					onChange={(e) => debounced(e.target.value)}
					aria-label="Search evidence"
					className="pl-10 bg-white border-gray-200 focus:border-gray-300 focus:ring-gray-300"
				/>
			</div>

			{/* FILTER BUTTONS */}
			<div className="flex items-center gap-2 flex-wrap">
				{/* DOC TYPE SELECT */}
				<Select value={params.docType || 'all'} onValueChange={onDocType}>
					<SelectTrigger className="w-[180px] bg-white border-gray-200">
						<SelectValue placeholder="Doc Type" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Doc Types</SelectItem>
						<SelectItem value="certificate">Certificate</SelectItem>
						<SelectItem value="license">License</SelectItem>
						<SelectItem value="permit">Permit</SelectItem>
						<SelectItem value="inspection">Inspection</SelectItem>
						<SelectItem value="audit">Audit</SelectItem>
					</SelectContent>
				</Select>

				{/* STATUS SELECT */}
				<Select value={params.status || 'all'} onValueChange={onStatus}>
					<SelectTrigger className="w-[180px] bg-white border-gray-200">
						<SelectValue placeholder="Status" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Status</SelectItem>
						<SelectItem value="active">Active</SelectItem>
						<SelectItem value="expired">Expired</SelectItem>
						<SelectItem value="expiring_soon">Expiring Soon</SelectItem>
						<SelectItem value="pending">Pending</SelectItem>
					</SelectContent>
				</Select>

				{/* EXPIRY SELECT */}
				<Select value={params.expiry || 'all'} onValueChange={onExpiry}>
					<SelectTrigger className="w-[180px] bg-white border-gray-200">
						<SelectValue placeholder="Expiry" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All</SelectItem>
						<SelectItem value="expired">Expired</SelectItem>
						<SelectItem value="expiring_soon">Expiring Soon</SelectItem>
					</SelectContent>
				</Select>
			</div>
		</div>
	);
}
