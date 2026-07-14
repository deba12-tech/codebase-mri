import { Repository } from "@/features/repositories/types";
import { ScanResult } from "@/features/scanner/types";
import { ArchitectureMap } from "@/features/architecture/types";
import { IntelligenceReport } from "@/features/intelligence/types";
import { HealthReport } from "@/features/health/types";

export const demoRepository: Repository = {
  id: "demo-repo",
  repository_name: "next.js",
  owner: "vercel",
  description: "The React Framework for the Web. Built-in optimization, App Router, and React Server Components.",
  stars: 122450,
  forks: 26800,
  language: "TypeScript",
  license: "MIT",
  github_url: "https://github.com/vercel/next.js",
  status: "ready",
  default_branch: "main",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  user_id: "demo-user",
  topics: ["nextjs", "react", "framework"],
  size: 45000,
  avatar: null,
  analysis_progress: 100,
};

export const demoScan: ScanResult = {
  id: "demo-scan",
  repository_id: "demo-repo",
  scan_status: "completed",
  total_files: 840,
  total_directories: 92,
  languages: { TypeScript: 85, JavaScript: 12, CSS: 3 },
  frameworks: ["React", "Next.js", "Tailwind CSS"],
  dependencies: { "react": "^19.0.0", "next": "^15.0.0", "typescript": "^5.0.0" },
  package_manager: "npm",
  statistics: {
    totalFiles: 840,
    totalDirectories: 92,
    linesOfCode: 154000,
    maxDepth: 5,
    extensions: { ".ts": 650, ".tsx": 140, ".json": 50 },
    largestFiles: [
      { path: "packages/next/src/server/future/route-modules/pages/module.ts", size: 142000 },
      { path: "packages/next/src/client/components/router-reducer/router-reducer.ts", size: 112000 },
      { path: "packages/next/src/server/web/sandbox/sandbox.ts", size: 85000 },
    ],
  },
  file_tree: [
    { name: "packages", path: "packages", type: "dir" },
    { name: "next", path: "packages/next", type: "dir" },
    { name: "src", path: "packages/next/src", type: "dir" },
    { name: "server", path: "packages/next/src/server", type: "dir" },
    { name: "client", path: "packages/next/src/client", type: "dir" },
    { name: "package.json", path: "package.json", type: "file", size: 4500 },
  ],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const demoArchitectureMap: ArchitectureMap = {
  id: "demo-arch-map",
  repository_id: "demo-repo",
  nodes: [
    { id: "mod-router", name: "Client Router", layer: "frontend", type: "module", importance: 3, fileCount: 45, path: "packages/next/src/client" },
    { id: "mod-render", name: "RSC Renderer", layer: "backend", type: "module", importance: 5, fileCount: 120, path: "packages/next/src/server" },
    { id: "mod-cache", name: "Data Cache Store", layer: "database", type: "module", importance: 2, fileCount: 15, path: "packages/next/src/server/lib" },
    { id: "mod-headers", name: "HTTP Utilities", layer: "utilities", type: "module", importance: 1, fileCount: 8, path: "packages/next/src/server/web" },
  ],
  edges: [
    { id: "edge-1", source: "mod-router", target: "mod-render", relationship: "uses" },
    { id: "edge-2", source: "mod-render", target: "mod-cache", relationship: "uses" },
    { id: "edge-3", source: "mod-render", target: "mod-headers", relationship: "uses" },
  ],
  layers: {
    frontend: ["mod-router"],
    backend: ["mod-render"],
    database: ["mod-cache"],
    utilities: ["mod-headers"],
    external: [],
  },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const demoIntelligenceReport: IntelligenceReport = {
  id: "demo-intel-report",
  repository_id: "demo-repo",
  summary: {
    projectName: "next.js",
    purpose: "Next.js is the React framework for building production-ready web interfaces, organizing pages, routing mechanisms, server-side data loaders, and asset optimizations.",
    techStack: ["TypeScript", "React", "Next.js", "SWC", "Webassembly"],
    architectureStyle: "Modular Server Components Architecture",
    majorModules: ["Client Router", "RSC Renderer", "Data Cache Store"],
  },
  architecture_explanation: {
    frontend: "Client router coordinates transitions, navigation reducers, dynamic scroll anchors, and client component hydration.",
    backend: "RSC Renderer handles server rendering, route segments compilation, component flight payload streaming, and HTML sanitization.",
    database: "Data Cache Store serves as a persistent static fetch memory layout caching remote API payloads locally.",
    external: "SWC rust modules compile assets and run speed optimizations.",
  },
  learning_path: {
    beginner: [
      {
        title: "Inspect Route Mappers",
        description: "Read route helpers inside packages/next/src/server.",
        task: "Write unit tests for router request parsing adapters.",
      },
    ],
    intermediate: [
      {
        title: "Extend Router Action handler",
        description: "Inspect component routing hooks inside client components.",
        task: "Add custom scroll parameters to client navigation triggers.",
      },
    ],
    advanced: [
      {
        title: "Tune Renderer Segment Cache",
        description: "Modify flight rendering buffers for deep layouts.",
        task: "Build parallel streaming render checks and verify buffer outputs.",
      },
    ],
  },
  module_insights: [
    { nodeId: "mod-router", name: "Client Router", purpose: "Client component navigation and router state.", responsibilities: ["Coordinates hydration.", "Manages path changes."], dependencies: ["mod-render"], risk: "medium" },
    { nodeId: "mod-render", name: "RSC Renderer", purpose: "Server rendering flight pipeline.", responsibilities: ["Streams flight payload.", "Compiles pages."], dependencies: ["mod-cache", "mod-headers"], risk: "high" },
    { nodeId: "mod-cache", name: "Data Cache Store", purpose: "Static request storage cache.", responsibilities: ["Deduplicates queries.", "Caches file buffers."], dependencies: [], risk: "low" },
  ],
  recommendations: {
    firstContribution: {
      moduleName: "Client Router",
      path: "packages/next/src/client",
      reason: "Contains standalone client reducers which are isolated from server stream buffers.",
      suggestedTask: "Add typing tests inside path reducers.",
    },
    refactoringSuggestions: [
      "Split RSC Renderer into modular stream compilers.",
      "Introduce decoupled interface layers for Data Cache Store to run alternative backends.",
    ],
  },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const demoHealthReport: HealthReport = {
  id: "demo-health-report",
  repository_id: "demo-repo",
  overall_score: 84,
  architecture_score: 88,
  complexity_score: 75,
  dependency_score: 92,
  maintainability_score: 82,
  risk_score: 80,
  findings: [
    {
      title: "Large Source File: module.ts",
      severity: "high",
      category: "complexity",
      location: "packages/next/src/server/future/route-modules/pages/module.ts",
      description: "This server module exceeds 142KB of codebase logic. Giant modules increase cyclomatic complexity and code churn risks.",
      recommendation: "Split route modules into page-specific helpers and delegate routing structures.",
    },
    {
      title: "Deep Directory Nesting",
      severity: "medium",
      category: "complexity",
      location: "packages/next/src/server",
      description: "The directory layouts extend down to a depth of 5 nested folders, causing long import routes.",
      recommendation: "Flatten folder mappings by grouping related routing controllers.",
    },
    {
      title: "Highly Coupled Module: RSC Renderer",
      severity: "high",
      category: "architecture",
      location: "packages/next/src/server",
      description: "The RSC Renderer module is directly coupled to cache layers, header configs, and SWC converters.",
      recommendation: "De-couple renderer stream classes by passing interfaces or event hooks.",
    },
  ],
  recommendations: [
    "Split page module helpers in packages/next/src/server to decrease complexity.",
    "Consolidate deep nested directories under server and client sections.",
    "Decouple RSC Renderer dependencies from concrete cache classes.",
  ],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};
