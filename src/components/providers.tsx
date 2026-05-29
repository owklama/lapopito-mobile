import { ClerkProvider } from "@clerk/clerk-expo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { env } from "@/config/env";
import { tokenCache } from "@/lib/token-cache";

// One QueryClient for the app's lifetime. Defaults mirror the web app: server
// state is cached and retried conservatively so a flaky mobile connection
// doesn't hammer the API.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

// When no Clerk key is configured the app still runs fully anonymously —
// reviews show "no reviews yet" and favorites/writes are gated off via
// `useAuthSafe`. We simply skip mounting ClerkProvider in that case so the
// rest of the tree never depends on a half-initialized auth context.
export function Providers({ children }: { children: ReactNode }) {
  const tree = <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;

  if (!env.clerkPublishableKey) return tree;

  return (
    <ClerkProvider publishableKey={env.clerkPublishableKey} tokenCache={tokenCache}>
      {tree}
    </ClerkProvider>
  );
}
