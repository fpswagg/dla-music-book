import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import release from "../../../../public/app-version.json";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("app");
  return { title: t("title"), description: t("metaDescription") };
}

export default async function AppPage() {
  const [t, format] = await Promise.all([getTranslations("app"), getFormatter()]);
  const size = format.number(release.bytes / 1e6, { maximumFractionDigits: 0 });

  return (
    <div className="max-w-5xl mx-auto px-5 py-10 md:py-16 grid gap-12 lg:grid-cols-[1fr_auto] lg:gap-16 items-start">
      <div className="max-w-md">
        <h1 className="font-display text-[34px] sm:text-[42px] text-deep m-0 leading-tight">{t("title")}</h1>
        <p className="text-[17px] text-text-body mt-3 mb-7 leading-relaxed">{t("lead")}</p>
        <a
          href={release.url}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 min-h-[54px] px-6 rounded-[var(--radius-md)] bg-forest text-parchment text-[17px] font-medium no-underline hover:bg-deep"
        >
          <Download size={20} aria-hidden /> {t("download")}
        </a>
        <p className="text-[13px] text-text-muted mt-3 mb-0">{t("details", { version: release.version, size })}</p>

        <h2 className="font-display text-[22px] text-deep mt-12 mb-3">{t("installTitle")}</h2>
        <ol className="m-0 pl-5 list-decimal text-[15px] text-text-body leading-relaxed space-y-2 marker:text-amber">
          <li>{t("step1")}</li>
          <li>{t("step2")}</li>
          <li>{t("step3")}</li>
        </ol>

        <h2 className="font-display text-[22px] text-deep mt-10 mb-2">{t("iphone")}</h2>
        <p className="text-[15px] text-text-body leading-relaxed m-0">{t("iphoneText")}</p>
      </div>

      <div className="flex gap-4 justify-center md:max-lg:justify-start">
        {(["board", "reader"] as const).map((k) => (
          <Image
            key={k}
            src={`/app/${k}.webp`}
            alt={t(k === "board" ? "shotBoard" : "shotReader")}
            width={720}
            height={1480}
            unoptimized
            priority
            className={`w-[46%] max-w-[250px] lg:w-[230px] h-auto rounded-[18px] border border-stone ${k === "reader" ? "lg:mt-14" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
