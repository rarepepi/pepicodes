// Dev-only data for checking the UI against hard cases. Pick one with
// ?data=worst|empty|one|huge (see data/use-data.ts and the switch at the
// bottom of every page in dev). Production never renders these.
//
// Every value is something a real résumé, post or API response could hold.
import type {
  Contribution,
  ContributionData,
} from "@/lib/github-contributions";
import { DATA } from "./resume";

type Resume = typeof DATA;

type Post = {
  slug: string;
  metadata: {
    title: string;
    publishedAt: string;
    summary: string;
    image?: string;
  };
};

export type Fixture = {
  resume: Resume;
  posts: Post[];
  // null is the API failing.
  contributions: ContributionData | null;
};

// Everything is built on first use, inside a function, so the module has no
// top-level work and production builds drop it.
let fixtures: Partial<Record<string, Fixture>> | undefined;

export function getFixtures() {
  return (fixtures ??= build());
}

function build(): Partial<Record<string, Fixture>> {
  const ICON = DATA.skills[0].icon;

  const LONG_URL =
    "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved";

  const PASTED_DESCRIPTION = [
    "Started as a weekend experiment to see whether a GPU could brute-force vanity addresses faster than the CPU tools everyone was using, and turned into the most-used thing I have ever shipped.",
    "The generator runs OpenCL kernels on whatever card is available, falls back to a multi-threaded CPU path, and streams matches to the browser over a WebSocket so nobody has to keep a terminal open. Private keys never leave the machine that generated them.",
    "Along the way it picked up case-insensitive matching, suffix and infix patterns, a difficulty estimator that tells you how long a pattern will take before you start, and a queue so several people can share one rented GPU without stepping on each other.",
    `The original fork lives at ${LONG_URL} and the write-up about the kernel tuning is linked below.`,
    "Most of the work in the last year has been on reliability: resuming long searches after a crash, rate-limiting the public instance, and keeping the bill predictable when a pattern goes viral on crypto Twitter and a few thousand people try it at once.",
  ].join("\n\n");

  const POST_TITLE_LONG =
    "Reading the Ethereum Yellow Paper, Appendix H: eth_getTransactionReceipt, EIP-1559 Base Fees, and Why Gas Accounting Is Harder Than It Looks";

  function lawn(years: number[], count: (day: number) => number) {
    const total: Record<string, number> = {};
    const contributions: Contribution[] = [];
    for (const year of years) {
      total[year] = 0;
      for (
        let time = Date.UTC(year, 0, 1);
        time < Date.UTC(year + 1, 0, 1);
        time += 86_400_000
      ) {
        const value = count(contributions.length);
        total[year] += value;
        contributions.push({
          date: new Date(time).toISOString().slice(0, 10),
          count: value,
          level: Math.min(4, Math.ceil(value / 12)),
        });
      }
    }
    return { total, contributions } satisfies ContributionData;
  }

  const worstResume = {
    ...DATA,
    name: "Aleksandra Wiśniewska-Kowalczyk",
    description:
      "Senior product design engineer working on platform infrastructure, verifiable compute, payments and the developer tools around them.",
    prompts: [
      "rewriting the settlement engine in rust",
      "shipping verifiable compute to 1,284 validators",
      "ai",
    ],
    location: "Kraków, Poland",
    skills: [
      ...DATA.skills,
      { name: "Cloudflare Workers + Durable Objects", icon: ICON },
      { name: "Go", icon: ICON },
      { name: "Amazon Web Services (AWS)", icon: ICON },
    ],
    skillGroups: [
      {
        name: "Observability, analytics & experimentation platforms",
        skills: DATA.skillGroups
          .flatMap((group): object[] => [...group.skills])
          .slice(0, 24),
      },
      { name: "Hardware", skills: [] },
      ...DATA.skillGroups.slice(0, 2),
    ],
    blog: [
      {
        title: POST_TITLE_LONG,
        summary: "",
        slug: "2025-12-31-reading-the-ethereum-yellow-paper-appendix-h-eth-gettransactionreceipt",
        publishedAt: "September 30th, 2025",
      },
      {
        title: "useSyncExternalStoreWithSelector, explained",
        summary: "",
        slug: "2025-06-14",
        publishedAt: "Jun 14th, 2025",
      },
      {
        title: "Hi",
        summary: "",
        slug: "2025-01-01",
        publishedAt: "Jan 1st, 2025",
      },
    ],
    contact: {
      email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
      social: {
        GitHub: {
          ...DATA.contact.social.GitHub,
          url: "https://github.com/thisisaverylongusernamethatisallowed",
        },
        LinkedIn: {
          ...DATA.contact.social.LinkedIn,
          url: "https://www.linkedin.com/in/aleksandra-wisniewska-kowalczyk-9f8e7d6c5b4a/",
        },
        X: { ...DATA.contact.social.X, url: "https://x.com/a" },
        email: {
          ...DATA.contact.social.email,
          url: "mailto:bartholomew.fitzgerald@northwind-industries-holdings.example.com",
        },
      },
    },
    work: [
      {
        company: "Northwind Industries Holdings",
        href: undefined,
        badges: ["Contract", "Remote", "Part-time"],
        location: "Kraków, Poland",
        title: "Senior Product Design Engineer, Platform Infrastructure",
        logoUrl: "/work/northwind.png",
        start: "September 2024",
        end: undefined,
        description: PASTED_DESCRIPTION,
      },
      {
        company: "infrastructure.example.com",
        href: "https://infrastructure.example.com",
        badges: [],
        location: "New York, NY",
        title: "Founding Engineer",
        logoUrl: "/work/daos.png",
        start: "Dec 2023",
        end: "Aug 2024",
        description: "",
      },
      {
        company: "Blockchains",
        href: "https://blockchains.com",
        badges: [],
        location: "New York, NY",
        title: "Staff Software Engineer",
        logoUrl: "/work/blockchains.jpeg",
        start: "Apr 2023",
        end: "Dec 2023",
        description: "",
      },
      {
        company: "Blockchains",
        href: "https://blockchains.com",
        badges: [],
        location: "New York, NY",
        title: "Senior Software Engineer",
        logoUrl: "/work/blockchains.jpeg",
        start: "Aug 2022",
        end: "Apr 2023",
        description: "",
      },
      {
        company: "X",
        href: "https://x.example.com",
        badges: [],
        location: "Hà Nội, Việt Nam",
        title: "Kỹ sư phần mềm (Đặng Thị Ngọc Hân's team)",
        logoUrl: "/work/x.png",
        start: "Jun 2021",
        end: "Jun 2021",
        description: "",
      },
    ],
    education: [
      {
        school: "New York University Tandon School of Engineering",
        href: undefined,
        degree:
          "B.S. Computer Science and Mathematics, minor in Economics and Philosophy",
        logoUrl: "/nyu-tandon.png",
        start: "Aug 2018",
        end: "May 2022",
      },
    ],
    publication: [
      {
        ...DATA.publication[0],
        title:
          "Coins, Covid, Keynes and K-Shaped Recovery: Stablecoin Liquidity Under Monetary Stress in Emerging Markets",
        topics:
          "Springer, Berlin, Heidelberg - Financial Cryptography and Data Security: FC 2021 International Workshops, CoDecFin, DeFi, VOTING, and WTSC",
      },
    ],
    projects: [
      {
        title: "Solana Vanity Address Generator (GPU-accelerated)",
        href: "https://solanavanityaddress.example.com",
        dates: "March 2025 - Present",
        active: true,
        description: PASTED_DESCRIPTION,
        technologies: [
          "Next.js",
          "Python",
          "OpenCL",
          "CUDA",
          "Rust",
          "WebSockets",
          "Cloudflare Durable Objects",
          "PostgreSQL",
          "Redis",
          "Docker",
          "github-contributions-api.jogruber.de",
          "Solana Web3.js",
        ],
        links: [
          { type: "Website", href: "https://example.com/vanity" },
          { type: "Source", href: "https://example.com/vanity/src" },
          { type: "iOS App", href: "https://example.com/vanity/ios" },
          {
            type: "Kernel tuning write-up",
            href: "https://example.com/vanity/write-up",
          },
        ],
        image: "/projects/solanavanity.png",
        cover: "/covers/solana-vanity.webp",
        illustration: "/covers/solana-vanity.svg",
        video: "",
      },
      {
        title: "northwind-industries-holdings.example.com",
        href: undefined,
        dates: "Jan 2025 - Jan 2025",
        active: true,
        description: "Internal tooling. Screenshot pending legal review.",
        technologies: ["Typescript"],
        links: [],
        image: "/projects/northwind.png",
        cover: "/covers/northwind.webp",
        illustration: "/covers/northwind.svg",
        video: "",
      },
      {
        title: "Jo",
        href: "https://jo.example.com",
        dates: "",
        active: true,
        description: "",
        technologies: [],
        links: [],
        image: "",
        cover: "",
        illustration: "",
        video: "",
      },
      {
        title: "Portfolio",
        href: "https://example.com/portfolio",
        dates: "Dec 2026 - Present",
        active: true,
        description: "This site, v2: a monochrome terminal.",
        technologies: ["TanStack Start", "Cloudflare Workers"],
        links: [{ type: "Source", href: "https://example.com/portfolio/src" }],
        image: "/projects/modality.png",
        cover: "/covers/modality.webp",
        illustration: "/covers/modality.svg",
        video: "/projects/portfolio-demo.mp4",
      },
      {
        title: "Portfolio",
        href: "https://example.com/portfolio-v1",
        dates: "Aug 2024 - Dec 2026",
        active: true,
        description: "This site, v1: Next.js and Magic UI.",
        technologies: ["Next.js", "Magic UI"],
        links: [
          {
            type: "Source",
            href: "https://example.com/portfolio-v1/src",
          },
        ],
        image: "/projects/arbx.png",
        cover: "/covers/arbx.webp",
        illustration: "/covers/arbx.svg",
        video: "",
      },
      ...DATA.projects.slice(1, 4),
    ],
  } as unknown as Resume;

  const worstPosts: Post[] = [
    {
      slug: worstResume.blog[0].slug,
      metadata: {
        title: POST_TITLE_LONG,
        // Written in California late on New Year's Eve.
        publishedAt: "2025-12-31T23:30:00-08:00",
        summary: PASTED_DESCRIPTION,
      },
    },
    {
      slug: "2025-06-14",
      metadata: {
        title: "useSyncExternalStoreWithSelector, explained",
        publishedAt: "2025-06-14",
        summary: "",
      },
    },
    {
      slug: "2025-01-01",
      metadata: { title: "Hi", publishedAt: "2025-01-01", summary: "Hello." },
    },
  ];

  const HUGE = 1284;

  function many<T extends object>(
    items: readonly T[],
    length: number,
    rename: (item: T, i: number) => object
  ) {
    return Array.from({ length }, (_, i) => rename(items[i % items.length], i));
  }

  const empty: Fixture = {
    resume: {
      ...DATA,
      prompts: [],
      skills: [],
      skillGroups: [],
      blog: [],
      work: [],
      education: [],
      publication: [],
      projects: [],
    } as unknown as Resume,
    posts: [],
    // A brand-new account: one year, no contributions.
    contributions: lawn([2026], () => 0),
  };

  const one: Fixture = {
    resume: {
      ...DATA,
      prompts: DATA.prompts.slice(0, 1),
      skills: DATA.skills.slice(0, 1),
      skillGroups: [
        {
          ...DATA.skillGroups[0],
          skills: DATA.skillGroups[0].skills.slice(0, 1),
        },
      ],
      blog: DATA.blog.slice(0, 1),
      work: DATA.work.slice(0, 1),
      education: DATA.education.slice(0, 1),
      publication: DATA.publication.slice(0, 1),
      projects: DATA.projects.slice(0, 1),
    } as unknown as Resume,
    posts: worstPosts.slice(2),
    contributions: lawn([2026], (day) => (day === 40 ? 1 : 0)),
  };

  const huge: Fixture = {
    resume: {
      ...DATA,
      blog: many(DATA.blog, HUGE, (blog, i) => ({
        ...blog,
        slug: `${blog.slug}-${i}`,
      })),
      work: many(DATA.work, 40, (work, i) => ({
        ...work,
        company: `${work.company} ${i + 1}`,
      })),
      projects: many(DATA.projects, HUGE, (project, i) => ({
        ...project,
        title: `${project.title} ${i + 1}`,
      })),
    } as unknown as Resume,
    posts: Array.from({ length: HUGE }, (_, i) => ({
      ...worstPosts[1 + (i % 2)],
      slug: `post-${i}`,
    })),
    contributions: lawn(
      Array.from({ length: 12 }, (_, i) => 2015 + i),
      (day) => (day * 7919) % 97
    ),
  };

  return {
    worst: { resume: worstResume, posts: worstPosts, contributions: null },
    empty,
    one,
    huge,
  };
}
