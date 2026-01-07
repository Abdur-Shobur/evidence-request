import { Crumb } from '@/components/common/dynamic-breadcrumb';
import { Header } from '@/components/common/header';
import { PageWrap } from '@/components/common/page-wrap';
import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Metadata } from 'next';
import { Suspense } from 'react';
import EvidenceVaultPage from './page.client';

const breadcrumbItems: Crumb[] = [
	{
		name: 'Evidence Vault',
		path: '/evidence-vault',
	},
];

export default function Page() {
	return (
		<>
			<Header breadcrumbItems={breadcrumbItems} />

			<PageWrap
				header={
					<CardHeader className="pb-2 px-5">
						<CardTitle className="text-primary text-[27px] font-semibold">
							Evidence Vault
						</CardTitle>
						<CardDescription className="text-tertiary font-normal text-base">
							Manage and organize your compliance evidence documents.
						</CardDescription>
					</CardHeader>
				}
			>
				<Suspense fallback={<>...</>}>
					<EvidenceVaultPage />
    			</Suspense>
			</PageWrap>
		</>
	);
}

export const metadata: Metadata = {
	title: 'Evidence Vault',
};
