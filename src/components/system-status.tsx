"use client";

import { useEffect, useState } from "react";
import { Dot } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

type Health = { status: "ok" | "degraded"; db: "ok" | "error" };

type State = { kind: "checking" } | { kind: "online" } | { kind: "degraded" } | { kind: "offline" };

/** Polls /api/health and renders a compact status pill (announced politely to screen readers). */
export function SystemStatus({ intervalMs = 30_000, className }: { intervalMs?: number; className?: string }) {
  const [state, setState] = useState<State>({ kind: "checking" });

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const response = await fetch("/api/health", { cache: "no-store" });
        if (!response.ok) throw new Error(String(response.status));
        const health = (await response.json()) as Health;
        if (!alive) return;
        setState(health.status === "ok" ? { kind: "online" } : { kind: "degraded" });
      } catch {
        if (alive) setState({ kind: "offline" });
      }
    };
    void check();
    const timer = setInterval(() => void check(), intervalMs);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [intervalMs]);

  const label =
    state.kind === "online"
      ? "Усі системи працюють"
      : state.kind === "degraded"
        ? "База даних недоступна"
        : state.kind === "offline"
          ? "Сервер недоступний"
          : "Перевірка стану…";

  return (
    <span
      aria-live="polite"
      className={cn(
        "hidden items-center gap-2 rounded-full border border-line bg-surface-2/70 px-3 py-1.5 text-xs font-medium text-ink-2 md:inline-flex",
        className,
      )}
    >
      <Dot tone={state.kind === "online" ? "success" : state.kind === "checking" ? "muted" : "danger"} />
      {label}
    </span>
  );
}
