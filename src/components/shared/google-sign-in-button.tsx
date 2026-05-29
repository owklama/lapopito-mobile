import { useSSO } from "@clerk/clerk-expo";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";

import { GoogleIcon } from "@/components/shared/google-icon";
import { t } from "@/i18n";
import { useColors } from "@/theme/use-colors";

// Required by Clerk's OAuth flow on native: lets the in-app browser hand the
// redirect back to the app and dismiss itself.
WebBrowser.maybeCompleteAuthSession();

// Warms up / cools down the Android Custom Tab so the OAuth browser opens
// instantly. No-op on iOS.
function useWarmUpBrowser() {
  useEffect(() => {
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);
}

export function GoogleSignInButton({ label }: { label?: string }) {
  useWarmUpBrowser();
  const colors = useColors();
  const { startSSOFlow } = useSSO();
  const [busy, setBusy] = useState(false);

  const onPress = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl: Linking.createURL("/account"),
      });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
      }
    } catch (err) {
      console.warn("[laptopito] google sign-in failed", err);
    } finally {
      setBusy(false);
    }
  }, [busy, startSSOFlow]);

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      className="flex-row items-center justify-center gap-2.5 rounded-full border border-hairline bg-canvas py-3.5 active:bg-surface-soft"
    >
      {busy ? <ActivityIndicator size="small" color={colors.ink} /> : <GoogleIcon size={18} />}
      <Text className="text-[16px] font-semibold text-ink">
        {label ?? t("account.signInWithGoogle")}
      </Text>
    </Pressable>
  );
}
