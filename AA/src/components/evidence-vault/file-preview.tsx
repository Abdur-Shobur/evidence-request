'use client';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { formatFileSize } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
	Download,
	File,
	FileCode,
	FileSpreadsheet,
	FileText,
	Image as ImageIcon,
	Maximize2,
	X,
	ZoomIn,
	ZoomOut,
} from 'lucide-react';
import { useState } from 'react';

interface FilePreviewProps {
	file: File | null;
	onRemove?: () => void;
	className?: string;
}

// Get file type category
function getFileType(
	file: File
): 'image' | 'pdf' | 'spreadsheet' | 'code' | 'text' | 'other' {
	const type = file.type.toLowerCase();
	const name = file.name.toLowerCase();

	if (type.startsWith('image/')) return 'image';
	if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
	if (
		type.includes('spreadsheet') ||
		type.includes('excel') ||
		name.endsWith('.xlsx') ||
		name.endsWith('.xls') ||
		name.endsWith('.csv')
	)
		return 'spreadsheet';
	if (
		type.includes('javascript') ||
		type.includes('json') ||
		type.includes('html') ||
		type.includes('css') ||
		name.endsWith('.js') ||
		name.endsWith('.ts') ||
		name.endsWith('.json') ||
		name.endsWith('.html') ||
		name.endsWith('.css')
	)
		return 'code';
	if (type.startsWith('text/') || name.endsWith('.txt')) return 'text';

	return 'other';
}

// Get icon for file type
function getFileIcon(fileType: ReturnType<typeof getFileType>) {
	switch (fileType) {
		case 'image':
			return ImageIcon;
		case 'pdf':
			return FileText;
		case 'spreadsheet':
			return FileSpreadsheet;
		case 'code':
			return FileCode;
		case 'text':
			return FileText;
		default:
			return File;
	}
}

// Get color for file type
function getFileColor(fileType: ReturnType<typeof getFileType>) {
	switch (fileType) {
		case 'image':
			return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
		case 'pdf':
			return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
		case 'spreadsheet':
			return 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900 dark:text-emerald-300';
		case 'code':
			return 'text-purple-600 bg-purple-100 dark:bg-purple-900 dark:text-purple-300';
		case 'text':
			return 'text-blue-600 bg-blue-100 dark:bg-blue-900 dark:text-blue-300';
		default:
			return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-300';
	}
}

export function FilePreview({ file, onRemove, className }: FilePreviewProps) {
	const [showFullPreview, setShowFullPreview] = useState(false);
	const [zoom, setZoom] = useState(100);

	if (!file) return null;

	const fileType = getFileType(file);
	const FileIcon = getFileIcon(fileType);
	const colorClass = getFileColor(fileType);
	const fileUrl = URL.createObjectURL(file);

	const handleDownload = () => {
		const link = document.createElement('a');
		link.href = fileUrl;
		link.download = file.name;
		link.click();
	};

	const renderPreviewContent = (isFullScreen = false) => {
		const containerClass = isFullScreen
			? 'w-full h-[70vh] flex items-center justify-center'
			: 'w-full h-48 flex items-center justify-center';

		switch (fileType) {
			case 'image':
				return (
					<div className={containerClass}>
						<img
							src={fileUrl}
							alt={file.name}
							className={cn(
								'max-w-full max-h-full object-contain rounded',
								isFullScreen && `scale-[${zoom / 100}]`
							)}
							style={isFullScreen ? { transform: `scale(${zoom / 100})` } : {}}
						/>
					</div>
				);
			case 'pdf':
				return (
					<div className={containerClass}>
						<iframe
							src={fileUrl}
							className="w-full h-full rounded border-0"
							title={file.name}
						/>
					</div>
				);
			case 'text':
			case 'code':
				return <TextPreview file={file} isFullScreen={isFullScreen} />;
			default:
				return (
					<div className={cn(containerClass, 'flex-col gap-3')}>
						<div className={cn('p-4 rounded-lg', colorClass)}>
							<FileIcon className="h-12 w-12" />
						</div>
						<p className="text-sm text-gray-500">
							Preview not available for this file type
						</p>
						<Button variant="outline" size="sm" onClick={handleDownload}>
							<Download className="h-4 w-4 mr-2" />
							Download to view
						</Button>
					</div>
				);
		}
	};

	return (
		<>
			{/* Compact Preview Card */}
			<div
				className={cn(
					'border rounded-lg p-3 bg-gray-50 dark:bg-gray-900',
					className
				)}
			>
				{/* Header with file info */}
				<div className="flex items-start justify-between mb-3">
					<div className="flex items-center gap-3">
						<div className={cn('p-2 rounded', colorClass)}>
							<FileIcon className="h-5 w-5" />
						</div>
						<div>
							<p className="text-sm font-medium truncate max-w-[200px] line-clamp-1">
								{file.name}
							</p>
							<p className="text-xs text-gray-500">
								{formatFileSize(file.size)}
							</p>
						</div>
					</div>
					<div className="flex items-center gap-1">
						{(fileType === 'image' ||
							fileType === 'pdf' ||
							fileType === 'text' ||
							fileType === 'code') && (
							<Button
								variant="ghost"
								size="sm"
								className="h-8 w-8 p-0"
								onClick={() => setShowFullPreview(true)}
							>
								<Maximize2 className="h-4 w-4" />
							</Button>
						)}
						{onRemove && (
							<Button
								variant="ghost"
								size="sm"
								className="h-8 w-8 p-0   text-red-500 hover:text-red-700"
								onClick={onRemove}
							>
								<X className="h-4 w-4" />
							</Button>
						)}
					</div>
				</div>

				{/* Preview area */}
				<div className="rounded-lg overflow-hidden bg-white dark:bg-gray-800 border">
					{renderPreviewContent(false)}
				</div>
			</div>

			{/* Full Screen Preview Modal */}
			<Dialog open={showFullPreview} onOpenChange={setShowFullPreview}>
				<DialogContent className="max-w-4xl w-[90vw]">
					<DialogHeader>
						<div className="flex items-center justify-between">
							<DialogTitle className="flex items-center gap-2">
								<div className={cn('p-1.5 rounded', colorClass)}>
									<FileIcon className="h-4 w-4" />
								</div>
								<p className="line-clamp-1">
									{file.name?.length > 20
										? file.name?.slice(0, 20) + '...'
										: file.name}
								</p>
							</DialogTitle>
							{fileType === 'image' && (
								<div className="flex items-center gap-2">
									<Button
										variant="outline"
										size="sm"
										onClick={() => setZoom((z) => Math.max(25, z - 25))}
									>
										<ZoomOut className="h-4 w-4" />
									</Button>
									<span className="text-sm w-12 text-center">{zoom}%</span>
									<Button
										variant="outline"
										size="sm"
										onClick={() => setZoom((z) => Math.min(200, z + 25))}
									>
										<ZoomIn className="h-4 w-4" />
									</Button>
								</div>
							)}
						</div>
					</DialogHeader>
					<div className="mt-4 overflow-auto">{renderPreviewContent(true)}</div>
					<div className="flex justify-end gap-2 mt-4">
						<Button variant="outline" onClick={handleDownload}>
							<Download className="h-4 w-4 mr-2" />
							Download
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}

// Text/Code file preview component
function TextPreview({
	file,
	isFullScreen,
}: {
	file: File;
	isFullScreen: boolean;
}) {
	const [content, setContent] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);

	// Read file content
	useState(() => {
		const reader = new FileReader();
		reader.onload = (e) => {
			setContent(e.target?.result as string);
			setLoading(false);
		};
		reader.onerror = () => {
			setContent('Error reading file');
			setLoading(false);
		};
		reader.readAsText(file);
	});

	if (loading) {
		return (
			<div className="flex items-center justify-center h-48">
				<p className="text-sm text-gray-500">Loading...</p>
			</div>
		);
	}

	return (
		<pre
			className={cn(
				'p-4 text-xs font-mono overflow-auto bg-gray-900 text-gray-100 rounded',
				isFullScreen ? 'max-h-[70vh]' : 'max-h-48'
			)}
		>
			<code>{content?.slice(0, isFullScreen ? 10000 : 2000)}</code>
			{content && content.length > (isFullScreen ? 10000 : 2000) && (
				<span className="text-gray-500">... (truncated)</span>
			)}
		</pre>
	);
}
