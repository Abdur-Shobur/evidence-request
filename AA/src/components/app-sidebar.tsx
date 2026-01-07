'use client';

import { Book, ClipboardList, FileText } from 'lucide-react';
import * as React from 'react';

import { NavProjects } from '@/components/nav-projects';
import { ThemeToggle } from '@/components/theme-toggle';
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
} from '@/components/ui/sidebar';

const data = {
	projects: [
		{
			name: 'Evidence Vault',
			url: '/evidence-vault',
			icon: FileText,
		},
		{
			name: 'Buyer Requests',
			url: '/buyer-requests',
			icon: ClipboardList,
		},
		{
			name: 'Documentation',
			url: '/doc',
			icon: Book,
		},
		{
			name: 'API Documentation',
			url: '/api-doc',
			icon: Book,
		},
	],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	return (
		<Sidebar collapsible="icon" {...props}>
			<SidebarHeader>Logo</SidebarHeader>
			<SidebarContent>
				<NavProjects projects={data.projects} />
			</SidebarContent>
			<SidebarFooter className="border-t">
				<div className="flex items-center justify-center p-2">
					<ThemeToggle />
				</div>
			</SidebarFooter>
		</Sidebar>
	);
}
