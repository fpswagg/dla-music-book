import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthMessage, AuthShell } from "@/components/auth/auth-shell";
import { isChallenge } from "@/lib/app-sessions";
import { getCurrentUser } from "@/lib/auth-helpers";
import { createToken } from "@/lib/auth-tokens";

export const metadata: Metadata = { robots: { index: false }, referrer: "no-referrer" };

/** The phone app opens this page to sign in; the button hands it a one-time code only that phone can use. */
export default async function AppSignInPage({ searchParams }: { searchParams: Promise<{ challenge?: string }> }) {
  const { challenge } = await searchParams;
  const [t, tb, user] = await Promise.all([getTranslations("auth"), getTranslations("brand"), getCurrentUser()]);
  const valid = isChallenge(challenge);
  if (valid && !user) redirect(`/auth/login?redirect=${encodeURIComponent(`/auth/app?challenge=${challenge}`)}`);
  const code = valid && user?.email ? await createToken("app", `${challenge}:${user.email}`, 10 * 60) : null;

  return (
    <AuthShell brand={tb("name")}>
      <h1 className="font-display text-[26px] text-deep text-center m-0 mb-4">{t("appTitle")}</h1>
      {code && user ? (
        <>
          <p className="text-[15px] text-text-body text-center m-0 mb-6">{t("appIntro", { name: user.displayName })}</p>
          <a href={`myenge://auth?code=${code}`} className="flex items-center justify-center min-h-[52px] px-4 rounded-[var(--radius-md)] bg-forest text-parchment text-[16px] font-medium no-underline">
            {t("appOpen")}
          </a>
        </>
      ) : (
        <AuthMessage tone="error">{t("appInvalid")}</AuthMessage>
      )}
    </AuthShell>
  );
}
