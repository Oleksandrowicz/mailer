import Link from "next/link";
import { ArrowUpRight, Database, Server, ShieldCheck, Timer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatRelative } from "@/lib/format";
import { APP_VERSION } from "@/lib/version";
import type { Stats } from "@/lib/messages";
import { cn } from "@/lib/cn";

type Props = {
  stats: Stats;
  className?: string;
};

function uptimeLabel(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} хв`;
  const hours = Math.floor(minutes / 60);
  return `${hours} год ${minutes % 60} хв`;
}

const ENDPOINTS = [
  { path: "/api/health", label: "стан сервісу" },
  { path: "/api/metrics", label: "метрики Prometheus" },
  { path: "/api/messages", label: "журнал у JSON" },
];

/** Dashboard tile: how the service is running right now and where to look next. */
export function ServiceStatusCard({ stats, className }: Props) {
  return (
    <Card className={cn("flex flex-col p-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold leading-tight text-ink">Стан сервісу</h2>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[0.75rem] bg-surface-2 text-ink-3">
          <Server className="size-4" aria-hidden="true" />
        </span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-tile bg-surface-2 px-4 py-3">
          <dt className="truncate text-xs font-medium text-ink-3">Час роботи</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">{uptimeLabel(process.uptime())}</dd>
        </div>
        <div className="rounded-tile bg-surface-2 px-4 py-3">
          <dt className="truncate text-xs font-medium text-ink-3">Остання розсилка</dt>
          <dd className="mt-1 text-sm font-medium text-ink">{stats.latest ? formatRelative(stats.latest.createdAt) : "—"}</dd>
        </div>
      </dl>

      <ul className="mt-5 space-y-3 text-sm text-ink-2">
        <li className="flex gap-3">
          <Database className="mt-0.5 size-4 shrink-0 text-link" aria-hidden="true" />
          <span>
            SQLite журнал · <span className="font-medium tabular-nums text-ink">{stats.total}</span> записів
          </span>
        </li>
        <li className="flex gap-3">
          <Timer className="mt-0.5 size-4 shrink-0 text-link" aria-hidden="true" />
          <span>
            Середня затримка доставки · <span className="font-medium tabular-nums text-ink">{stats.total === 0 ? "—" : stats.avgLatencyMs} мс</span>
          </span>
        </li>
        <li className="flex gap-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-link" aria-hidden="true" />
          <span>
            Режим імітації · без мережевих запитів · v{APP_VERSION} · Node {process.versions.node}
          </span>
        </li>
      </ul>

      <div className="mt-auto pt-6">
        <p className="mb-2 text-xs font-semibold tracking-wide text-ink-3 uppercase">Куди подивитись</p>
        <ul className="space-y-1.5">
          {ENDPOINTS.map((endpoint) => (
            <li key={endpoint.path}>
              <Link
                href={endpoint.path}
                className="group flex items-center justify-between gap-3 rounded-[0.75rem] px-3 py-2 transition hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring"
              >
                <span className="font-mono text-[13px] text-ink">{endpoint.path}</span>
                <span className="flex items-center gap-1.5 text-[13px] text-ink-3">
                  {endpoint.label}
                  <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
