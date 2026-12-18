const GITHUB_API_BASE = 'https://api.github.com';

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  'Jupyter Notebook': '#DA5B0B',
  Lua: '#000080',
  R: '#198CE7',
  Scala: '#c22d40',
  Elixir: '#6e4a7e',
  Haskell: '#5e5086',
  Zig: '#ec915c',
  Dockerfile: '#384d54',
  Makefile: '#427819',
  Other: '#94a3b8',
};

const FALLBACK_PALETTE = [
  '#6366f1',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#14b8a6',
];

/**
 * Typed error for GitHub REST API failures so the UI can show tailored guidance.
 */
export class GitHubApiError extends Error {
  constructor(code, message, { status = null, resetAt = null } = {}) {
    super(message);
    this.name = 'GitHubApiError';
    this.code = code;
    this.status = status;
    this.resetAt = resetAt;
  }
}

/**
 * Returns a consistent hex color for a repository's primary language.
 */
export function getLanguageColor(language) {
  if (!language) return LANGUAGE_COLORS.Other;
  if (LANGUAGE_COLORS[language]) return LANGUAGE_COLORS[language];

  let hash = 0;
  for (let i = 0; i < language.length; i += 1) {
    hash = (hash * 31 + language.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length];
}

/**
 * Normalizes and validates a GitHub username before sending an API request.
 */
export function normalizeUsername(rawUsername) {
  const trimmed = String(rawUsername ?? '')
    .trim()
    .replace(/^@+/, '');

  if (!trimmed) {
    throw new GitHubApiError(
      'INVALID_USERNAME',
      'Please enter a GitHub username to look up.'
    );
  }

  const validPattern = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
  if (!validPattern.test(trimmed)) {
    throw new GitHubApiError(
      'INVALID_USERNAME',
      `"${trimmed}" is not a valid GitHub username. Usernames can contain letters, numbers, and single hyphens.`
    );
  }

  return trimmed;
}

/**
 * Formats a Unix epoch timestamp (in seconds) to a readable local time string.
 */
export function formatResetTime(unixSeconds) {
  const numeric = Number(unixSeconds);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  const date = new Date(numeric * 1000);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function extractRateLimit(headers) {
  if (!headers || typeof headers.get !== 'function') return null;
  const limit = Number(headers.get('x-ratelimit-limit'));
  const remaining = Number(headers.get('x-ratelimit-remaining'));
  const resetRaw = headers.get('x-ratelimit-reset');
  if (!Number.isFinite(limit) || !Number.isFinite(remaining)) return null;
  return {
    limit,
    remaining,
    resetTime: formatResetTime(resetRaw),
    resetEpoch: Number(resetRaw) || null,
  };
}

async function fetchGitHubJson(url, { signal, fetchImpl = fetch } = {}) {
  let response;
  try {
    response = await fetchImpl(url, {
      signal,
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }
    throw new GitHubApiError(
      'NETWORK_ERROR',
      'Unable to reach GitHub right now. Check your internet connection and try again.'
    );
  }

  const rateLimit = extractRateLimit(response.headers);

  if (!response.ok) {
    let payloadMessage = '';
    try {
      const errorBody = await response.json();
      payloadMessage = errorBody?.message || '';
    } catch {
      payloadMessage = '';
    }

    if (response.status === 404) {
      throw new GitHubApiError('NOT_FOUND', 'GitHub user not found.', {
        status: 404,
      });
    }

    const isRateLimited =
      response.status === 429 ||
      (response.status === 403 &&
        (rateLimit?.remaining === 0 ||
          /rate limit/i.test(payloadMessage)));

    if (isRateLimited) {
      const resetNote = rateLimit?.resetTime
        ? ` Limit resets around ${rateLimit.resetTime}.`
        : ' Please wait a few minutes before trying again.';
      throw new GitHubApiError(
        'RATE_LIMIT',
        `GitHub's public API rate limit was reached (60 requests/hour without a token).${resetNote}`,
        {
          status: response.status,
          resetAt: rateLimit?.resetTime || null,
        }
      );
    }

    throw new GitHubApiError(
      'HTTP_ERROR',
      payloadMessage
        ? `GitHub API error (${response.status}): ${payloadMessage}`
        : `GitHub returned an unexpected error (HTTP ${response.status}).`,
      { status: response.status }
    );
  }

  try {
    const data = await response.json();
    return { data, rateLimit };
  } catch {
    throw new GitHubApiError(
      'HTTP_ERROR',
      'Received an unreadable response from the GitHub API.',
      { status: response.status }
    );
  }
}

/**
 * Computes repository primary-language distribution for the Language Breakdown chart.
 */
export function computeLanguageBreakdown(repos, maxSlices = 6) {
  const counts = new Map();
  let totalWithLanguage = 0;

  for (const repo of repos || []) {
    if (!repo?.language) continue;
    totalWithLanguage += 1;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }

  if (totalWithLanguage === 0) {
    return { totalWithLanguage: 0, slices: [] };
  }

  const sorted = [...counts.entries()]
    .map(([language, count]) => ({
      language,
      count,
      percentage: Number(((count / totalWithLanguage) * 100).toFixed(1)),
      color: getLanguageColor(language),
      isOther: false,
    }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));

  if (sorted.length <= maxSlices) {
    return { totalWithLanguage, slices: sorted };
  }

  const primary = sorted.slice(0, maxSlices - 1);
  const rest = sorted.slice(maxSlices - 1);
  const otherCount = rest.reduce((sum, item) => sum + item.count, 0);

  return {
    totalWithLanguage,
    slices: [
      ...primary,
      {
        language: 'Other',
        count: otherCount,
        percentage: Number(((otherCount / totalWithLanguage) * 100).toFixed(1)),
        color: LANGUAGE_COLORS.Other,
        isOther: true,
        otherLanguages: rest.map((r) => r.language),
      },
    ],
  };
}

/**
 * Filters and sorts repositories for display in the Top Repositories grid.
 */
export function selectTopRepos(
  repos,
  { sortBy = 'stars', limit = 6, languageFilter = null } = {}
) {
  const list = Array.isArray(repos) ? repos : [];

  const filtered =
    languageFilter && languageFilter !== 'All'
      ? list.filter((repo) => repo.language === languageFilter)
      : list;

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'updated') {
      return new Date(b.updated_at) - new Date(a.updated_at);
    }
    if (sortBy === 'forks') {
      return (
        (b.forks_count || 0) - (a.forks_count || 0) ||
        (b.stargazers_count || 0) - (a.stargazers_count || 0)
      );
    }
    // Default: 'stars'
    return (
      (b.stargazers_count || 0) - (a.stargazers_count || 0) ||
      (b.forks_count || 0) - (a.forks_count || 0) ||
      new Date(b.updated_at) - new Date(a.updated_at)
    );
  });

  return limit ? sorted.slice(0, limit) : sorted;
}

/**
 * Fetches a GitHub user's profile and public repositories using async/await.
 */
export async function fetchDevCardData(
  rawUsername,
  { signal, fetchImpl = fetch } = {}
) {
  const username = normalizeUsername(rawUsername);
  const encoded = encodeURIComponent(username);

  let profileResponse;
  try {
    profileResponse = await fetchGitHubJson(
      `${GITHUB_API_BASE}/users/${encoded}`,
      { signal, fetchImpl }
    );
  } catch (error) {
    if (error instanceof GitHubApiError && error.code === 'NOT_FOUND') {
      throw new GitHubApiError(
        'NOT_FOUND',
        `No GitHub profile found for "@${username}". Double-check the spelling or try another username.`,
        { status: 404 }
      );
    }
    throw error;
  }

  const reposResponse = await fetchGitHubJson(
    `${GITHUB_API_BASE}/users/${encoded}/repos?per_page=100&sort=updated`,
    { signal, fetchImpl }
  );

  const profile = profileResponse.data;
  const repos = Array.isArray(reposResponse.data) ? reposResponse.data : [];

  const totalStars = repos.reduce(
    (sum, repo) => sum + (repo.stargazers_count || 0),
    0
  );
  const totalForks = repos.reduce(
    (sum, repo) => sum + (repo.forks_count || 0),
    0
  );

  return {
    profile,
    repos,
    stats: {
      totalStars,
      totalForks,
      analyzedRepoCount: repos.length,
    },
    languageBreakdown: computeLanguageBreakdown(repos),
    rateLimit: reposResponse.rateLimit || profileResponse.rateLimit,
  };
}

export function formatCompactNumber(value) {
  const num = Number(value) || 0;
  if (num >= 1_000_000) {
    const rounded = Math.round((num / 1_000_000) * 10) / 10;
    return `${rounded}M`;
  }
  if (num >= 1_000) {
    const rounded = Math.round((num / 1_000) * 10) / 10;
    return `${rounded}k`;
  }
  return String(num);
}

export function formatJoinDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function formatRelativeDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffDays = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears}y ago`;
}
