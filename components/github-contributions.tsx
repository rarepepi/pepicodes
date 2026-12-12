"use client";

import {
  ContributionData,
  contributionYears,
  contributionsForYear,
  parseContributionData,
} from "@/lib/github-contributions";
import { useFixture } from "@/data/use-data";
import { count } from "@/lib/utils";
import { reducedMotion } from "@/lib/ascii";
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const USERNAME = "rarepepi";
const LEVELS = [
  "bg-muted",
  "bg-foreground/20",
  "bg-foreground/40",
  "bg-foreground/65",
  "bg-foreground",
];
const CARD = "rounded-sm border bg-card/40 p-4 sm:p-5";
// Before the numbers settle, each digit rolls for ROLL_MS, then they settle
// one at a time from the left.
const ROLL_MS = 150;
const SETTLE_MS = 70;

// The lawn prints in once per visit, the first time it is on screen. The data
// is kept so coming back to the page shows it straight away.
let cache: ContributionData | undefined;
let printed = false;

type Stage = "wait" | "print" | "done";

// Digits show as dots while waiting, then roll through random values and
// settle left to right. Screen readers only ever get the real text.
function Decode({ text, stage }: { text: string; stage: Stage }) {
  const [shown, setShown] = useState<string>();
  const [done, setDone] = useState(false);

  // A layout effect, so the first rolled frame replaces the dots before paint.
  useLayoutEffect(() => {
    if (stage !== "print") return;
    const still = reducedMotion();
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const settled = still
        ? Infinity
        : Math.floor((now - start - ROLL_MS) / SETTLE_MS) + 1;
      let digit = 0;
      setShown(
        text.replace(/\d/g, (d) =>
          digit++ < settled ? d : String(Math.floor(Math.random() * 10))
        )
      );
      if (digit > settled) raf = requestAnimationFrame(step);
      else setDone(true);
    };
    step(start);
    return () => cancelAnimationFrame(raf);
  }, [stage, text]);

  // Once settled, plain text again, so copying the header gets it once.
  if (stage === "done" || done) return text;
  return (
    <>
      <span aria-hidden>{shown ?? text.replace(/\d/g, "·")}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}

export function GitHubContributions() {
  const fixture = useFixture();
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [expanded, setExpanded] = useState(false);
  const [data, setData] = useState<ContributionData | null | undefined>(() =>
    fixture ? undefined : cache
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const [print] = useState(() => !printed);
  const [seen, setSeen] = useState(false);
  const stage: Stage = !print ? "done" : seen && data ? "print" : "wait";

  useEffect(() => {
    if (!print) return;
    // Start once a fifth of the card is on screen, like the ASCII images.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.2 }
    );
    observer.observe(cardRef.current!);
    return () => observer.disconnect();
  }, [print]);

  useEffect(() => {
    if (stage === "print") printed = true;
  }, [stage]);

  useEffect(() => {
    // Dev only: a ?data= fixture stands in for the API's answer.
    if (fixture) {
      const timer = setTimeout(() => setData(fixture.contributions), 400);
      return () => {
        clearTimeout(timer);
        setData(cache);
      };
    }
    if (cache) return;
    const controller = new AbortController();

    fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=all`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub contributions unavailable");
        return response.json();
      })
      .then((value) => {
        const parsed = parseContributionData(value);
        if (parsed) cache = parsed;
        setData(parsed);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setData(null);
      });

    return () => controller.abort();
  }, [fixture]);

  const header = (total: string, summary: string) => (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 font-mono">
      <p className="text-sm">
        <Decode text={total} stage={stage} />{" "}
        <span className="text-muted-foreground">
          public {total === "1" ? "contribution" : "contributions"}
        </span>
      </p>
      <p className="text-xs text-muted-foreground">
        <Decode text={summary} stage={stage} />
      </p>
    </div>
  );

  const legend = (
    <div className="mt-1 flex items-center justify-end gap-1 font-mono text-[10px] text-muted-foreground">
      <span>less</span>
      {LEVELS.map((level) => (
        <span key={level} className={`size-2.5 rounded-full ${level}`} />
      ))}
      <span>more</span>
    </div>
  );

  // Reserve the chart while loading, but collapse to a useful link on failure.
  if (data === null) {
    return (
      <div ref={cardRef} className={CARD}>
        <a
          href={`https://github.com/${USERNAME}`}
          target="_blank"
          className="font-mono text-sm underline decoration-border underline-offset-4 hover:decoration-current"
        >
          view @{USERNAME}’s contributions on GitHub ↗
        </a>
      </div>
    );
  }
  if (!data) {
    return (
      <div ref={cardRef} className={CARD}>
        <div aria-hidden>{header("00,000", "0 chapters · 00 years")}</div>
        <p className="h-36 font-mono text-xs text-faint">
          fetching contributions…
        </p>
        {legend}
      </div>
    );
  }

  const years = contributionYears(data).reverse();
  const total = Object.values(data.total).reduce(
    (sum, count) => sum + count,
    0
  );
  const currentYear = today.slice(0, 4);
  const eras = [
    {
      name: "Professional work",
      range: "2022—Present",
      years: years.filter((year) => Number(year) >= 2022),
    },
    {
      name: "NYU",
      range: "2018—2022",
      years: years.filter(
        (year) => Number(year) >= 2018 && Number(year) < 2022
      ),
    },
    {
      name: "High school",
      range: "2016—2018",
      years: years.filter((year) => Number(year) < 2018),
    },
  ].filter((era) => era.years.length > 0);

  return (
    <div ref={cardRef} className={`${CARD} lawn-${stage}`}>
      {header(
        total.toLocaleString(),
        `${count(eras.length, "chapter")} · ${count(years.length, "year")}`
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {years.length > 1 && (
          <button
            type="button"
            className="press min-h-10 rounded-sm border px-3 font-mono text-xs hover:bg-muted"
            aria-controls="contribution-history"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded
              ? "latest year only −"
              : `show all ${years.length} years +`}
          </button>
        )}
        {legend}
      </div>
      <div id="contribution-history">
        {(expanded ? eras : eras.slice(0, 1)).map((era) => {
          const eraTotal = era.years.reduce(
            (sum, year) => sum + data.total[year],
            0
          );

          return (
            <section
              key={era.name}
              className="grid gap-3 border-t border-dashed py-5 first:border-0 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,48rem)_minmax(10rem,1fr)] lg:gap-8"
            >
              <div className="relative border-l border-border pl-4 lg:order-2 lg:pl-6">
                <span className="absolute -left-1 top-1 size-2 rounded-full bg-foreground" />
                <div className="lg:sticky lg:top-20">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    {era.range}
                  </p>
                  <h3 className="mt-1 font-mono text-sm">
                    {era.name.toLowerCase()}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {count(eraTotal, "contribution")}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-dashed lg:order-1">
                {(expanded ? era.years : era.years.slice(0, 1)).map((year) => {
                  const isCurrent = year === currentYear;
                  const days = contributionsForYear(
                    data,
                    year,
                    isCurrent ? today : undefined
                  );

                  return (
                    <div
                      key={year}
                      className="grid gap-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-4"
                    >
                      <div className="flex items-baseline justify-between gap-3 font-mono text-xs sm:block">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium">{year}</span>
                          {isCurrent && (
                            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
                              YTD
                            </span>
                          )}
                        </div>
                        <span className="text-muted-foreground sm:mt-1 sm:block">
                          {data.total[year].toLocaleString()}
                        </span>
                      </div>
                      {/* Dots are sized from this column's width (cqw), so
                            a full 54-week year always fits beside the timeline. */}
                      <div className="[container-type:inline-size]">
                        <div
                          className="lawn-row grid w-max grid-flow-col grid-rows-7 gap-[min(3px,0.4cqw)] [grid-auto-columns:min(10px,1.4cqw)]"
                          style={
                            {
                              "--row": Math.min(years.indexOf(year), 5),
                            } as CSSProperties
                          }
                        >
                          {days.map((day, index) => (
                            <span
                              key={day.date}
                              title={`${day.date}: ${count(day.count, "contribution")}`}
                              className={`aspect-square w-full rounded-full ${LEVELS[day.level]}`}
                              style={
                                index === 0
                                  ? {
                                      gridRowStart:
                                        new Date(
                                          `${day.date}T00:00:00Z`
                                        ).getUTCDay() + 1,
                                    }
                                  : undefined
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
