import { FileTreeNode } from "@/features/scanner/types";
import { ArchitectureNode, ArchitectureEdge, ArchitectureLayerType } from "../types";

const LAYER_KEYWORDS: Record<ArchitectureLayerType, string[]> = {
  frontend: ["components", "pages", "app", "views", "screens", "hooks", "styles", "ui"],
  backend: ["api", "routes", "controllers", "services", "middleware", "controllers", "handlers"],
  database: ["models", "schema", "migrations", "database", "db", "prisma"],
  utilities: ["utils", "helpers", "lib", "config", "common", "shared"],
  external: [], // Added dynamically from dependencies
};

interface FoundFolder {
  name: string;
  path: string;
  layer: ArchitectureLayerType;
  fileCount: number;
}

// Count files recursively in a directory node
function countFiles(node: FileTreeNode): number {
  if (node.type === "file") return 1;
  if (!node.children) return 0;
  return node.children.reduce((acc, child) => acc + countFiles(child), 0);
}

// Traverse tree to find matching folders
function findLayerFolders(
  nodes: FileTreeNode[],
  found: FoundFolder[]
) {
  for (const node of nodes) {
    if (node.type === "dir") {
      const nameLower = node.name.toLowerCase();
      let matchedLayer: ArchitectureLayerType | null = null;

      // Check if folder name matches any layer keywords
      for (const [layer, keywords] of Object.entries(LAYER_KEYWORDS)) {
        if (keywords.includes(nameLower)) {
          matchedLayer = layer as ArchitectureLayerType;
          break;
        }
      }

      if (matchedLayer) {
        found.push({
          name: node.name,
          path: node.path,
          layer: matchedLayer,
          fileCount: countFiles(node),
        });
      }

      if (node.children) {
        findLayerFolders(node.children, found);
      }
    }
  }
}

export function analyzeArchitecture(
  fileTree: FileTreeNode[],
  dependencies: Record<string, string>
): {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  layers: Record<ArchitectureLayerType, string[]>;
} {
  const foundFolders: FoundFolder[] = [];
  findLayerFolders(fileTree, foundFolders);

  const nodes: ArchitectureNode[] = [];
  const edges: ArchitectureEdge[] = [];
  const layers: Record<ArchitectureLayerType, string[]> = {
    frontend: [],
    backend: [],
    database: [],
    utilities: [],
    external: [],
  };

  // 1. Generate nodes for identified folders
  foundFolders.forEach((folder, idx) => {
    const nodeId = `${folder.layer}-${folder.name.toLowerCase()}`;
    
    // Check if node already exists (e.g. duplicate folder names in different subdirectories)
    const exists = nodes.some((n) => n.id === nodeId);
    const finalId = exists ? `${nodeId}-${idx}` : nodeId;

    // Calculate importance index (1 to 5)
    let importance = 2;
    if (folder.fileCount > 50) importance = 5;
    else if (folder.fileCount > 20) importance = 4;
    else if (folder.fileCount > 5) importance = 3;

    nodes.push({
      id: finalId,
      name: folder.name,
      type: "module",
      layer: folder.layer,
      fileCount: folder.fileCount,
      importance,
      path: folder.path,
    });

    layers[folder.layer].push(folder.name);
  });

  // 2. Fallbacks: If no folders are matched, create synthetic root nodes for layers to ensure layout
  const activeLayers = new Set(nodes.map((n) => n.layer));
  
  if (activeLayers.size === 0) {
    // Synthetic layout for empty scans
    nodes.push({ id: "frontend-root", name: "Client", type: "module", layer: "frontend", fileCount: 0, importance: 3 });
    nodes.push({ id: "backend-root", name: "API Router", type: "module", layer: "backend", fileCount: 0, importance: 3 });
    nodes.push({ id: "database-root", name: "Database Schema", type: "module", layer: "database", fileCount: 0, importance: 3 });
    nodes.push({ id: "utilities-root", name: "Utils", type: "module", layer: "utilities", fileCount: 0, importance: 2 });
    
    layers.frontend.push("Client");
    layers.backend.push("API Router");
    layers.database.push("Database Schema");
    layers.utilities.push("Utils");
  }

  // 3. Inject External Core Dependencies
  const extDeps = ["next", "react", "prisma", "pg", "postgres", "@supabase/supabase-js", "express", "go", "django", "flask"];
  Object.keys(dependencies).forEach((depName) => {
    const matchedDep = extDeps.find((d) => depName.toLowerCase().includes(d));
    if (matchedDep) {
      const displayMap: Record<string, string> = {
        next: "Next.js Framework",
        react: "React Library",
        prisma: "Prisma ORM",
        pg: "Postgres Driver",
        postgres: "PostgreSQL Client",
        "@supabase/supabase-js": "Supabase Client",
        express: "Express Framework",
      };

      const name = displayMap[matchedDep] || depName;
      const nodeId = `external-${matchedDep}`;
      
      if (!nodes.some((n) => n.id === nodeId)) {
        nodes.push({
          id: nodeId,
          name,
          type: "dependency",
          layer: "external",
          fileCount: 0,
          importance: 4,
        });
        layers.external.push(name);
      }
    }
  });

  // 4. Generate logical links (Edges) between nodes
  const frontendNodes = nodes.filter((n) => n.layer === "frontend");
  const backendNodes = nodes.filter((n) => n.layer === "backend");
  const databaseNodes = nodes.filter((n) => n.layer === "database");
  const utilityNodes = nodes.filter((n) => n.layer === "utilities");
  const externalNodes = nodes.filter((n) => n.layer === "external");

  // Frontend depends on Backend
  frontendNodes.forEach((fe) => {
    backendNodes.forEach((be) => {
      edges.push({
        id: `edge-${fe.id}-${be.id}`,
        source: fe.id,
        target: be.id,
        relationship: "uses",
        animated: true,
      });
    });
  });

  // Backend depends on Database
  backendNodes.forEach((be) => {
    databaseNodes.forEach((db) => {
      edges.push({
        id: `edge-${be.id}-${db.id}`,
        source: be.id,
        target: db.id,
        relationship: "queries",
        animated: true,
      });
    });
  });

  // All core modules import Utilities
  utilityNodes.forEach((ut) => {
    frontendNodes.forEach((fe) => {
      edges.push({ id: `edge-${fe.id}-${ut.id}`, source: fe.id, target: ut.id, relationship: "imports" });
    });
    backendNodes.forEach((be) => {
      edges.push({ id: `edge-${be.id}-${ut.id}`, source: be.id, target: ut.id, relationship: "imports" });
    });
  });

  // Connect External Dependencies
  externalNodes.forEach((ext) => {
    const extId = ext.id.toLowerCase();
    
    if (extId.includes("next") || extId.includes("react")) {
      frontendNodes.forEach((fe) => {
        edges.push({ id: `edge-${fe.id}-${ext.id}`, source: fe.id, target: ext.id, relationship: "uses" });
      });
    }

    if (extId.includes("prisma") || extId.includes("postgres") || extId.includes("pg") || extId.includes("supabase")) {
      databaseNodes.forEach((db) => {
        edges.push({ id: `edge-${db.id}-${ext.id}`, source: db.id, target: ext.id, relationship: "configures" });
      });
    }
  });

  return { nodes, edges, layers };
}
