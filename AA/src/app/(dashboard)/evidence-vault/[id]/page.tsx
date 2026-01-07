import { Header } from '@/components/common/header';
import { PageWrap } from '@/components/common/page-wrap';
import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Metadata } from 'next';
import EvidenceDetailPage from './page.client';

export default async function Page({ params }: { params: { id: string } }) {
  const { id } = await params;

	return (
		<>
			<Header
				breadcrumbItems={[
					{ name: 'Evidence Vault', path: '/evidence-vault' },
					{ name: 'Details', path: `/evidence-vault/${id}` },
				]}
			/>

			<PageWrap
				header={
					<CardHeader className="pb-2 px-5">
						<CardTitle className="text-primary text-[27px] font-semibold">
							Evidence Details
						</CardTitle>
						<CardDescription className="text-tertiary font-normal text-base">
							View evidence details and manage versions.
						</CardDescription>
					</CardHeader>
				}
			>
				<EvidenceDetailPage evidenceId={id} />
			</PageWrap>
		</>
	);
}

export const metadata: Metadata = {
	title: 'Evidence Details',
	description: 'Evidence Details - SentryLink Comply',
};
