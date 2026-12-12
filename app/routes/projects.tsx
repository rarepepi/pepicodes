import { Search, Terminal } from "lucide-react";
import { useState } from "react";
import { ProjectCard } from "@/components/project-card";
import { DATA } from "@/data/resume";
import { useData } from "@/data/use-data";
import { count } from "@/lib/utils";
import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: `Projects | ${DATA.name}` },
      {
        name: "description",
        content:
          "A collection of side projects, open-source contributions, and experiments.",
      },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const DATA = useData();
  const [query, setQuery] = useState("");
  const [ascii, setAscii] = useState(false);
  const term = query.trim().toLowerCase();
  const results = DATA.projects.filter((project) =>
    [project.title, project.description, ...project.technologies].some(
      (value) => value.toLowerCase().includes(term)
    )
  );

  return (
    <main className="shell pb-20 pt-8 sm:pt-12">
      <Link
        to="/"
        className="rounded-sm font-mono text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        ← cd ~
      </Link>

      <header className="pb-7 pt-8 sm:pt-10">
        <h1 className="text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          projects
        </h1>
        <p className="mt-5 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
          Side projects, experiments, and open-source contributions across AI,
          crypto, infrastructure, and consumer products.
        </p>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-dashed pb-6">
        <label className="flex min-h-11 w-full items-center gap-3 rounded-sm border bg-card px-3 focus-within:ring-1 focus-within:ring-ring sm:max-w-sm">
          <Search size={17} aria-hidden className="shrink-0 text-faint" />
          <input
            type="search"
            aria-label="Search projects and technologies"
            placeholder="search projects or tools"
            className="min-w-0 flex-1 bg-transparent font-mono text-base placeholder:text-faint focus-visible:outline-none sm:text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button
          type="button"
          aria-pressed={ascii}
          onClick={() => setAscii(!ascii)}
          className="press flex min-h-10 items-center gap-2 rounded-sm border px-3 font-mono text-xs hover:border-foreground/40 aria-pressed:bg-foreground aria-pressed:text-background"
        >
          <Terminal aria-hidden size={16} /> live ascii
        </button>
        <output className="font-mono text-xs text-muted-foreground sm:ml-auto">
          {count(results.length, "project")}
        </output>
      </div>
      {ascii && (
        <p className="mt-5 font-mono text-xs text-muted-foreground">
          <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline">
            hover or focus a project
          </span>
          <span className="[@media(hover:hover)_and_(pointer:fine)]:hidden">
            press and hold
          </span>{" "}
          to reveal the original illustration
        </p>
      )}
      {results.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-lg">No projects found.</p>
          {query && (
            <button
              type="button"
              className="mt-4 font-mono text-sm underline underline-offset-4"
              onClick={() => setQuery("")}
            >
              clear search
            </button>
          )}
        </div>
      )}

      <section
        aria-label="All projects"
        className="grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {results.map((project, index) => (
          <ProjectCard
            href={project.href}
            key={`${project.title}-${project.dates}`}
            title={project.title}
            description={project.description}
            dates={project.dates}
            tags={project.technologies}
            image={ascii ? project.illustration : project.cover}
            video={project.video}
            // The first row, three cards at its widest.
            priority={index < 3}
            ascii={ascii}
            compact={false}
            links={project.links}
          />
        ))}
      </section>
    </main>
  );
}
