'use client';

import { FilePreview } from '@/components/evidence-vault/file-preview';
import { Modal } from '@/components/evidence-vault/modal';
import { StatusChip } from '@/components/evidence-vault/status-chip';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover';
import { fetchEvidenceById } from '@/lib/evidence-vault-dummy';
import { formatDate, formatFileSize, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ArrowLeft, CalendarIcon, FileText, Upload } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';

export default function EvidenceDetailPage({
	evidenceId,
}: {
	evidenceId: string;
}) {
	// UPLOAD MODAL
	const [showUploadModal, setShowUploadModal] = useState(false);

	// UPLOAD NOTES
	const [uploadNotes, setUploadNotes] = useState('');

	// UPLOAD EXPIRY
	const [uploadExpiry, setUploadExpiry] = useState<Date | undefined>(undefined);

	// UPLOAD FILE
	const [uploadFile, setUploadFile] = useState<File | null>(null);
	const fileRef = useRef<HTMLInputElement>(null);
	const resetFile = () => {
		setUploadFile(null);
		if (fileRef.current) {
			fileRef.current.value = '';
		}
	};

	// EVIDENCE
	const {
		data: evidence,
		isLoading,
		error,
	} = useQuery({
		queryKey: ['evidence', evidenceId],
		queryFn: () => fetchEvidenceById(evidenceId),
		staleTime: 30_000,
	});

	// IF LOADING, RETURN LOADING
	if (isLoading) {
		return <div className="p-6">Loading...</div>;
	}

	// IF ERROR OR NO EVIDENCE, RETURN ERROR
	if (error || !evidence) {
		return (
			<div className="p-6 text-red-600">
				Error loading evidence: {error?.message || 'Evidence not found'}
			</div>
		);
	}

	// HANDLE UPLOAD
	const handleUpload = () => {
		// CLOSE MODAL AND RESET FORM
		setShowUploadModal(false); // CLOSE MODAL
		setUploadNotes(''); // RESET NOTES
		setUploadExpiry(undefined); // RESET EXPIRY
		setUploadFile(null); // RESET FILE
		// IN REAL APP, WOULD TRIGGER REFETCH
	};

	return (
		<div className="space-y-6">
			{/* BACK BUTTON */}
			<Link href="/evidence-vault">
				<Button variant="ghost" className="gap-2">
					<ArrowLeft className="h-4 w-4" />
					Back to Vault
				</Button>
			</Link>

			{/* EVIDENCE METADATA */}
			<Card>
				<CardHeader>
					{/* HEADER */}
					<div className="flex items-start justify-between">
						{/* DOC NAME AND TYPE */}
						<div>
							<CardTitle className="text-2xl">{evidence.docName}</CardTitle>
							<p className="text-sm text-gray-500 mt-1 capitalize">
								{evidence.docType}
							</p>
						</div>
						<StatusChip status={evidence.status} type="evidence" />
					</div>
				</CardHeader>
				<CardContent className="space-y-4">
					{/* METADATA */}
					<div className="grid grid-cols-2 gap-4">
						{/* STATUS */}
						<div>
							<Label className="text-xs text-gray-500">Status</Label>
							<StatusChip status={evidence.status} type="evidence" />
						</div>

						{/* EXPIRY DATE */}
						<div>
							<Label className="text-xs text-gray-500">Expiry Date</Label>
							<p className="mt-1 text-sm">
								{evidence.expiry ? formatDate(evidence.expiry) : 'No expiry'}
							</p>
						</div>

						{/* LAST UPDATED */}
						<div>
							<Label className="text-xs text-gray-500">Last Updated</Label>
							<p className="mt-1 text-sm">{formatDate(evidence.lastUpdated)}</p>
						</div>

						{/* CREATED AT */}
						<div>
							<Label className="text-xs text-gray-500">Created At</Label>
							<p className="mt-1 text-sm">{formatDate(evidence.createdAt)}</p>
						</div>
					</div>

					{/* DESCRIPTION */}
					{evidence.metadata?.description && (
						<div>
							<Label className="text-xs text-gray-500">Description</Label>
							<p className="mt-1 text-sm">{evidence.metadata.description}</p>
						</div>
					)}
				</CardContent>
			</Card>

			{/* VERSIONS LIST */}
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Versions</CardTitle>

						{/* UPLOAD BUTTON */}
						<Button onClick={() => setShowUploadModal(true)} className="gap-2">
							<Upload className="h-4 w-4" />
							Upload New Version
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{/* VERSIONS LIST WITH SORTING */}
						{evidence.versions
							.sort((a, b) => b.version - a.version)
							.map((version) => (
								<div
									key={version.id}
									className="flex items-start gap-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
								>
									<div className="p-2 bg-blue-100 dark:bg-blue-900 rounded">
										<FileText className="h-5 w-5 text-blue-600 dark:text-blue-300" />
									</div>
									<div className="flex-1">
										<div className="flex items-center gap-2 mb-1">
											<span className="font-semibold">v{version.version}</span>
											{version.version === evidence.versions.length && (
												<span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-0.5 rounded">
													Latest
												</span>
											)}
										</div>

										{/* METADATA */}
										<div className="grid grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-400">
											<div>
												<span className="font-medium">Date:</span>{' '}
												{formatDate(version.uploadedAt)}
											</div>
											<div>
												<span className="font-medium">Time:</span>{' '}
												{formatTime(version.uploadedAt)}
											</div>
											<div>
												<span className="font-medium">Uploader:</span>{' '}
												{version.uploadedBy}
											</div>
											<div>
												<span className="font-medium">Size:</span>{' '}
												{formatFileSize(version.fileSize)}
											</div>
										</div>

										{/* NOTES */}
										{version.notes && (
											<div className="mt-2 text-sm">
												<span className="font-medium">Notes:</span>{' '}
												<span className="text-gray-600 dark:text-gray-400">
													{version.notes}
												</span>
											</div>
										)}
									</div>
								</div>
							))}
					</div>
				</CardContent>
			</Card>

			{/* UPLOAD NEW VERSION MODAL */}
			<Modal
				open={showUploadModal}
				onOpenChange={setShowUploadModal}
				title="Upload New Version"
				description="Upload a new version of this evidence document"
				footer={
					<>
						{/* CANCEL BUTTON */}
						<Button
							variant="outline"
							onClick={() => {
								setShowUploadModal(false);
								setUploadNotes('');
								setUploadExpiry(undefined);
								setUploadFile(null);
							}}
						>
							Cancel
						</Button>

						{/* UPLOAD BUTTON */}
						<Button onClick={handleUpload} disabled={!uploadNotes.trim()}>
							Upload
						</Button>
					</>
				}
			>
				<div className="space-y-4">
					<div>
						<Label htmlFor="notes">
							Notes <span className="text-red-500">*</span>
						</Label>
						<Input
							id="notes"
							value={uploadNotes}
							// ON CHANGE HANDLER FOR NOTES
							onChange={(e) => setUploadNotes(e.target.value)}
							placeholder="Enter version notes..."
							className="mt-1"
							required
						/>
					</div>
					<div>
						<Label>Expiry Date (Optional)</Label>
						<Popover>
							<PopoverTrigger asChild>
								<Button
									variant="outline"
									className={cn(
										'w-full justify-start text-left font-normal mt-1',
										!uploadExpiry && 'text-muted-foreground'
									)}
								>
									<CalendarIcon className="mr-2 h-4 w-4" />
									{uploadExpiry ? format(uploadExpiry, 'PPP') : 'Pick a date'}
								</Button>
							</PopoverTrigger>
							<PopoverContent className="w-auto p-0" align="start">
								<Calendar
									mode="single"
									selected={uploadExpiry}
									onSelect={setUploadExpiry}
									disabled={(date) => date < new Date()}
								/>
							</PopoverContent>
						</Popover>
					</div>
					<div>
						<Label htmlFor="file">File</Label>
						<Input
							id="file"
							type="file"
							ref={fileRef}
							// ON CHANGE HANDLER FOR FILE
							onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
							className="mt-1"
						/>

						{/* FILE PREVIEW */}
						{uploadFile && (
							<div className="mt-3">
								<FilePreview
									file={uploadFile}
									onRemove={() => {
										resetFile();
									}}
								/>
							</div>
						)}
					</div>
				</div>
			</Modal>
		</div>
	);
}
