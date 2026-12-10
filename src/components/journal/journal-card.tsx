import { Download, Inbox, SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { JournalFilters } from "@/components/journal/journal-filters";
import { JournalTable } from "@/components/journal/journal-table";
import { Pagination } from "@/components/journal/pagination";
import { toJournalRows } from "@/components/journal/rows";
import { formatNumber } from "@/lib/format";
import { listMessages, type MessageStatusFilter } from "@/lib/messages";
import { buildQueryString, parseListQuery, type ListQuery } from "@/lib/query";
import { countLabel } from "@/lib/text";
import { cn } from "@/lib/cn";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  timeZone: string;
  timeZoneLabel: string;
  className?: string;
};

/** Server component: reads the journal page for the current query string and renders the bento tile. */
export async function JournalCard({ searchParams, timeZone, timeZoneLabel, className }: Props) {
  const query: ListQuery = parseListQuery(await searchParams);
  const list = listMessages({
    q: query.q,
    status: query.status as MessageStatusFilter | undefined,
    page: query.page,
    pageSize: query.pageSize,
  });
  const now = new Date();
  const rows = toJournalRows(list.items, timeZone, now);
  const filtered = Boolean(query.q || query.status);
  const exportUrl = `/api/messages/export.csv${buildQueryString({ q: query.q, status: query.status })}`;

  return (
    <Card id="journal" className={cn("scroll-mt-24", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 p-6 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="icon-tile">
            <Inbox className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[17px] leading-tight font-semibold text-ink">Журнал листів</h2>
            <p className="mt-0.5 text-sm text-ink-3">
              {countLabel(list.total, ["запис", "записи", "записів"])} ·{" "}
              {formatNumber(list.pages)}{" "}
              {list.pages === 1 ? "сторінка" : "сторінок"}
            </p>
          </div>
        </div>
        <ButtonLink href={exportUrl} variant="secondary" size="sm" aria-disabled={list.total === 0}>
          <Download className="size-4" aria-hidden="true" />
          Експорт CSV
        </ButtonLink>
      </div>

      <div className="px-6 pb-4">
        <JournalFilters initialQuery={query.q ?? ""} status={query.status} />
      </div>

      {list.total === 0 && !filtered ? (
        <EmptyState
          icon={<Inbox aria-hidden="true" />}
          title="Журнал ще порожній"
          description="Надішліть першу розсилку — кожен отримувач з'явиться тут окремим рядком зі статусом «надіслано»."
          action={<ButtonLink href="#compose">Створити розсилку</ButtonLink>}
        />
      ) : list.items.length === 0 ? (
        <EmptyState
          icon={<SearchX aria-hidden="true" />}
          title="Нічого не знайдено"
          description="За цим запитом або фільтром записів немає. Спробуйте іншу адресу чи частину теми."
          action={
            <ButtonLink href="/" variant="secondary">
              Скинути фільтри
            </ButtonLink>
          }
        />
      ) : (
        <JournalTable rows={rows} timeZoneLabel={timeZoneLabel} />
      )}

      <Pagination query={query} page={list.page} pages={list.pages} />
    </Card>
  );
}
