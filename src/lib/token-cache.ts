import * as SecureStore from "expo-secure-store";
import type { TokenCache } from "@clerk/clerk-expo";

// Persists Clerk's session JWT in the device keychain/keystore so the user
// stays signed in across app launches. Clerk Expo calls this on every token
// read/write. SecureStore keys must match /^[\w.-]+$/, which Clerk's keys do.
export const tokenCache: TokenCache = {
  async getToken(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      // A corrupt entry shouldn't wedge sign-in — drop it and treat as signed out.
      await SecureStore.deleteItemAsync(key).catch(() => {});
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    return SecureStore.setItemAsync(key, value);
  },
};
