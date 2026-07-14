import { GithubRepoMetadata } from "../types";

export async function fetchGithubMetadata(owner: string, repo: string): Promise<GithubRepoMetadata> {
  const token = process.env.GITHUB_TOKEN;
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "Codebase-MRI-App",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `https://api.github.com/repos/${owner}/${repo}`;

  try {
    const response = await fetch(url, {
      headers,
      next: { revalidate: 60 }, // Cache response for 1 minute
    });

    if (response.status === 404) {
      throw new Error("Repository not found or is private.");
    }

    if (response.status === 403) {
      const rateLimitRemaining = response.headers.get("x-ratelimit-remaining");
      if (rateLimitRemaining === "0") {
        throw new Error("GitHub API rate limit exceeded. Please try again later.");
      }
      throw new Error("Access to GitHub API forbidden.");
    }

    if (!response.ok) {
      throw new Error(`GitHub API returned status ${response.status}`);
    }

    const data = await response.json();

    if (data.private) {
      throw new Error("Cannot import private repositories in this version.");
    }

    return {
      owner: data.owner.login,
      repository_name: data.name,
      github_url: data.html_url,
      description: data.description || null,
      default_branch: data.default_branch || "main",
      language: data.language || null,
      stars: data.stargazers_count || 0,
      forks: data.forks_count || 0,
      topics: data.topics || [],
      license: data.license?.spdx_id || data.license?.name || null,
      size: data.size || 0,
      avatar: data.owner.avatar_url || null,
    };
  } catch (error: any) {
    if (error.message.includes("fetch failed")) {
      throw new Error("Network connection failure. Could not reach GitHub API.");
    }
    throw error;
  }
}
