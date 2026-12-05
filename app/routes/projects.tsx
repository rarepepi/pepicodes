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

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Link
        to="/"
        className="rounded-sm font-mono text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        ← cd ~
      </Link>

      <header className="border-b border-dashed pb-10 pt-10 sm:pb-14 sm:pt-14">
        <p className="font-mono text-xs">
          <span className="text-faint"># </span>archive
        </p>
        <h1 className="mt-4 text-balance text-5xl font-semibold tracking-[-0.045em] sm:text-7xl">
          projects
        </h1>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Side projects, experiments, and open-source contributions across AI,
            crypto, infrastructure, and consumer products.
          </p>
          <p className="shrink-0 font-mono text-xs text-faint">
            {count(
              DATA.projects.length,
              "project & contribution",
              "projects & contributions"
            )}
          </p>
        </div>
      </header>

      <section
        aria-label="All projects"
        className="grid grid-cols-1 gap-4 py-10 sm:grid-cols-2 sm:py-14 lg:grid-cols-3"
      >
        {DATA.projects.map((project, index) => (
          <ProjectCard
            href={project.href}
            key={`${project.title}-${project.dates}`}
            title={project.title}
            description={project.description}
            dates={project.dates}
            tags={project.technologies}
            image={project.image}
            video={project.video}
            // The first row, three cards at its widest.
            priority={index < 3}
            links={project.links}
          />
        ))}
      </section>
    </main>
  );
}
