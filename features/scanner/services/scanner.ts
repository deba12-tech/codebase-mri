import { FileTreeNode, ScanStats, TechnologyStack } from "../types";
import {
  parsePackageJson,
  parseGoMod,
  parseRequirementsTxt,
  parseComposerJson,
  parsePomXml,
} from "../utils/file-parser";

interface GithubTreeEntry {
  path: string;
  mode: string;
  type: "blob" | "tree";
  sha: string;
  size?: number;
  url: string;
}

// Build nested file tree structure from flat paths
export function buildFileTree(flatNodes: GithubTreeEntry[]): FileTreeNode[] {
  const root: FileTreeNode[] = [];
  const map: Record<string, FileTreeNode> = {};

  // Sort paths so parents are processed before children
  const sorted = [...flatNodes].sort((a, b) => a.path.localeCompare(b.path));

  for (const node of sorted) {
    const parts = node.path.split("/");
    const name = parts[parts.length - 1];
    const path = node.path;
    const type = node.type === "tree" ? "dir" : "file";
    const size = node.size;

    const treeNode: FileTreeNode = {
      name,
      path,
      type,
      ...(type === "file" ? { size } : { children: [] }),
    };

    map[path] = treeNode;

    if (parts.length === 1) {
      root.push(treeNode);
    } else {
      const parentPath = parts.slice(0, -1).join("/");
      const parent = map[parentPath];
      if (parent && parent.children) {
        parent.children.push(treeNode);
      } else {
        root.push(treeNode);
      }
    }
  }

  return root;
}

// Prune tree depth to prevent database size inflation
export function pruneFileTree(nodes: FileTreeNode[], depth = 0, maxDepth = 4): FileTreeNode[] {
  if (depth > maxDepth) return [];
  return nodes.map((node) => {
    if (node.type === "dir" && node.children) {
      return {
        ...node,
        children: pruneFileTree(node.children, depth + 1, maxDepth),
      };
    }
    return node;
  });
}

// Helper to fetch file content raw from GitHub
async function fetchRawContent(owner: string, repo: string, path: string, branch: string): Promise<string> {
  const token = process.env.GITHUB_TOKEN;
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3.raw",
    "User-Agent": "Codebase-MRI-App",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}`;
  const response = await fetch(url, { headers, cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to download ${path}. Status: ${response.status}`);
  }
  return response.text();
}

export async function runCodebaseScan(
  owner: string,
  repoName: string,
  branch: string
): Promise<{
  totalFiles: number;
  totalDirectories: number;
  languages: Record<string, number>;
  frameworks: string[];
  packageManager: string | null;
  fileTree: FileTreeNode[];
  statistics: ScanStats;
  dependencies: Record<string, string>;
}> {
  const token = process.env.GITHUB_TOKEN;
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "Codebase-MRI-App",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Fetch recursive repository tree
  const treeUrl = `https://api.github.com/repos/${owner}/${repoName}/git/trees/${branch}?recursive=1`;
  const response = await fetch(treeUrl, { headers, cache: "no-store" });
  
  if (!response.ok) {
    throw new Error(`Failed to load repository tree from GitHub. Status: ${response.status}`);
  }

  const result = await response.json();
  const treeEntries: GithubTreeEntry[] = result.tree || [];

  let totalFiles = 0;
  let totalDirectories = 0;
  let maxDepth = 0;
  let rawBytesSum = 0;
  
  const extensionsMap: Record<string, number> = {};
  const sizeMap: Record<string, number> = {};
  const largestFiles: Array<{ path: string; size: number }> = [];

  // Define language extensions mapping
  const extToLanguage: Record<string, string> = {
    ts: "TypeScript",
    tsx: "TypeScript",
    js: "JavaScript",
    jsx: "JavaScript",
    py: "Python",
    go: "Go",
    rs: "Rust",
    java: "Java",
    pom: "Java",
    php: "PHP",
    cs: "C#",
    cpp: "C++",
    cc: "C++",
    c: "C",
    h: "C/C++",
    rb: "Ruby",
    sh: "Shell",
    css: "CSS",
    scss: "Sass",
    html: "HTML",
    md: "Markdown",
    json: "JSON",
    yml: "YAML",
    yaml: "YAML",
  };

  const codeExtensionList = ["ts", "tsx", "js", "jsx", "py", "go", "rs", "java", "php", "cs", "cpp", "c", "rb"];

  // Filter configuration files
  const configPaths = {
    packageJson: "",
    goMod: "",
    requirementsTxt: "",
    composerJson: "",
    pomXml: "",
  };

  for (const entry of treeEntries) {
    const depth = entry.path.split("/").length;
    if (depth > maxDepth) maxDepth = depth;

    if (entry.type === "tree") {
      totalDirectories++;
    } else {
      totalFiles++;
      const size = entry.size || 0;
      rawBytesSum += size;

      // Extract file extension
      const lastDot = entry.path.lastIndexOf(".");
      const ext = lastDot !== -1 ? entry.path.slice(lastDot + 1).toLowerCase() : "";
      
      if (ext) {
        const lang = extToLanguage[ext] || "Other";
        extensionsMap[lang] = (extensionsMap[lang] || 0) + size;
      }

      // Track largest files
      largestFiles.push({ path: entry.path, size });

      // Look for config files (prefer root configs, but record if subfolders exist)
      const lowercasePath = entry.path.toLowerCase();
      if (lowercasePath.endsWith("package.json") && (!configPaths.packageJson || depth < configPaths.packageJson.split("/").length)) {
        configPaths.packageJson = entry.path;
      } else if (lowercasePath.endsWith("go.mod") && (!configPaths.goMod || depth < configPaths.goMod.split("/").length)) {
        configPaths.goMod = entry.path;
      } else if (lowercasePath.endsWith("requirements.txt") && (!configPaths.requirementsTxt || depth < configPaths.requirementsTxt.split("/").length)) {
        configPaths.requirementsTxt = entry.path;
      } else if (lowercasePath.endsWith("composer.json") && (!configPaths.composerJson || depth < configPaths.composerJson.split("/").length)) {
        configPaths.composerJson = entry.path;
      } else if (lowercasePath.endsWith("pom.xml") && (!configPaths.pomXml || depth < configPaths.pomXml.split("/").length)) {
        configPaths.pomXml = entry.path;
      }
    }
  }

  // Sort and take top 10 largest files
  largestFiles.sort((a, b) => b.size - a.size);
  const top10Largest = largestFiles.slice(0, 10);

  // Approximate lines of code: ~30 bytes per line of source code files
  let linesOfCode = 0;
  for (const entry of treeEntries) {
    if (entry.type === "blob") {
      const lastDot = entry.path.lastIndexOf(".");
      const ext = lastDot !== -1 ? entry.path.slice(lastDot + 1).toLowerCase() : "";
      if (codeExtensionList.includes(ext)) {
        linesOfCode += Math.round((entry.size || 0) / 30);
      }
    }
  }

  // Calculate language distribution percentages
  const languages: Record<string, number> = {};
  const totalLanguageBytes = Object.values(extensionsMap).reduce((a, b) => a + b, 0);
  if (totalLanguageBytes > 0) {
    for (const [lang, bytes] of Object.entries(extensionsMap)) {
      const percentage = Math.round((bytes / totalLanguageBytes) * 100);
      if (percentage > 0) {
        languages[lang] = percentage;
      }
    }
  } else {
    languages["Other"] = 100;
  }

  // Setup stack object
  const stack: TechnologyStack = {
    languages,
    frameworks: [],
    packageManager: null,
    databases: [],
    styling: [],
    dependencies: {},
  };

  // Download and parse found config files
  if (configPaths.packageJson) {
    const content = await fetchRawContent(owner, repoName, configPaths.packageJson, branch);
    parsePackageJson(content, stack);
  }
  if (configPaths.goMod) {
    const content = await fetchRawContent(owner, repoName, configPaths.goMod, branch);
    parseGoMod(content, stack);
  }
  if (configPaths.requirementsTxt) {
    const content = await fetchRawContent(owner, repoName, configPaths.requirementsTxt, branch);
    parseRequirementsTxt(content, stack);
  }
  if (configPaths.composerJson) {
    const content = await fetchRawContent(owner, repoName, configPaths.composerJson, branch);
    parseComposerJson(content, stack);
  }
  if (configPaths.pomXml) {
    const content = await fetchRawContent(owner, repoName, configPaths.pomXml, branch);
    parsePomXml(content, stack);
  }

  // Deduplicate frameworks, styling, databases
  const uniqueFrameworks = Array.from(new Set(stack.frameworks));
  const uniqueStyling = Array.from(new Set(stack.styling));
  const uniqueDatabases = Array.from(new Set(stack.databases));

  // Build pruned file tree representation
  const rawTree = buildFileTree(treeEntries);
  const prunedTree = pruneFileTree(rawTree, 0, 4);

  // Compile scan statistics
  const statistics: ScanStats = {
    totalFiles,
    totalDirectories,
    maxDepth,
    linesOfCode,
    extensions: extensionsMap,
    largestFiles: top10Largest,
  };

  // Compile frameworks with database and styles tags for frontend stack overview
  const allFrameworks = [
    ...uniqueFrameworks,
    ...uniqueStyling,
    ...uniqueDatabases,
  ];

  return {
    totalFiles,
    totalDirectories,
    languages: stack.languages,
    frameworks: allFrameworks,
    packageManager: stack.packageManager,
    fileTree: prunedTree,
    statistics,
    dependencies: stack.dependencies,
  };
}
