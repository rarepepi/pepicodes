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
  "press inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-sm border px-3.5 font-mono text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";
const PRIMARY_BUTTON = `${BUTTON} border-foreground/25 bg-muted hover:bg-foreground hover:text-background`;
const GHOST_BUTTON = `${BUTTON} bg-background/60 text-muted-foreground hover:border-foreground/25 active:border-foreground/25 hover:text-foreground active:text-foreground`;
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
    <h2 className="flex items-center gap-3 font-mono text-sm">
      <span>
        <span className="text-faint"># </span>
        <span className="font-semibold">{children}</span>
      </span>
      <span aria-hidden className="h-px flex-1 border-t border-dashed" />
      <span aria-hidden className="text-xs text-faint">
        {index}
      </span>
    </h2>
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
    <main id="top" className="scroll-mt-12">
      <section id="hero" className="relative overflow-hidden border-b">
        <AsciiField className="absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />
        <div className="relative mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-7">
            <p className="font-mono text-xs text-muted-foreground">
              <span className="text-faint">~</span> whoami
            </p>
            <h1 className="text-5xl font-semibold tracking-[-0.045em] [overflow-wrap:anywhere] sm:text-7xl">
              {DATA.name.toLowerCase()}
            </h1>
            <p className="sr-only">{DATA.description}</p>
            <div className={intro ? "boot-in" : undefined} style={boot(80, 8)}>
              <p className="mb-2 font-mono text-xs text-faint">
                software engineer, currently
              </p>
              <TypedPrompt phrases={DATA.prompts} />
            </div>
            <div
              className={`flex flex-wrap gap-2 pt-1 ${intro ? "boot-in" : ""}`}
              style={boot(200, 6)}
            >
              <a href="#projects" className={PRIMARY_BUTTON}>
                view projects <span aria-hidden>↓</span>
              </a>
              <a
                href={DATA.contact.social.GitHub.url}
                target="_blank"
                className={GHOST_BUTTON}
              >
                github <span aria-hidden>↗</span>
              </a>
              <a href={`mailto:${DATA.contact.email}`} className={GHOST_BUTTON}>
                email <span aria-hidden>↗</span>
              </a>
            </div>
          </div>

          <div
            className={`mx-auto w-full max-w-[22rem] overflow-hidden rounded-sm border bg-background/85 ${intro ? "boot-in" : ""}`}
            style={boot(140, 14)}
          >
            <div className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[11px] text-faint">
              <span>40.71°n 74.01°w</span>
              <span>drag to spin</span>
            </div>
            <HexGlobe className="aspect-square w-full" />
            <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-y-1.5 border-t border-dashed p-4 font-mono text-xs">
              <dt className="text-faint">based in</dt>
              <dd>{DATA.location.toLowerCase()}</dd>
              <dt className="text-faint">local time</dt>
              <dd>
                <LocalTime />
              </dd>
              {current && (
                <>
                  <dt className="text-faint">currently</dt>
                  <dd>
                    {current.title.toLowerCase()} @{" "}
                    <a
                      href={current.href}
                      target="_blank"
                      className={`underline decoration-border underline-offset-4 ${TEXT_LINK}`}
                    >
                      {current.company}
                    </a>
                  </dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-20 px-5 py-16 sm:space-y-24 sm:px-8 sm:py-20">
        <section id="about" className="scroll-mt-20 space-y-8">
          <SectionHeading index="01">about</SectionHeading>
          <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_15rem]">
            <div className="space-y-8">
              <div className="prose max-w-none text-pretty leading-7 text-foreground dark:prose-invert">
                <p>{DATA.summary}</p>
              </div>
              <div className="space-y-3">
                <p className="font-mono text-xs text-faint">favorite tools</p>
                <ul className="flex flex-wrap gap-1.5">
                  {DATA.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-xs [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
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
            <figure className="group h-fit overflow-hidden rounded-sm border bg-card">
              <figcaption className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[11px] text-faint">
                ~/me.jpeg
                <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline">
                  hover
                </span>
                <span className="[@media(hover:hover)_and_(pointer:fine)]:hidden">
                  hold
                </span>
              </figcaption>
              <AsciiImage
                src={DATA.avatarUrl}
                alt={DATA.name}
                className="aspect-[4/5] w-full"
              />
            </figure>
          </div>
        </section>

        <section id="work" className="scroll-mt-20 space-y-8">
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
                description={work.description}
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

        <section id="activity" className="scroll-mt-20 space-y-8">
          <SectionHeading index="03">activity</SectionHeading>
          <GitHubContributions />
        </section>

        <section id="projects" className="scroll-mt-20 space-y-8">
          <SectionHeading index="04">projects</SectionHeading>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DATA.projects.slice(0, 6).map((project) => (
              <ProjectCard
                href={project.href}
                key={`${project.title}-${project.dates}`}
                title={project.title}
                description={project.description}
                dates={project.dates}
                tags={project.technologies}
                image={project.image}
                video={project.video}
                links={project.links}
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

        <section id="blogs" className="scroll-mt-20 space-y-8">
          <SectionHeading index="05">writing</SectionHeading>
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
                  <span className="text-pretty font-medium decoration-border underline-offset-4 [overflow-wrap:anywhere] group-hover:underline group-active:underline">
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

        <section id="contact" className="scroll-mt-20 space-y-8">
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
            <div
              ref={contactRef}
              className={`space-y-4 p-5 font-mono text-[13px] sm:p-6 ${contactStage}`}
            >
              <p>
                <span className="text-faint">$</span> cat contact.txt
              </p>
              <p
                className="tty-line max-w-xl text-pretty leading-6 text-muted-foreground"
                style={line(1)}
              >
                Questions, collaborations, or just want to compare notes? My
                inbox is open.
              </p>
              <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-1.5">
                {CONTACT.map((row, index) => (
                  <div key={row.label} className="contents">
                    <dt className="tty-line text-faint" style={line(index + 2)}>
                      {row.label}
                    </dt>
                    <dd
                      className="tty-line [overflow-wrap:anywhere]"
                      style={line(index + 2)}
                    >
                      <a
                        href={row.href}
                        target={
                          row.href.startsWith("mailto:") ? undefined : "_blank"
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
          </div>
        </section>
      </div>

      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-6 font-mono text-xs text-faint sm:px-8">
          <p>
            © {new Date().getFullYear()} {DATA.name.toLowerCase()}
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
