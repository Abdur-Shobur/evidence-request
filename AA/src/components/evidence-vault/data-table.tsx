'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Pagination } from '@/components/ui/pagination';
import type { Evidence } from '@/types/evidence-vault';
import {
	flexRender,
	getCoreRowModel,
	getSortedRowModel,
	RowSelectionState,
	SortingState,
	useReactTable,
} from '@tanstack/react-table';
import { ChevronDown, ChevronUp, MoreHorizontal } from 'lucide-react';
import * as React from 'react';
import { columns } from './columns';

export default function DataTable(props: {
	loading: boolean;
	error: string;
	data: Evidence[];
	page: number;
	limit: number;
	total: number;
	params: Record<string, any>;
	setParams: (updater: any) => void;
	selectedIds: string[];
	onSelectionChange: (ids: string[]) => void;
}) {
	// PROPS
	const {
		loading,
		error,
		data,
		page,
		limit,
		total,
		params,
		setParams,
		selectedIds,
		onSelectionChange,
	} = props;

	// SORTING
	const [sorting, setSorting] = React.useState<SortingState>([]);

	// ROW SELECTION
	const rowSelection = React.useMemo(() => {
		// SELECTION
		const selection: RowSelectionState = {};

		// SELECTED IDS
		selectedIds.forEach((id) => {
			selection[id] = true;
		});

		return selection;
	}, [selectedIds]);

	// ON ROW SELECTION CHANGE
	const handleRowSelectionChange = React.useCallback(
		(updater: any) => {
			// NEW SELECTION
			const newSelection =
				typeof updater === 'function' ? updater(rowSelection) : updater;

			// IDS
			const ids = Object.keys(newSelection).filter((key) => newSelection[key]);

			// ON SELECTION CHANGE
			onSelectionChange(ids);
		},

		[onSelectionChange, rowSelection]
	);

	// ON SORTING CHANGE
	React.useEffect(() => {
		// IF NO SORTING, RETURN
		if (!sorting.length) return;

		// SORTING FIRST ELEMENT
		const s = sorting[0];

		// DIRECTION
		const dir = s.desc ? '-' : '';

		// SET PARAMS
		setParams((p: any) => ({ ...p, page: 1, sort: `${dir}${String(s.id)}` }));
	}, [sorting, setParams]);

	// TABLE
	const table = useReactTable({
		data,
		columns,
		state: { sorting, rowSelection },
		onSortingChange: setSorting,
		onRowSelectionChange: handleRowSelectionChange,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		enableRowSelection: true,
		getRowId: (row) => row.id,
	});

	// CURRENT PAGE
	const currentPage = page;

	// TOTAL ITEMS
	const totalItems = total;

	return (
		<div className="space-y-4">
			{/* ERROR */}
			{error && (
				<div
					role="alert"
					className="text-sm text-red-600 bg-red-50 p-3 rounded-lg"
				>
					Error: {error}
				</div>
			)}

			<div className="bg-card rounded-lg border border-gray-200 dark:border-gray-700 overflow-x-auto">
				<table className="w-full text-sm">
					<thead className="bg-card border-b border-gray-200 dark:border-gray-700">
						{table.getHeaderGroups().map((hg) => (
							<tr key={hg.id}>
								{/* CHECKBOX COLUMN */}
								<th className="px-2 md:px-6 py-2 md:py-4 w-12">
									<Checkbox
										checked={table.getIsAllRowsSelected()}
										onCheckedChange={(checked) => {
											table.toggleAllRowsSelected(!!checked);
										}}
										aria-label="Select all"
									/>
								</th>
								{/* HEADERS */}
								{hg.headers.map((h) => (
									<th
										key={h.id}
										className="px-2 md:px-6 whitespace-nowrap py-2 md:py-4 text-left font-medium text-gray-700 dark:text-gray-300 cursor-pointer select-none hover:bg-gray-100 dark:hover:bg-stone-800 transition-colors"
										// ON SORTING CHANGE
										onClick={h.column.getToggleSortingHandler()}
										// ARIA SORTING
										aria-sort={
											h.column.getIsSorted()
												? h.column.getIsSorted() === 'desc'
													? 'descending'
													: 'ascending'
												: 'none'
										}
									>
										<div className="flex items-center gap-2">
											{/* IS PLACEHOLDER */}
											{h.isPlaceholder
												? null
												: (h.column.columnDef.header as any)}

											{/* CAN SORT */}
											{h.column.getCanSort() && (
												<div className="flex flex-col">
													{/* IS SORTED ASC */}
													{h.column.getIsSorted() === 'asc' ? (
														<ChevronUp className="h-3 w-3" />
													) : h.column.getIsSorted() === 'desc' ? (
														<ChevronDown className="h-3 w-3" />
													) : (
														<div className="flex flex-col">
															{/* ASC AND DESC ICONS */}
															<ChevronUp className="h-3 w-3 text-gray-300" />
															<ChevronDown className="h-3 w-3 text-gray-300" />
														</div>
													)}
												</div>
											)}
										</div>
									</th>
								))}
							</tr>
						))}
					</thead>
					<tbody className="divide-y divide-gray-200 dark:divide-gray-700">
						{/* LOADING */}
						{loading ? (
							Array.from({ length: 10 }).map((_, i) => (
								<tr
									key={i}
									className="hover:bg-gray-50 dark:hover:bg-stone-800"
								>
									<td
										className="px-6 py-4"
										colSpan={table.getAllColumns().length + 1}
									>
										<div className="h-6 w-full animate-pulse bg-gray-200 dark:bg-gray-700 rounded" />
									</td>
								</tr>
							))
						) : data.length === 0 ? (
							<tr>
								{/* NO DATA */}
								<td
									className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
									colSpan={table.getAllColumns().length + 1}
								>
									<div className="flex flex-col items-center gap-2">
										<div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
											<MoreHorizontal className="h-6 w-6 text-gray-400 dark:text-gray-300" />
										</div>
										<p className="text-sm font-medium">No evidence found</p>
										<p className="text-xs text-gray-400 dark:text-gray-300">
											Try adjusting your filters
										</p>
									</div>
								</td>
							</tr>
						) : (
							table.getRowModel().rows.map((r) => (
								<tr
									key={r.id}
									className="hover:bg-gray-50 dark:hover:bg-stone-800 transition-colors"
								>
									{/* CHECKBOX CELL */}
									<td className="px-2 md:px-6 py-2 md:py-4">
										<Checkbox
											checked={r.getIsSelected()}
											onCheckedChange={(checked) => {
												r.toggleSelected(!!checked);
											}}
											aria-label="Select row"
										/>
									</td>
									{/* ITEMS IN ROW */}
									{r.getVisibleCells().map((c) => (
										<td
											key={c.id}
											className="px-2 md:px-6 py-2 md:py-4 whitespace-nowrap text-gray-700 dark:text-gray-300"
										>
											{/* CELL CONTENT */}
											{flexRender(c.column.columnDef.cell, c.getContext())}
										</td>
									))}
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			{/* PAGINATION */}
			<Pagination
				currentPage={currentPage} // CURRENT PAGE
				totalItems={totalItems} // TOTAL ITEMS
				pageSize={limit} // PAGE SIZE
				pageSizeOptions={[10, 20, 50]} // PAGE SIZE OPTIONS
				onPageChange={(page) => setParams((p: any) => ({ ...p, page }))} // ON PAGE CHANGE
				onPageSizeChange={(pageSize) =>
					setParams((p: any) => ({ ...p, page: 1, limit: pageSize }))
				} // ON PAGE SIZE CHANGE
				disabled={loading} // DISABLED IF LOADING
			/>
		</div>
	);
}
