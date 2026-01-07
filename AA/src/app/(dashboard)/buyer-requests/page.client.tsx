'use client';

import { Modal } from '@/components/evidence-vault/modal';
import { StatusChip } from '@/components/evidence-vault/status-chip';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	fetchEvidenceVault,
	mockBuyerRequests,
} from '@/lib/evidence-vault-dummy';
import { formatDate } from '@/lib/format';
import type { BuyerRequest } from '@/types/evidence-vault';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function BuyerRequestsPage() {
	// REQUESTS
	const [requests, setRequests] = useState<BuyerRequest[]>(mockBuyerRequests);

	// FULFILL MODAL
	const [showFulfillModal, setShowFulfillModal] = useState(false);

	// SELECTED REQUEST
	const [selectedRequest, setSelectedRequest] = useState<BuyerRequest | null>(
		null
	);

	// FULFILL METHOD
	const [fulfillMethod, setFulfillMethod] = useState<'existing' | 'new'>(
		'existing'
	);

	// SELECTED EVIDENCE ID
	const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>('');

	// NEW EVIDENCE NAME
	const [newEvidenceName, setNewEvidenceName] = useState('');

	// EVIDENCE DATA
	const { data: evidenceData } = useQuery({
		queryKey: ['evidence-vault', 'all'],
		queryFn: () => fetchEvidenceVault({ page: 1, limit: 100 }),
		staleTime: 30_000,
	});

	// EVIDENCE LIST
	const evidenceList = evidenceData?.data || [];

	// HANDLE FULFILL
	const handleFulfill = (request: BuyerRequest) => {
		setSelectedRequest(request);
		setShowFulfillModal(true);
		setFulfillMethod('existing');
		setSelectedEvidenceId('');
		setNewEvidenceName('');
	};

	// HANDLE SUBMIT FULFILL
	const handleSubmitFulfill = () => {
		// IF NO SELECTED REQUEST, RETURN
		if (!selectedRequest) return;

		// IF FULFILL METHOD IS EXISTING AND NO SELECTED EVIDENCE ID, RETURN
		if (fulfillMethod === 'existing' && !selectedEvidenceId) {
			// SHOW ALERT
			toast.error('Please select an evidence item');
			return;
		}

		// IF FULFILL METHOD IS NEW AND NO NEW EVIDENCE NAME, RETURN
		if (fulfillMethod === 'new' && !newEvidenceName.trim()) {
			// SHOW ALERT
			toast.error('Please enter a name for the new evidence');
			return;
		}

		// UPDATE REQUEST STATUS
		setRequests((prev) =>
			prev.map((r) =>
				r.id === selectedRequest.id ? { ...r, status: 'fulfilled' } : r
			)
		);

		// CLOSE MODAL AND RESET
		setShowFulfillModal(false);
		setSelectedRequest(null);
		setFulfillMethod('existing');
		setSelectedEvidenceId('');
		setNewEvidenceName('');
	};

	// GET STATUS ICON
	const getStatusIcon = (status: BuyerRequest['status']) => {
		// SWITCH STATUS
		switch (status) {
			// FULFILLED
			case 'fulfilled':
				return <CheckCircle2 className="h-5 w-5 text-green-500" />;

			// OVERDUE
			case 'overdue':
				return <AlertCircle className="h-5 w-5 text-red-500" />;

			// PENDING
			default:
				return <Clock className="h-5 w-5 text-yellow-500" />;
		}
	};

	// IS OVERDUE
	const isOverdue = (dueDate: string) => {
		return new Date(dueDate) < new Date();
	};

	return (
		<div className="space-y-4">
			{requests.map((request) => (
				<Card key={request.id} className="hover:shadow-md transition-shadow">
					<CardContent className="p-6">
						<div className="flex items-start justify-between">
							<div className="flex items-start gap-4 flex-1">
								{/* STATUS ICON */}
								<div className="mt-1">{getStatusIcon(request.status)}</div>
								<div className="flex-1">
									<div className="flex items-center gap-3 mb-2">
										<h3 className="font-semibold text-lg capitalize">
											{request.docType}
										</h3>
										<StatusChip status={request.status} type="request" />
									</div>
									<div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
										<div>
											<span className="font-medium">Due Date:</span>{' '}
											<span
												className={
													isOverdue(request.dueDate) &&
													request.status !== 'fulfilled'
														? 'text-red-600 dark:text-red-400 font-medium'
														: ''
												}
											>
												{formatDate(request.dueDate)}
											</span>
										</div>
										{request.buyerName && (
											<div>
												<span className="font-medium">Buyer:</span>{' '}
												{request.buyerName}
											</div>
										)}
										<div>
											<span className="font-medium">Requested:</span>{' '}
											{formatDate(request.requestedAt)}
										</div>
									</div>
								</div>
							</div>
							{request.status === 'pending' && (
								<Button onClick={() => handleFulfill(request)}>Fulfill</Button>
							)}
						</div>
					</CardContent>
				</Card>
			))}

			{/* FULFILL MODAL */}
			<Modal
				open={showFulfillModal}
				onOpenChange={setShowFulfillModal}
				title="Fulfill Request"
				description={
					selectedRequest
						? `Fulfill ${selectedRequest.docType} request`
						: 'Fulfill request'
				}
				footer={
					<>
						{/* CANCEL BUTTON */}
						<Button
							variant="outline"
							onClick={() => {
								setShowFulfillModal(false);
								setSelectedRequest(null);
							}}
						>
							Cancel
						</Button>

						{/* MARK AS FULFILLED BUTTON */}
						<Button onClick={handleSubmitFulfill}>Mark as Fulfilled</Button>
					</>
				}
			>
				<div className="space-y-4">
					<div>
						<Label>Choose Method</Label>
						{/* SELECT METHOD */}
						<Select
							value={fulfillMethod}
							onValueChange={(value: 'existing' | 'new') =>
								setFulfillMethod(value)
							}
						>
							<SelectTrigger className="mt-1 w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="existing">Use Existing Evidence</SelectItem>
								<SelectItem value="new">Create New Evidence</SelectItem>
							</SelectContent>
						</Select>
					</div>

					{/* IF FULFILL METHOD IS EXISTING */}
					{fulfillMethod === 'existing' ? (
						<div>
							{/* SELECT EVIDENCE */}
							<Label>
								Select Evidence <span className="text-red-500">*</span>
							</Label>
							<Select
								value={selectedEvidenceId}
								onValueChange={setSelectedEvidenceId}
							>
								<SelectTrigger className="mt-1 w-full">
									<SelectValue placeholder="Choose evidence..." />
								</SelectTrigger>
								<SelectContent>
									{evidenceList.map((evidence) => (
										<SelectItem key={evidence.id} value={evidence.id}>
											{evidence.docName} ({evidence.docType})
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					) : (
						<div>
							<Label>
								Evidence Name <span className="text-red-500">*</span>
							</Label>
							<Input
								value={newEvidenceName}
								// ON CHANGE HANDLER FOR NEW EVIDENCE NAME
								onChange={(e) => setNewEvidenceName(e.target.value)}
								placeholder="Enter evidence name..."
								className="mt-1"
							/>
							<p className="mt-1 text-xs text-gray-500">
								This will create a new evidence item in your vault.
							</p>
						</div>
					)}
				</div>
			</Modal>
		</div>
	);
}
