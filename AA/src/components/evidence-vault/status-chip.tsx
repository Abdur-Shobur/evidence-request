'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { EvidenceStatus, RequestStatus } from '@/types/evidence-vault';
import { CircleAlert, CircleCheck, Clock, XCircle } from 'lucide-react';

// EVIDENCE STATUS CONFIG
const evidenceStatusConfig: Record<
	EvidenceStatus,
	{
		icon: React.ComponentType<{ className?: string }>;
		label: string;
		className: string;
	}
> = {
	// ACTIVE
	active: {
		icon: CircleCheck,
		label: 'Active',
		className:
			'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800',
	},

	// EXPIRED
	expired: {
		icon: XCircle,
		label: 'Expired',
		className:
			'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
	},

	// EXPIRING SOON
	expiring_soon: {
		icon: CircleAlert,
		label: 'Expiring Soon',
		className:
			'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800',
	},

	// PENDING
	pending: {
		icon: Clock,
		label: 'Pending',
		className:
			'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800',
	},
};

// REQUEST STATUS CONFIG
const requestStatusConfig: Record<
	RequestStatus,
	{
		icon: React.ComponentType<{ className?: string }>;
		label: string;
		className: string;
	}
> = {
	// PENDING
	pending: {
		icon: Clock,
		label: 'Pending',
		className:
			'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800',
	},

	// FULFILLED
	fulfilled: {
		icon: CircleCheck,
		label: 'Fulfilled',
		className:
			'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800',
	},

	// OVERDUE
	overdue: {
		icon: XCircle,
		label: 'Overdue',
		className:
			'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
	},
};

// STATUS CHIP PROPS
interface StatusChipProps {
	status: EvidenceStatus | RequestStatus;
	type?: 'evidence' | 'request';
	className?: string;
}

// STATUS CHIP
export function StatusChip({
	status,
	type = 'evidence',
	className,
}: StatusChipProps) {
	// CONFIG
	const config =
		type === 'evidence'
			? evidenceStatusConfig[status as EvidenceStatus]
			: requestStatusConfig[status as RequestStatus];

	// IF NO CONFIG, RETURN NULL
	if (!config) return null;

	// ICON
	const Icon = config.icon;

	return (
		<Badge
			variant="outline"
			className={cn(
				'flex items-center gap-1.5 px-2.5 py-1 font-medium',
				config.className,
				className
			)}
		>
			<Icon className="h-3.5 w-3.5" />
			{config.label}
		</Badge>
	);
}
