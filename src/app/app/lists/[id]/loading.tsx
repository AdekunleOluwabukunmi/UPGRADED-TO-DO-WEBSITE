import React from "react";

export default function ListDetailLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] p-6 md:p-10">
      <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
        <div
          className="h-4 w-36 rounded-md"
          style={{ backgroundColor: "var(--bg-subtle-hover)" }}
        />
        <div className="space-y-2">
          <div
            className="h-9 w-52 rounded-xl"
            style={{ backgroundColor: "var(--bg-subtle-hover)" }}
          />
          <div
            className="h-4 w-24 rounded-md"
            style={{ backgroundColor: "var(--bg-subtle-hover)" }}
          />
        </div>
        <div
          className="h-12 w-full rounded-xl"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        />
        <div
          className="h-64 w-full rounded-2xl border-[1.5px] border-[var(--border-subtle)]"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        />
      </div>
    </div>
  );
}
