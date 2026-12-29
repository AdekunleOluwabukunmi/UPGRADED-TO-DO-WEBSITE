import React from "react";

export default function WorkspaceLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
        <div
          className="h-9 w-56 rounded-xl"
          style={{ backgroundColor: "var(--bg-subtle-hover)" }}
        />
        <div className="flex gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="w-16 h-16 rounded-full shrink-0"
              style={{ backgroundColor: "var(--bg-subtle-hover)" }}
            />
          ))}
        </div>
        <div
          className="h-64 w-full rounded-2xl border border-[var(--border-subtle)]"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        />
      </div>
    </div>
  );
}
