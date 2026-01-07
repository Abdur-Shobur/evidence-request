import { format, parseISO } from 'date-fns';

// FORMAT DATE
export const formatDate = (iso: string) => {
	try {
		const date = parseISO(iso);
		// Format as "May 11, 2025"
		return format(date, 'MMM d, yyyy');
	} catch (error) {
		console.warn('Date formatting error:', error, 'for date:', iso);
		return iso;
	}
};

// FORMAT TIME
export const formatTime = (iso: string) => {
	try {
		const date = parseISO(iso);
		// Format as "11:15 AM"
		return format(date, 'h:mm a');
	} catch (error) {
		console.warn('Time formatting error:', error, 'for date:', iso);
		return iso;
	}
};

// FORMAT FILE SIZE
export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
