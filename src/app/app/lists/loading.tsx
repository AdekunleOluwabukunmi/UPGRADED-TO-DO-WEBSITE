import React from "react";

export default function ListsDirectoryLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div
            className="h-9 w-40 rounded-xl"
            style={{ backgroundColor: "var(--bg-subtle-hover)" }}
          />
          <div
            className="h-10 w-28 rounded-xl"
            style={{ backgroundColor: "var(--bg-subtle-hover)" }}
          />
        </div>
        <div
          className="rounded-2xl border-[1.5px] border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          {[1, 2, 3].map((n) => (
            <div key={n} className="px-5 py-4 flex items-center gap-4">
              <div
                className="w-11 h-11 rounded-full shrink-0"
                style={{ backgroundColor: "var(--bg-subtle-hover)" }}
              />
              <div className="space-y-2 flex-1">
                <div
                  className="h-4 w-36 rounded-md"
                  style={{ backgroundColor: "var(--bg-subtle-hover)" }}
                />
                <div
                  className="h-3 w-20 rounded-md"
                  style={{ backgroundColor: "var(--bg-subtle-hover)" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
