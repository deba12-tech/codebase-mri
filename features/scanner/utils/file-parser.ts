import { TechnologyStack } from "../types";

export function parsePackageJson(content: string, stack: TechnologyStack): void {
  try {
    const data = JSON.parse(content);
    stack.packageManager = "npm"; // Default, can be overridden if pnpm-lock.yaml or yarn.lock is seen
    
    const deps = {
      ...(data.dependencies || {}),
      ...(data.devDependencies || {}),
    };

    // Save dependencies
    stack.dependencies = {
      ...stack.dependencies,
      ...deps,
    };

    // Detect Frameworks
    if (deps["next"]) stack.frameworks.push("Next.js");
    if (deps["react"]) stack.frameworks.push("React");
    if (deps["vue"]) stack.frameworks.push("Vue.js");
    if (deps["@angular/core"]) stack.frameworks.push("Angular");
    if (deps["svelte"] || deps["@sveltejs/kit"]) stack.frameworks.push("Svelte");
    if (deps["express"]) stack.frameworks.push("Express");
    if (deps["nuxt"]) stack.frameworks.push("Nuxt.js");
    if (deps["solid-js"]) stack.frameworks.push("SolidJS");
    if (deps["nest"]) stack.frameworks.push("NestJS");

    // Detect Styling
    if (deps["tailwindcss"]) stack.styling.push("Tailwind CSS");
    if (deps["sass"]) stack.styling.push("Sass");
    if (deps["styled-components"]) stack.styling.push("Styled Components");
    if (deps["@emotion/react"]) stack.styling.push("Emotion");

    // Detect Databases
    if (deps["pg"] || deps["postgres"] || deps["@prisma/client"]) stack.databases.push("PostgreSQL");
    if (deps["mysql"] || deps["mysql2"]) stack.databases.push("MySQL");
    if (deps["mongodb"] || deps["mongoose"]) stack.databases.push("MongoDB");
    if (deps["redis"] || deps["ioredis"]) stack.databases.push("Redis");
    if (deps["sqlite3"] || deps["better-sqlite3"]) stack.databases.push("SQLite");
    if (deps["@supabase/supabase-js"]) stack.databases.push("Supabase");
  } catch (err) {
    console.error("Failed to parse package.json:", err);
  }
}

export function parseGoMod(content: string, stack: TechnologyStack): void {
  stack.packageManager = "go mod";
  
  // Basic line-by-line parsing
  const lines = content.split("\n");
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("require (") || trimmed.startsWith("require") || trimmed.startsWith("module")) {
      // Split to find dependencies
      const parts = trimmed.split(/\s+/);
      if (parts.length >= 2) {
        const name = parts[0] === "require" ? parts[1] : parts[0];
        const version = parts[parts.length - 1];
        if (name && version && !version.startsWith("(")) {
          stack.dependencies[name] = version;
        }
      }
    }

    // Detect frameworks and databases in Go
    if (trimmed.includes("github.com/gin-gonic/gin")) stack.frameworks.push("Gin");
    if (trimmed.includes("github.com/labstack/echo")) stack.frameworks.push("Echo");
    if (trimmed.includes("github.com/beego/beego")) stack.frameworks.push("Beego");
    if (trimmed.includes("github.com/gofiber/fiber")) stack.frameworks.push("Fiber");

    if (trimmed.includes("github.com/lib/pq")) stack.databases.push("PostgreSQL");
    if (trimmed.includes("github.com/go-sql-driver/mysql")) stack.databases.push("MySQL");
    if (trimmed.includes("github.com/go-redis/redis")) stack.databases.push("Redis");
    if (trimmed.includes("go.mongodb.org/mongo-driver")) stack.databases.push("MongoDB");
  });
}

export function parseRequirementsTxt(content: string, stack: TechnologyStack): void {
  stack.packageManager = "pip";
  
  const lines = content.split("\n");
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    
    // Parse name==version
    const parts = trimmed.split(/==|>=|<=/);
    const name = parts[0]?.trim().toLowerCase();
    const version = parts[1]?.trim() || "latest";

    if (name) {
      stack.dependencies[name] = version;

      // Detect frameworks
      if (name === "django") stack.frameworks.push("Django");
      if (name === "flask") stack.frameworks.push("Flask");
      if (name === "fastapi") stack.frameworks.push("FastAPI");

      // Detect databases
      if (name === "psycopg2" || name === "psycopg2-binary") stack.databases.push("PostgreSQL");
      if (name === "mysqlclient" || name === "pymysql") stack.databases.push("MySQL");
      if (name === "redis") stack.databases.push("Redis");
      if (name === "pymongo") stack.databases.push("MongoDB");
    }
  });
}

export function parseComposerJson(content: string, stack: TechnologyStack): void {
  stack.packageManager = "composer";
  try {
    const data = JSON.parse(content);
    const require = data.require || {};
    
    stack.dependencies = {
      ...stack.dependencies,
      ...require,
    };

    if (require["laravel/framework"]) stack.frameworks.push("Laravel");
    if (require["symfony/symfony"] || require["symfony/framework-bundle"]) stack.frameworks.push("Symfony");
  } catch (err) {
    console.error("Failed to parse composer.json:", err);
  }
}

export function parsePomXml(content: string, stack: TechnologyStack): void {
  stack.packageManager = "maven";
  
  // Basic XML parsing since standard browser XML parser is not available here
  if (content.includes("spring-boot-starter")) {
    stack.frameworks.push("Spring Boot");
  }
  if (content.includes("postgresql")) {
    stack.databases.push("PostgreSQL");
  }
  if (content.includes("mysql-connector")) {
    stack.databases.push("MySQL");
  }
}
