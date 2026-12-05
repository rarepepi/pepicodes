import { useRouterState } from "@tanstack/react-router";
import { getFixtures } from "./fixtures";
import { DATA } from "./resume";

// In dev, ?data=worst|empty|one|huge swaps in a fixture from data/fixtures.ts.
// Production always gets the real data.
export function useFixture() {
  const name = useRouterState({
    select: (state) => (state.location.search as { data?: string }).data,
  });
  return import.meta.env.DEV && name ? getFixtures()[name] : undefined;
}

export function useData() {
  return useFixture()?.resume ?? DATA;
}
