/**
 * Personal Website Content Configuration
 * --------------------------------------
 * Edit this file to personalize your site. No HTML or CSS changes required.
 *
 * Tip: To use real project screenshots, place images in an `assets/` folder
 * and set `image: "assets/my-project.png"` on any project below.
 */

window.SITE_CONTENT = {
  profile: {
    name: "Terence Zhao",
    pageTitle: "Terence Zhao — Portfolio",
    status: "Open to select projects & collaborations", // Set to "" to hide the status pill
    headline: "Designing and building thoughtful digital products.",
    bio: "I’m a developer and designer focused on clean interfaces, reliable software, and tools that feel effortless to use.",
    email: "terence.zhao@gmail.com",
    contactNote: "Have a project in mind, or just want to connect? Send a note anytime.",
    about: [
      "I care deeply about craft, clarity, and performance—stripping away unnecessary complexity so people can focus on what matters.",
      "Over the past few years, I’ve built web applications, design systems, and developer tools from initial prototype to production."
    ],
    skills: [
      "HTML & CSS",
      "JavaScript / TypeScript",
      "Interface Design",
      "Design Systems",
      "Web Performance",
      "Accessibility"
    ],
    socials: [
      { label: "GitHub", url: "https://github.com/terencezhao" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/terence-zhao/" }
    ]
  },

  projects: [
    {
      id: "fieldnotes",
      title: "Fieldnotes",
      category: "Web App",
      year: "2026",
      role: "Design & Engineering",
      featured: true,
      summary: "A calm, local-first workspace for capturing research notes, references, and visual moodboards without distractions.",
      details: "Built around instant keyboard navigation and offline-first storage, Fieldnotes organizes rough ideas into structured collections with zero loading spinners.",
      highlights: [
        "Sub-50ms full-text search across thousands of notes",
        "Offline-first architecture with automatic conflict-free sync",
        "Minimal typographic layout with customizable reading modes"
      ],
      tags: ["JavaScript", "IndexedDB", "CSS Grid", "PWA"],
      image: "", // Optional: e.g. "assets/fieldnotes.png"
      accent: "grid", // Built-in minimal cover pattern: "grid" | "circles" | "bars" | "waves"
      liveUrl: "https://example.com",
      repoUrl: "https://github.com"
    },
    {
      id: "prism-wars",
      title: "Prism Wars",
      category: "Games",
      year: "2026",
      role: "Design & Engineering",
      featured: false,
      summary: "A 25-stage class-based roguelite reflex arcade game—pick from 8 spectral Prism classes (ROYGBIV + Prime), battle rival ships, and evolve your build.",
      details: "Built from scratch with zero dependencies on HTML5 Canvas and the Web Audio API, featuring all 7 spectral ROYGBIV classes (Cannon, Blade, Solar, Sentinel, Flux, Nova, Striker) plus circular Apex Prime, a 25-stage campaign with bosses every 5 stages, offline PWA support, and a mobile floating thumbstick.",
      highlights: [
        "8 spectral classes (ROYGBIV: Cannon, Blade, Solar, Sentinel, Flux, Nova, Striker + circular Apex Prime) with matching rival enemy factions and upgrade trees",
        "25-stage campaign with 5 spectral champion bosses (Sentinel, Flux, Nova, Striker, Prime) that unlock each ship on defeat, plus mechanic evolutions every 5 stages",
        "Procedural Web Audio synth, offline PWA mode, and mobile virtual thumbstick controls"
      ],
      tags: ["HTML5 Canvas", "Roguelite", "Web Audio", "JavaScript"],
      image: "",
      accent: "prism",
      liveUrl: "prism-wars/",
      liveLabel: "Play Prism Wars",
      repoUrl: "https://github.com/terencezhao/terencezhao.github.io/tree/main/prism-wars"
    },
    {
      id: "mono-tokens",
      title: "Mono Tokens",
      category: "Tools",
      year: "2025",
      role: "Creator",
      featured: false,
      summary: "Lightweight CLI and web inspector for turning JSON design tokens into clean CSS custom properties.",
      details: "Designed to bridge design specs and production stylesheets with predictable naming, contrast checks, and zero runtime overhead.",
      highlights: [
        "Built-in WCAG contrast verification for light and dark palettes",
        "Generates CSS variables, Tailwind presets, and documentation",
        "Zero external runtime dependencies"
      ],
      tags: ["Design Systems", "CLI", "CSS", "Accessibility"],
      image: "",
      accent: "bars",
      liveUrl: "https://example.com",
      repoUrl: "https://github.com"
    },
    {
      id: "atelier-editorial",
      title: "Atelier Journal",
      category: "Design",
      year: "2025",
      role: "Web Design & Front-End",
      featured: false,
      summary: "An independent digital publication and archive focused on architecture, industrial design, and photography.",
      details: "Crafted an editorial grid system that balances long-form essays with full-bleed photography while keeping page weights under 150 KB.",
      highlights: [
        "100/100 Lighthouse performance and accessibility scores",
        "Fluid responsive typography and print-inspired layout",
        "Custom keyboard-friendly lightbox gallery"
      ],
      tags: ["Editorial", "HTML & CSS", "Typography", "Performance"],
      image: "",
      accent: "circles",
      liveUrl: "https://example.com",
      repoUrl: ""
    },
    {
      id: "tempo-timer",
      title: "Tempo",
      category: "Web App",
      year: "2024",
      role: "Design & Engineering",
      featured: false,
      summary: "A minimalist focus timer and session log designed to encourage steady deep work without gamified clutter.",
      details: "Explores tactile web audio cues, subtle progress indicators, and weekly trend summaries stored privately in the browser.",
      highlights: [
        "Gentle synthesized chime using the Web Audio API",
        "One-click CSV export for personal time tracking",
        "Full keyboard shortcuts and screen-reader support"
      ],
      tags: ["Web Audio", "JavaScript", "UI Design"],
      image: "",
      accent: "waves",
      liveUrl: "https://example.com",
      repoUrl: "https://github.com"
    }
  ]
};
