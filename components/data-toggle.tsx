import { useNavigate, useRouterState } from "@tanstack/react-router";

const STATES = [
  ["demo", "Demo"],
  ["worst", "Worst case"],
  ["empty", "Empty"],
  ["one", "One"],
  ["huge", "1,000 rows"],
] as const;

// Dev-only switch between the real data and the fixtures in
// data/fixtures.ts. It's tooling, not part of the site, so it's deliberately
// plain and ignores the theme.
export function DataToggle() {
  const navigate = useNavigate();
  const current = useRouterState({
    select: (state) => (state.location.search as { data?: string }).data,
  });

  // Keep the portfolio unobstructed unless a fixture is requested.
  if (!current) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 12,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1000,
        display: "flex",
        gap: 2,
        padding: 3,
        borderRadius: 999,
        background: "#d4d4d4",
        boxShadow: "0 1px 6px rgb(0 0 0 / 0.25)",
        font: "500 11px/1 system-ui, sans-serif",
        whiteSpace: "nowrap",
      }}
    >
      {STATES.map(([key, label]) => {
        const active = (current ?? "demo") === key;
        // Keep the portfolio unobstructed unless a fixture is requested.
        if (!current) return null;

        return (
          <button
            key={key}
            type="button"
            onClick={() =>
              navigate({
                to: ".",
                search: { data: key } as never,
                hash: (hash) => hash ?? "",
                replace: true,
                resetScroll: false,
              })
            }
            style={{
              padding: "6px 9px",
              borderRadius: 999,
              border: 0,
              cursor: "pointer",
              background: active ? "#fff" : "transparent",
              color: active ? "#111" : "#444",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
