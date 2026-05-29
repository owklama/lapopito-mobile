import { useAuth } from "@clerk/clerk-expo";
import { env } from "@/config/env";

// Stub returned when Clerk isn't configured. Matches the shape the call sites
// in use-favorites / use-reviews consume so they can treat "no Clerk" as
// "signed out" without conditional logic.
const STUB = {
  isSignedIn: false as const,
  getToken: async () => null,
};

// Clerk's `useAuth` throws when called outside a `ClerkProvider`. The root
// layout only mounts the provider when EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is
// set, so this wrapper short-circuits before calling Clerk when there's no
// key. Whether the provider is mounted is a build-time constant, so the
// rules-of-hooks branch is stable across renders.
export function useAuthSafe(): { isSignedIn: boolean; getToken: () => Promise<string | null> } {
  if (!env.clerkPublishableKey) return STUB;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { isSignedIn, getToken } = useAuth();
  return { isSignedIn: Boolean(isSignedIn), getToken };
}
