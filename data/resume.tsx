import { DiRedis } from "react-icons/di";
import {
  SiBun,
  SiClickhouse,
  SiDocker,
  SiPostgresql,
  SiReact,
} from "react-icons/si";
import {
  TbBrandReactNative,
  TbBrandRust,
  TbBrandTypescript,
} from "react-icons/tb";
import { Icons } from "../components/icons";

export const DATA = {
  name: "Pepi Martinez",
  initials: "PM",
  url: "https://pepi.codes",
  location: "New York, NY",
  locationLink: "https://www.google.com/maps/place/newyorkcity",
  description:
    "Software engineer building verifiable systems, crypto infra, and AI consumer products.",
  // Typed out one after another in the hero's shell prompt.
  prompts: [
    "building verifiable systems",
    "shipping crypto infra",
    "making ai consumer products",
  ],
  summary:
    "At 5, I connected to dial-up internet and became fascinated with computers. By 9, I built my first computer to play video games. At 13, I started writing malware, finding joy in outsmarting antivirus software. At 15, I shifted my focus to full-stack web apps. By 16, I bought my first Bitcoin, discovering a passion for decentralized permissionless networks and I haven't looked back since.",
  avatarUrl: "/me.jpeg",
  skills: [
    { name: "Typescript", icon: <TbBrandTypescript size={24} /> },
    { name: "Rust", icon: <TbBrandRust size={24} /> },
    { name: "Bun", icon: <SiBun size={24} /> },
    { name: "React", icon: <SiReact size={24} /> },
    { name: "React Native", icon: <TbBrandReactNative size={24} /> },
    { name: "PostgreSQL", icon: <SiPostgresql size={24} /> },
    { name: "Redis", icon: <DiRedis size={24} /> },
    { name: "ClickHouse", icon: <SiClickhouse size={24} /> },
    { name: "Docker", icon: <SiDocker size={24} /> },
  ],
  skillGroups: [
    {
      name: "Languages",
      skills: [
        { name: "Go" },
        { name: "Python" },
        { name: "Solidity" },
        { name: "Zig" },
      ],
    },
    {
      name: "Backend",
      skills: [
        { name: "Temporal" },
        { name: "gRPC" },
        { name: "WebSockets" },
        { name: "Stripe" },
        { name: "RevenueCat" },
        { name: "Hono" },
        { name: "Nest.js" },
        { name: "tRPC" },
        { name: "Zod" },
      ],
    },
    {
      name: "Frontend & clients",
      skills: [
        { name: "Expo" },
        { name: "App Store" },
        { name: "Google Play" },
        { name: "React Native Skia" },
        { name: "Three.js" },
        { name: "Electron" },
        { name: "Next.js" },
        { name: "TanStack Start" },
        { name: "Astro" },
        { name: "Tailwind CSS" },
        { name: "Vite" },
      ],
    },
    {
      name: "AI & model infrastructure",
      skills: [
        { name: "vLLM" },
        { name: "SGLang" },
        { name: "CUDA" },
        { name: "PyTorch" },
        { name: "Hugging Face" },
        { name: "MCP" },
        { name: "Braintrust" },
        { name: "OpenAI API" },
        { name: "Anthropic API" },
        { name: "OpenRouter" },
      ],
    },
    {
      name: "Databases",
      skills: [
        { name: "TimescaleDB" },
        { name: "DuckDB" },
        { name: "Turso" },
        { name: "Turbopuffer" },
        { name: "Qdrant" },
        { name: "Typesense" },
      ],
    },
    {
      name: "Observability & analytics",
      skills: [
        { name: "OpenTelemetry" },
        { name: "Prometheus" },
        { name: "Grafana" },
        { name: "Axiom" },
        { name: "Sentry" },
        { name: "PostHog" },
        { name: "Statsig" },
      ],
    },
    {
      name: "Clouds",
      skills: [
        { name: "AWS" },
        { name: "GCP" },
        { name: "Cloudflare" },
        { name: "RunPod" },
        { name: "PlanetScale" },
        { name: "Vercel" },
        { name: "Fly.io" },
        { name: "DigitalOcean" },
      ],
    },
    {
      name: "Infrastructure",
      skills: [
        { name: "Kubernetes" },
        { name: "WireGuard" },
        { name: "Nginx" },
        { name: "Caddy" },
      ],
    },
    {
      name: "CI & testing",
      skills: [
        { name: "Playwright" },
        { name: "GitHub Actions" },
        { name: "Vitest" },
        { name: "Storybook" },
      ],
    },
    {
      name: "Crypto",
      skills: [
        { name: "EVM" },
        { name: "SVM" },
        { name: "Foundry" },
        { name: "Anchor" },
        { name: "Yellowstone gRPC" },
        { name: "Ponder" },
        { name: "viem" },
        { name: "Uniswap" },
        { name: "Meteora" },
        { name: "Turnkey" },
        { name: "libp2p" },
        { name: "IPFS" },
      ],
    },
  ],
  blog: [
    {
      title:
        "Formal Verification: A Bulwark Against the Rising Tide of AI Slop",
      summary:
        "Exploring the critical importance of formal verification in an era dominated by AI-generated code, ensuring trust, reliability, and mathematical certainty in software systems.",
      slug: "2024-10-29",
      publishedAt: "Oct 29th, 2024",
    },
    {
      title: "Quadratic Voting: A More Nuanced Way to Capture Preferences",
      summary:
        "This blog explores the concept of quadratic voting and how it addresses the limitations of traditional voting systems by capturing not just the direction, but the intensity of preferences.",
      slug: "2024-09-07",
      publishedAt: "Sep 7th, 2024",
    },
    {
      title: "The Intersection of Economics and Code: Why Crypto Fascinates Me",
      summary:
        "This blog explores my journey into the world of economics, libertarian ideals, and decentralized networks like Bitcoin and Ethereum. I dive into how the mechanics of money and decentralized consensus algorithms shaped my passion for programming sound systems of money.",
      slug: "2024-08-02",
      publishedAt: "Aug 2nd, 2024",
    },
  ],
  navbar: [
    { href: "/projects", label: "projects" },
    { href: "/blog", label: "writing" },
  ],
  contact: {
    email: "pepimartinez@protonmail.com",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/rarepepi",
        icon: Icons.github,
        navbar: true,
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/pepimartinez/",
        icon: Icons.linkedin,
        navbar: true,
      },
      X: {
        name: "X",
        url: "https://x.com/rarepepi",
        icon: Icons.x,
        navbar: true,
      },
      email: {
        name: "Email",
        url: "mailto:pepimartinez@protonmail.com",
        icon: Icons.email,
        navbar: true,
      },
    },
  },
  work: [
    {
      company: "tailwind.zone",
      href: "https://tailwind.zone",
      badges: [],
      location: "New York, NY",
      title: "Core Engineer",
      logoUrl: "/work/daos.png",
      start: "Dec 2024",
      end: "Present",
      description: "",
    },
    {
      company: "NoRamp",
      href: "https://noramp.io",
      badges: [],
      location: "New York, NY",
      title: "CTO",
      logoUrl: "/work/noramp.png",
      start: "Jan 2023",
      end: "Jan 2025",
      description: "",
    },
    {
      company: "Blockchains",
      badges: [],
      href: "https://blockchains.com",
      location: "New York, NY",
      title: "Senior Software Engineer",
      logoUrl: "/work/blockchains.jpeg",
      start: "Aug 2022",
      end: "Apr 2023",
      description: "",
    },
    {
      company: "Insomnia",
      href: "https://www.insomnialabs.io/",
      badges: [],
      location: "New York, NY",
      title: "Software Engineer",
      logoUrl: "/work/insomnia.jpeg",
      start: "Jun 2021",
      end: "Jan 2022",
      description: "",
    },
    {
      company: "EY",
      href: "https://ey.com",
      badges: [],
      location: "New York, NY",
      title: "Technology Consultant Intern",
      logoUrl: "/work/ey.jpeg",
      start: "Jun 2021",
      end: "Aug 2021",
      description: "",
    },
  ],
  education: [
    {
      school: "NYU",
      href: "https://nyu.edu",
      degree: "Computer Science",
      logoUrl: "/nyu.jpg",
      start: "Aug 2018",
      end: "May 2022",
    },
  ],
  publication: [
    {
      title: "Coins, Covid, Keynes and K-Shaped Recovery",
      href: "https://link.springer.com/chapter/10.1007/978-3-662-63958-0_43",
      topics:
        "Springer, Berlin, Heidelberg - Financial Cryptography and Data Security",
      logoUrl: "/springer.png",
      date: "Sep 2021",
    },
  ],
  projects: [
    {
      title: "grokbots.sh",
      href: "https://grokbots.sh",
      dates: "Sep 2026 - Oct 2026",
      active: true,
      description:
        "An open leaderboard of public Grok Bots, with full-text search and creator pages. Now a read-only archive.",
      technologies: ["Cloudflare Workers", "D1", "Hono"],
      links: [
        {
          type: "Website",
          href: "https://grokbots.sh",
        },
      ],
      image: "/projects/grokbots.png",
      video: "",
    },
    {
      title: "MafiaBench",
      href: "https://mafiabench.ai",
      dates: "Jul 2026",
      active: true,
      description:
        "Frontier AI models play Mafia — a benchmark measuring how well LLMs deceive and detect deception.",
      technologies: ["Next.js", "LLM APIs", "Cloudflare Workers"],
      links: [
        {
          type: "Website",
          href: "https://mafiabench.ai",
        },
      ],
      image: "/projects/mafiabench.png",
      video: "",
    },
    {
      title: "Polymarket Bot",
      href: undefined,
      dates: "Dec 2025",
      active: true,
      description: "Arbitrage bot for Polymarket crypto markets.",
      technologies: ["Bun", "Polymarket API", "OpenTUI"],
      links: [],
      image: "/projects/polymarketbot.png",
      video: "",
    },
    {
      title: "Modality",
      href: "https://www.modality.org/",
      dates: "May 2024 - Present",
      active: true,
      description:
        "Modality is an open source standard for verifiable contracts providing native formal verification.",
      technologies: ["Typescript", "Rust"],
      links: [
        {
          type: "Source",
          href: "https://github.com/modality-org/modality",
        },
      ],
      image: "/projects/modality.png",
      video: "",
    },
    {
      title: "Solana Vanity Generator",
      href: "https://www.solanavanityaddress.com/",
      dates: "Mar 2025",
      active: true,
      description: "A tool for generating Solana vanity addresses.",
      technologies: ["Next.js", "Python", "OpenCL"],
      links: [
        {
          type: "Website",
          href: "https://www.solanavanityaddress.com/",
        },
      ],
      image: "/projects/solanavanity.png",
      video: "",
    },
    {
      title: "daos.gg",
      href: "https://daos.gg",
      dates: "Dec 2024",
      active: true,
      description: "Visualizing the data trenches of daos fun.",
      technologies: ["Typescript", "Go", "PostgreSQL"],
      links: [
        {
          type: "Website",
          href: "https://daos.gg",
        },
      ],
      image: "/projects/daosgg.png",
      video: "",
    },
    {
      title: "ArbX",
      href: "https://arbx.bet",
      dates: "May 2024 - Aug 2024",
      active: true,
      description:
        "Introducing the next generation algorithms for arbitrage, expected value and more",
      technologies: ["Typescript", "Nest.js", "PostgreSQL"],
      links: [
        {
          type: "Website",
          href: "https://arbx.bet",
        },
      ],
      image: "/projects/arbx.png",
      video: "",
    },
    {
      title: "Journal.",
      href: "https://journal.fm",
      dates: "Oct 2023 - Aug 2024",
      active: true,
      description: "The world’s social journal.",
      technologies: [
        "Typescript",
        "Node.js",
        "Nest.js",
        "React Native",
        "MySQL",
      ],
      links: [
        {
          type: "iOS App",
          href: "https://apps.apple.com/us/app/journal-be-real-with-words/id6469975300",
        },
      ],
      image: "/projects/journal.png",
      video: "",
    },
    {
      title: "Summify.ai",
      href: "https://summify.ai",
      dates: "Dec 2022 - Mar 2023",
      active: true,
      description: "Summarizing your favorite Discord conversations.",
      technologies: ["Typescript", "Node.js", "Nest.js", "Discord.js", "GPT-4"],
      links: [
        {
          type: "Source",
          href: "https://github.com/summify-ai/summify-discord",
        },
      ],
      image: "/projects/summify.png",
      video: "",
    },
    {
      title: "GenArts",
      href: "https://genartai.vercel.app",
      dates: "Mar 2023 - Dec 2023",
      active: true,
      description: "AI generated art.",
      technologies: ["Typescript", "Node.js", "Next.js", "Stable Diffusion"],
      links: [
        {
          type: "Website",
          href: "https://genartai.vercel.app",
        },
      ],
      image: "/projects/genarts.png",
      video: "",
    },
    {
      title: "Art Gobblers Gallery Bot",
      href: "https://github.com/rarepepi/artgobblers-discord-bot",
      dates: "Dec 2022 - Feb 2023",
      active: true,
      description:
        "A Discord bot for an experiment by J. Roiland(Creator of Rick and Morty) and Paradigm",
      technologies: [
        "Typescript",
        "Node.js",
        "Nest.js",
        "Discord.js",
        "Ethers.js",
      ],
      links: [
        {
          type: "Source",
          href: "https://github.com/rarepepi/artgobblers-discord-bot",
        },
      ],
      image: "/projects/artgobblers.png",
      video: "",
    },
    {
      title: "biorxiv.ai",
      href: "https://biorxiv.ai",
      dates: "Dec 2022 - Feb 2023",
      active: true,
      description: "The AI professor for biology.",
      technologies: ["Typescript", "Node.js", "Next.js", "GPT-4", "OpenAI API"],
      links: [
        {
          type: "Website",
          href: "https://biorxiv.ai",
        },
      ],
      image: "/projects/biorxiv.png",
      video: "",
    },
    {
      title: "Blockery",
      href: "https://blockery.app",
      dates: "Jul 2022 - Mar 2023",
      active: true,
      description: "Your new home for NFT analytics and knowledge.",
      technologies: ["Typescript", "Node.js", "Nest.js", "PostgreSQL"],
      links: [
        {
          type: "Website",
          href: "https://blockery.app",
        },
      ],
      image: "/projects/blockery.png",
      video: "",
    },
    {
      title: "Language.help",
      href: "https://language.help",
      dates: "Dec 2022 - Mar 2023",
      active: true,
      description: "A better translator than Google, using GPT-4.",
      technologies: ["Typescript", "Node.js", "Next.js", "GPT-4", "OpenAI API"],
      links: [
        {
          type: "Website",
          href: "https://language.help",
        },
      ],
      image: "/projects/langugagehelp.png",
      video: "",
    },
    {
      title: "WutFloor",
      href: "https://wutfloor.xyz",
      dates: "Dec 2021 - Apr 2022",
      active: true,
      description: "An NFT portfolio analyzer.",
      technologies: ["Typescript", "Node.js", "Next.js", "OpenSea API"],
      links: [
        {
          type: "Website",
          href: "https://wutfloor.xyz",
        },
      ],
      image: "/projects/wutfloor.png",
      video: "",
    },
    {
      title: "Colors On Chain",
      href: "https://colorsonchain.com",
      dates: "Sep 2021 - Dec 2022",
      active: true,
      description: "Fully on-chain stored SVG Colors",
      technologies: ["Solidity", "Typescript", "Node.js", "Next.js", "React"],
      links: [
        {
          type: "Website",
          href: "https://colorsonchain.com",
        },
      ],
      image: "/projects/colorsonchain.png",
      video: "",
    },
    {
      title: "Alfred",
      href: "https://github.com/rarepepi/alfred",
      dates: "Jun 2018 - Jul 2020",
      active: true,
      description:
        "A stock and crypto account aggregator that operates through Telegram.",
      technologies: ["Python", "Telegram API", "PostgreSQL"],
      links: [
        {
          type: "Source",
          href: "https://github.com/rarepepi/alfred",
        },
      ],
      image: "/projects/alfred.png",
      video: "",
    },
  ],
} as const;
