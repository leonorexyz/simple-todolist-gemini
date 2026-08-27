"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export function TaskFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentDate = searchParams.get("date") || "";
  const currentStatus = searchParams.get("status") || "";

  function updateFilter(key: "date" | "status", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  function handleReset() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("date");
    params.delete("status");

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  const hasFilter = currentDate || currentStatus;

  return (
    <div className="flex flex-wrap items-center gap-3 w-full">
      <div className="flex-1 min-w-[140px]">
        <label htmlFor="date-filter" className="sr-only">
          Filter by Date
        </label>
        <input
          id="date-filter"
          type="date"
          value={currentDate}
          onChange={(e) => updateFilter("date", e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="flex-1 min-w-[140px]">
        <label htmlFor="status-filter" className="sr-only">
          Filter by Status
        </label>
        <select
          id="status-filter"
          value={currentStatus}
          onChange={(e) => updateFilter("status", e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All Status</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {hasFilter && (
        <button
          type="button"
          onClick={handleReset}
          disabled={isPending}
          className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}
