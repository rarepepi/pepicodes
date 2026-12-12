import { AsciiField } from "@/components/ascii-field";
import { AsciiImage } from "@/components/ascii-image";
import { GitHubContributions } from "@/components/github-contributions";
import { HexGlobe } from "@/components/hex-globe";
import { LocalTime } from "@/components/local-time";
import { ProjectCard } from "@/components/project-card";
import { ResumeCard } from "@/components/resume-card";
import { TypedPrompt } from "@/components/typed-prompt";
import { useData } from "@/data/use-data";
import { count } from "@/lib/utils";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

export const Route = createFileRoute("/")({
  component: Page,
});

const BUTTON =
  "press inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border px-2 font-mono text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-[360px]:px-3 sm:gap-2 sm:px-3.5 sm:text-[13px]";
const SECONDARY_BUTTON = `${BUTTON} bg-background/75 text-muted-foreground hover:border-foreground/30 hover:text-foreground active:text-foreground`;
const TEXT_LINK =
  "rounded-sm transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

function SectionHeading({
  index,
  children,
}: {
  index: string;
  children: string;
}) {
  return (
    <div className="flex items-center gap-4 font-mono">
      <h2 className="flex items-baseline gap-2 text-[15px] font-semibold">
        <span aria-hidden className="font-normal text-faint">
          #
        </span>
        {children}
      </h2>
      <span
        aria-hidden
        className="min-w-3 flex-1 border-t border-dashed border-foreground/20"
      />
      <span aria-hidden className="text-xs text-faint">
        {index}
      </span>
    </div>
  );
}

// "https://www.x.com/rarepepi" -> "x.com/rarepepi", "/resume.pdf" -> "resume.pdf"
function displayUrl(url: string) {
  return url
    .replace(/^(https?:\/\/|mailto:)/, "")
    .replace(/^(www\.|\/)/, "")
    .replace(/\/$/, "");
}

// The hero entrance plays once per visit, not on every client-side
// navigation back to the home page.
let introPlayed = false;
let contactPrinted = false;

function boot(delay: number, rise: number) {
  return {
    "--boot-delay": `${delay}ms`,
    "--boot-rise": `${rise}px`,
  } as CSSProperties;
}

function line(index: number) {
  return { "--line": index } as CSSProperties;
}

// The contact card's output prints once per visit, the first time it is on
// screen. If it is already on screen when the page loads, it just shows.
function usePrintOnView() {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<"" | "tty-wait" | "tty-print">("");

  useEffect(() => {
    const element = ref.current!;
    if (contactPrinted) return;
    if (element.getBoundingClientRect().top < window.innerHeight) {
      contactPrinted = true;
      return;
    }
    setStage("tty-wait");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        contactPrinted = true;
        setStage("tty-print");
      },
      { threshold: 0.2 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, stage] as const;
}

function Page() {
  const DATA = useData();
  const CONTACT = [
    ...Object.values(DATA.contact.social).map((social) => ({
      label: social.name.toLowerCase(),
      href: social.url,
    })),
    { label: "résumé", href: "/resume.pdf" },
  ];
  const current = DATA.work.at(0);
  const [year] = useState(() => new Date().getFullYear());
  const [showPhoto, setShowPhoto] = useState(false);
  const [intro] = useState(() => !introPlayed);
  useEffect(() => {
    introPlayed = true;
  }, []);
  const [contactRef, contactStage] = usePrintOnView();
  // The broader-experience logos load once the page has, so they stay out of
  // the HTML and the entry bundle and don't compete with the first paint.
  // Each item already holds its logo's space, so nothing shifts.
  const [skillIcons, setSkillIcons] = useState<Record<string, ReactNode>>();
  useEffect(() => {
    const load = () =>
      import("@/components/skill-icons").then((module) =>
        setSkillIcons(module.SKILL_ICONS)
      );
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, []);

  return (
    <main id="top" className="scroll-mt-16">
      <section id="hero" className="relative overflow-hidden border-b">
        <AsciiField className="pointer-events-none absolute inset-0 size-full opacity-55 md:opacity-70 [mask-image:linear-gradient(to_bottom,black_65%,transparent)]" />
        <div className="shell relative pt-10 sm:pt-12 md:py-[clamp(4rem,8vw,5.75rem)]">
          <div className="relative z-10 space-y-6 md:w-[49%]">
            <p className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-muted-foreground">
              <span aria-hidden className="size-1.5 bg-foreground" />
              {DATA.location.toLowerCase()}
              <span aria-hidden className="text-faint">
                /
              </span>
              <LocalTime />
            </p>
            <h1 className="text-balance text-[clamp(2.5rem,12vw,4.5rem)] font-semibold lowercase leading-[1.04] tracking-[-0.05em] [word-spacing:0.04em] [overflow-wrap:anywhere] md:text-[clamp(3.25rem,6.6vw,4.5rem)]">
              {DATA.name}
            </h1>
            <div className={intro ? "boot-in" : undefined} style={boot(80, 8)}>
              <p className="mb-2 font-mono text-[13px] text-muted-foreground [overflow-wrap:anywhere]">
                {current ? (
                  <>
                    {current.title.toLowerCase()} @{" "}
                    <a
                      href={current.href}
                      target="_blank"
                      className={`text-foreground underline decoration-foreground/30 underline-offset-4 ${TEXT_LINK}`}
                    >
                      {current.company}
                    </a>
                  </>
                ) : (
                  "software engineer"
                )}
              </p>
              <p className="sr-only">{DATA.description}</p>
              {DATA.prompts.length > 0 && (
                <TypedPrompt phrases={DATA.prompts} />
              )}
            </div>
            <div
              className={`flex flex-wrap items-center gap-2 pt-1 ${intro ? "boot-in" : ""}`}
              style={boot(200, 6)}
            >
              <a
                href="#projects"
                className={`${BUTTON} border-foreground/25 bg-muted hover:border-foreground/50 hover:bg-foreground/15 active:bg-foreground/20`}
              >
                projects <span aria-hidden>↓</span>
              </a>
              <a
                href={DATA.contact.social.GitHub.url}
                target="_blank"
                className={SECONDARY_BUTTON}
              >
                github <span aria-hidden>↗</span>
              </a>
              <a
                href={`mailto:${DATA.contact.email}`}
                className={SECONDARY_BUTTON}
              >
                email <span aria-hidden>↗</span>
              </a>
            </div>
          </div>
          <figure className="relative left-1/2 mt-4 aspect-[720/430] w-[min(132vw,36rem)] -translate-x-1/2 md:absolute md:bottom-0 md:left-[41%] md:mt-0 md:w-[66%] md:translate-x-0">
            <div
              className={`absolute inset-0 ${intro ? "boot-in" : ""}`}
              style={boot(140, 14)}
            >
              <HexGlobe className="absolute left-[20%] top-[4%] aspect-[6/5] w-[46%]" />
              <img
                src="/covers/east-river.svg"
                alt=""
                width={720}
                height={430}
                className="pointer-events-none absolute inset-0 size-full invert dark:invert-0"
              />
            </div>
          </figure>
        </div>
      </section>

      <div className="shell space-y-16 pb-16 pt-10 sm:space-y-20 sm:pt-12">
        <section id="about" className="scroll-mt-24 space-y-7">
          <SectionHeading index="01">about</SectionHeading>
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_13.5rem] lg:gap-16">
            <div className="min-w-0 space-y-6">
              <p className="max-w-[70ch] text-pretty text-base leading-7">
                {DATA.summary}
              </p>
              <div className="space-y-3">
                <p className="font-mono text-xs text-faint">favorite tools</p>
                <ul
                  aria-label="Favorite tools"
                  className="flex flex-wrap gap-1.5"
                >
                  {DATA.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 rounded-sm border bg-card/40 px-2 py-1 font-mono text-xs [overflow-wrap:anywhere] [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
                    >
                      {skill.icon}
                      {skill.name.toLowerCase()}
                    </li>
                  ))}
                </ul>
              </div>
              <details className="experience-details">
                <summary className="w-fit cursor-pointer font-mono text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground">
                  ls ./broader-experience
                </summary>
                <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {DATA.skillGroups.map((group) => (
                    <div key={group.name} className="space-y-2">
                      <h3 className="font-mono text-xs text-faint">
                        {group.name.toLowerCase()}/
                      </h3>
                      {/* Each item's padding holds its logo's space (14px
                          and an 8px gap), so the HTML carries no empty slots. */}
                      <ul className="space-y-1 font-mono text-xs text-muted-foreground *:relative *:pl-[22px]">
                        {group.skills.map((skill) => (
                          <li key={skill.name}>
                            {skillIcons && (
                              <span
                                aria-hidden
                                className="absolute inset-y-0 left-0 my-auto flex size-3.5 [&_svg]:size-full"
                              >
                                {skillIcons[skill.name]}
                              </span>
                            )}
                            {skill.name.toLowerCase()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            </div>
            <figure className="mx-auto h-fit w-full max-w-[13.5rem] overflow-hidden rounded-sm border bg-card">
              <figcaption className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[11px] text-faint">
                ~/me.jpeg
                <button
                  type="button"
                  onClick={() => setShowPhoto(!showPhoto)}
                  className="min-h-6 text-foreground hover:underline"
                  aria-controls="portrait"
                >
                  {showPhoto ? "show ascii" : "show photo"}
                </button>
              </figcaption>
              <div id="portrait" className="group" data-photo={showPhoto}>
                <AsciiImage
                  src={DATA.avatarUrl}
                  alt={DATA.name}
                  className="aspect-[4/5] w-full"
                />
              </div>
            </figure>
          </div>
        </section>

        <section id="work" className="scroll-mt-24 space-y-4">
          <SectionHeading index="02">experience</SectionHeading>
          <div className="divide-y divide-dashed">
            {DATA.work.map((work) => (
              <ResumeCard
                key={`${work.company}-${work.start}`}
                logoUrl={work.logoUrl}
                altText={work.company}
                title={work.company}
                subtitle={work.title}
                href={work.href}
                badges={work.badges}
                period={`${work.start} — ${work.end ?? "Present"}`}
              />
            ))}
          </div>
          <div className="grid gap-8 pt-2 sm:grid-cols-2">
            <div id="education" className="scroll-mt-20 space-y-2">
              <h3 className="font-mono text-xs text-faint">education/</h3>
              {DATA.education.map((education) => (
                <ResumeCard
                  key={education.school}
                  href={education.href}
                  logoUrl={education.logoUrl}
                  altText={education.school}
                  title={education.school}
                  subtitle={education.degree}
                  period={`${education.start} — ${education.end}`}
                />
              ))}
            </div>
            <div id="publication" className="scroll-mt-20 space-y-2">
              <h3 className="font-mono text-xs text-faint">publication/</h3>
              {DATA.publication.map((publication) => (
                <ResumeCard
                  key={publication.title}
                  href={publication.href}
                  logoUrl={publication.logoUrl}
                  altText={publication.title}
                  title={publication.title}
                  subtitle={publication.topics}
                  period={publication.date}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="scroll-mt-24 space-y-6">
          <SectionHeading index="03">projects</SectionHeading>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DATA.projects.slice(0, 6).map((project) => (
              <ProjectCard
                key={`${project.title}-${project.dates}`}
                {...project}
                image={project.cover}
                tags={project.technologies}
                ascii={false}
                compact
                priority={false}
              />
            ))}
          </div>
          <Link
            to="/projects"
            className={`ml-auto flex w-fit font-mono text-[13px] text-muted-foreground ${TEXT_LINK}`}
          >
            all {count(DATA.projects.length, "project")} →
          </Link>
        </section>

        <section id="blogs" className="scroll-mt-24 space-y-4">
          <SectionHeading index="04">writing</SectionHeading>
          <ul className="divide-y divide-dashed">
            {DATA.blog.map((blog) => (
              <li key={blog.slug}>
                <Link
                  to="/blog/$slug"
                  params={{ slug: blog.slug }}
                  className="group grid items-baseline gap-1 py-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:gap-6"
                >
                  <time className="font-mono text-xs text-faint">
                    {blog.publishedAt}
                  </time>
                  <span className="text-pretty text-base font-medium tracking-tight decoration-border underline-offset-4 [overflow-wrap:anywhere] group-hover:underline group-active:underline">
                    {blog.title}
                  </span>
                  <span
                    aria-hidden
                    className="hidden font-mono text-sm text-faint transition-[color,transform] duration-150 [transition-timing-function:ease,var(--ease-out)] group-hover:translate-x-0.5 group-hover:text-foreground group-active:text-foreground sm:block"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="activity" className="scroll-mt-24 space-y-6">
          <SectionHeading index="05">activity</SectionHeading>
          <GitHubContributions />
        </section>

        <section id="contact" className="scroll-mt-24 space-y-6">
          <SectionHeading index="06">contact</SectionHeading>
          <div className="overflow-hidden rounded-sm border bg-card">
            <div className="flex items-center gap-1.5 border-b px-3 py-2">
              <span className="size-2 rounded-full bg-border" />
              <span className="size-2 rounded-full bg-border" />
              <span className="size-2 rounded-full bg-border" />
              <span className="ml-2 font-mono text-[11px] text-faint">
                pepi@nyc: ~
              </span>
            </div>
            <div className="relative">
              <div
                ref={contactRef}
                className={`space-y-4 p-5 font-mono text-[13px] sm:p-7 lg:w-3/5 ${contactStage}`}
              >
                <p>
                  <span className="text-faint">$</span> cat contact.txt
                </p>
                <p
                  className="tty-line max-w-[52ch] text-pretty leading-6 text-muted-foreground"
                  style={line(1)}
                >
                  Questions, collaborations, or just want to compare notes? My
                  inbox is open.
                </p>
                <dl className="grid gap-y-1 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-y-2">
                  {CONTACT.map((row, index) => (
                    <div key={row.label} className="contents">
                      <dt
                        className="tty-line mt-2 text-faint sm:mt-0"
                        style={line(index + 2)}
                      >
                        {row.label}
                      </dt>
                      <dd
                        className="tty-line [overflow-wrap:anywhere]"
                        style={line(index + 2)}
                      >
                        <a
                          href={row.href}
                          target={
                            row.href.startsWith("mailto:")
                              ? undefined
                              : "_blank"
                          }
                          className={`underline decoration-border underline-offset-4 ${TEXT_LINK}`}
                        >
                          {displayUrl(row.href)}
                        </a>
                      </dd>
                    </div>
                  ))}
                </dl>
                <p
                  aria-hidden
                  className="tty-line"
                  style={line(CONTACT.length + 2)}
                >
                  <span className="text-faint">$</span>{" "}
                  <span className="inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-blink bg-foreground motion-reduce:animate-none" />
                </p>
              </div>
              <img
                src="/covers/nyc.svg"
                alt=""
                loading="lazy"
                width={480}
                height={240}
                className="pointer-events-none ml-auto -mt-8 w-[85%] max-w-80 opacity-80 invert lg:absolute lg:bottom-0 lg:right-0 lg:mt-0 lg:w-[45%] lg:max-w-none dark:invert-0"
              />
            </div>
          </div>
        </section>
      </div>

      <footer className="border-t">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-6 font-mono text-xs text-faint">
          <p>
            © {year} {DATA.name.toLowerCase()}
          </p>
          <div className="flex gap-5">
            <a
              href="https://github.com/rarepepi/pepicodes"
              target="_blank"
              className={TEXT_LINK}
            >
              source ↗
            </a>
            <a href="#top" className={TEXT_LINK}>
              top ↑
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
