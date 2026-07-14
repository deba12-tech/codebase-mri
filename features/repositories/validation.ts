import { z } from "zod";

// Match verifiably valid GitHub HTTP URLs
const GITHUB_REPO_REGEX = /^https:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/;

export const githubUrlSchema = z.string()
  .url({ message: "Invalid URL format. Must start with http:// or https://" })
  .refine((url) => {
    const cleanUrl = url.trim().replace(/\/+$/, "");
    return GITHUB_REPO_REGEX.test(cleanUrl);
  }, {
    message: "Invalid GitHub repository URL. Format: https://github.com/owner/repo",
  });

export function parseGithubUrl(url: string): { owner: string; repo: string } {
  const cleanUrl = url.trim().replace(/\/+$/, "");
  const match = cleanUrl.match(GITHUB_REPO_REGEX);
  
  if (!match) {
    throw new Error("Invalid GitHub repository URL. Expected format: https://github.com/owner/repo");
  }

  const owner = match[1];
  let repo = match[2];

  if (repo.endsWith(".git")) {
    repo = repo.slice(0, -4);
  }

  return { owner, repo };
}
