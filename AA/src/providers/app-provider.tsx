import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Toaster } from 'sonner';
import { ReactQueryProvider } from './react-query-provider';
import { ThemeProvider } from './theme-provider';

export function AppProvider({ children }: { children: React.ReactNode }) {
	return (
		<ThemeProvider defaultTheme="system" storageKey="vidinfra-theme">
			<Toaster richColors position="top-right" />
			<ReactQueryProvider>
				<NuqsAdapter>{children}</NuqsAdapter>
			</ReactQueryProvider>
		</ThemeProvider>
	);
}
