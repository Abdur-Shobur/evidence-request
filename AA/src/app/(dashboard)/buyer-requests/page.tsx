import { Crumb } from '@/components/common/dynamic-breadcrumb';
import { Header } from '@/components/common/header';
import { PageWrap } from '@/components/common/page-wrap';
import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Metadata } from 'next';
import BuyerRequestsPage from './page.client';

const breadcrumbItems: Crumb[] = [
	{
		name: 'Buyer Requests',
		path: '/buyer-requests',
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
							Buyer Requests
						</CardTitle>
						<CardDescription className="text-tertiary font-normal text-base">
							Manage buyer document requests and fulfill requirements.
						</CardDescription>
					</CardHeader>
				}
			>
				<BuyerRequestsPage />
			</PageWrap>
		</>
	);
}

export const metadata: Metadata = {
	title: 'Buyer Requests',
};
