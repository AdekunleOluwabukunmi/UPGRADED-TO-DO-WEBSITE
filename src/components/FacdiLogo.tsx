import React from "react";

export function FacdiOwlIcon({
  className = "w-7 h-7",
  flying = false,
}: {
  className?: string;
  flying?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Warm circular badge */}
      <circle cx="32" cy="32" r="28" fill="#ffc9a8" stroke="#3b1f14" strokeWidth="2.5" />
      {/* Left & Right Wings (flap when flying) */}
      <path
        d="M15 33C8 35 7 44 15 47C17 43 17 37 15 33Z"
        fill="#e84a27"
        stroke="#3b1f14"
        strokeWidth="2"
        strokeLinejoin="round"
        className={flying ? "animate-facdi-wing-left" : undefined}
      />
      <path
        d="M49 33C56 35 57 44 49 47C47 43 47 37 49 33Z"
        fill="#e84a27"
        stroke="#3b1f14"
        strokeWidth="2"
        strokeLinejoin="round"
        className={flying ? "animate-facdi-wing-right" : undefined}
      />
      {/* Owl ears */}
      <path d="M16 22L22 14L27 21Z" fill="#ff8a5b" stroke="#3b1f14" strokeWidth="2" strokeLinejoin="round" />
      <path d="M48 22L42 14L37 21Z" fill="#ff8a5b" stroke="#3b1f14" strokeWidth="2" strokeLinejoin="round" />
      {/* Owl body */}
      <ellipse cx="32" cy="36" rx="18" ry="17" fill="#ff8a5b" stroke="#3b1f14" strokeWidth="2.5" />
      {/* Belly */}
      <ellipse cx="32" cy="43" rx="10" ry="8" fill="#fff4ec" />
      {/* Eyes */}
      <circle cx="25" cy="30" r="5.5" fill="#fff4ec" stroke="#3b1f14" strokeWidth="2" />
      <circle cx="39" cy="30" r="5.5" fill="#fff4ec" stroke="#3b1f14" strokeWidth="2" />
      <circle cx="26" cy="30" r="2.3" fill="#3b1f14" />
      <circle cx="40" cy="30" r="2.3" fill="#3b1f14" />
      {/* Beak */}
      <path d="M29.5 34L34.5 34L32 38.5Z" fill="#e84a27" stroke="#3b1f14" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function FacdiLogo({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <FacdiOwlIcon className={size === "sm" ? "w-7 h-7" : "w-8 h-8"} />
      <span
        className={`font-display font-bold tracking-tight text-[var(--text-primary)] ${
          size === "sm" ? "text-lg" : "text-xl"
        }`}
      >
        Facdi
      </span>
    </div>
  );
}

export function FacdiIllustration({ flying = false }: { flying?: boolean }) {
  return (
    <div className="relative flex items-center justify-center w-60 h-60 mx-auto">
      {/* Outer turning orbital circle + dot */}
      <div
        className={`absolute inset-0 rounded-full border border-dashed border-[var(--border-strong)]/35 ${
          flying ? "animate-facdi-orbit-cw" : ""
        }`}
      >
        <span
          className="absolute top-3 right-8 w-3 h-3 rounded-full"
          style={{ backgroundColor: "var(--color-accent)" }}
          aria-hidden="true"
        />
      </div>

      {/* Inner counter-turning orbital circle + dot */}
      <div
        className={`absolute inset-6 rounded-full border border-[var(--border-strong)]/30 ${
          flying ? "animate-facdi-orbit-ccw" : ""
        }`}
      >
        <span
          className="absolute bottom-2 left-6 w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: "var(--color-primary)" }}
          aria-hidden="true"
        />
      </div>

      {/* Water/glass ripples on center arrival */}
      {flying && (
        <>
          <div
            className="absolute inset-8 rounded-full border-2 animate-facdi-ripple-1"
            style={{ borderColor: "var(--color-accent)" }}
          />
          <div
            className="absolute inset-8 rounded-full border-2 animate-facdi-ripple-2"
            style={{ borderColor: "var(--color-primary)" }}
          />
          <div
            className="absolute inset-8 rounded-full border-2 animate-facdi-ripple-3"
            style={{ borderColor: "var(--border-strong)" }}
          />
        </>
      )}

      {/* Center owl badge */}
      <div
        className={`relative flex items-center justify-center w-32 h-32 rounded-full border-2 border-[var(--border-strong)] ${
          flying ? "animate-facdi-owl-fly" : ""
        }`}
        style={{ backgroundColor: "var(--bg-canvas)" }}
      >
        <FacdiOwlIcon className="w-24 h-24" flying={flying} />
      </div>
    </div>
  );
}
