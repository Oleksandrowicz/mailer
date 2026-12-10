import { Suspense } from "react";
import { ComposeCard } from "@/components/compose/compose-card";
import { JournalCard } from "@/components/journal/journal-card";
import { JournalSkeleton } from "@/components/journal/journal-skeleton";
import { SimulationCard } from "@/components/simulation-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StatsRow } from "@/components/stats/stats-row";
import { getEnv } from "@/lib/env";
import { getStats } from "@/lib/messages";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

/** Dashboard: bento grid of stats, composer, simulation info and the journal. */
export default async function DashboardPage({ searchParams }: PageProps<"/">) {
  const env = getEnv();
  const stats = getStats();
  const timeZone = env.APP_TIMEZONE;

  return (
    <>
      <div aria-hidden="true" className="bg-mesh pointer-events-none fixed inset-0 -z-10" />
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-6">
        <section className="flex flex-col gap-5 pt-10 pb-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-ink-3">Завдання 18 · Модуль розсилки e-mail (імітація)</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Розсилка e-mail</h1>
            <p className="mt-3 text-base leading-relaxed text-ink-2">
              Створюйте розсилки та переглядайте журнал «відправлених» листів. Відправка імітується: кожен лист
              зберігається в журналі, логується та враховується в метриках — на реальну пошту нічого не йде.
            </p>
          </div>
          <dl className="grid w-full grid-cols-3 gap-2 text-left xl:w-auto">
            {[
              ["Форма", "чипи · валідація"],
              ["Журнал", "пошук · CSV"],
              ["Сервіс", "логи · метрики"],
            ].map(([term, detail]) => (
              <div key={term} className={cn("rounded-tile border border-line bg-surface/80 px-3.5 py-3 shadow-soft backdrop-blur xl:px-4")}>
                <dt className="text-xs font-medium text-ink-3">{term}</dt>
                <dd className="mt-0.5 whitespace-nowrap text-[13px] font-semibold text-ink">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 xl:grid-cols-12">
          <StatsRow stats={stats} />
          <ComposeCard className="md:col-span-6 xl:col-span-8" />
          <SimulationCard stats={stats} className="md:col-span-6 xl:col-span-4" />
          <Suspense fallback={<JournalSkeleton className="md:col-span-6 xl:col-span-12" />}>
            <JournalCard
              searchParams={searchParams as Promise<Record<string, string | string[] | undefined>>}
              timeZone={timeZone}
              timeZoneLabel={timeZone === "Europe/Kyiv" ? "Київ" : timeZone}
              className="md:col-span-6 xl:col-span-12"
            />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
