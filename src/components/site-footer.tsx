import Link from "next/link";
import { APP_VERSION } from "@/lib/version";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1200px] px-4 pb-10 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-[13px] text-ink-3 sm:flex-row sm:items-center">
        <p>
          Імітація: листи зберігаються в журналі та не надсилаються на реальну пошту. Mailer v{APP_VERSION}
        </p>
        <nav aria-label="Сервісні посилання" className="flex items-center gap-4">
          <a className="underline decoration-line-2 underline-offset-4 hover:text-ink" href="/api/health">
            /api/health
          </a>
          <a className="underline decoration-line-2 underline-offset-4 hover:text-ink" href="/api/metrics">
            /api/metrics
          </a>
          <Link className="underline decoration-line-2 underline-offset-4 hover:text-ink" href="/api/messages/export.csv">
            Експорт журналу (CSV)
          </Link>
        </nav>
      </div>
    </footer>
  );
}
