import { describe, expect, it } from 'vitest';
import {
  GitHubApiError,
  computeLanguageBreakdown,
  fetchDevCardData,
  formatCompactNumber,
  normalizeUsername,
  selectTopRepos,
} from './githubApi.js';

function mockResponse(status, body, headersMap = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name) {
        return headersMap[name.toLowerCase()] ?? null;
      },
    },
    async json() {
      return body;
    },
  };
}

describe('normalizeUsername', () => {
  it('trims whitespace and leading @ characters', () => {
    expect(normalizeUsername('  @torvalds  ')).toBe('torvalds');
  });

  it('rejects empty or invalid GitHub usernames', () => {
    expect(() => normalizeUsername('   ')).toThrow(GitHubApiError);
    expect(() => normalizeUsername('bad--name')).toThrow(GitHubApiError);
    expect(() => normalizeUsername('-leading')).toThrow(GitHubApiError);
  });
});

describe('fetchDevCardData', () => {
  it('fetches profile and repos, sums stars/forks, and computes language breakdown', async () => {
    const calls = [];
    const fakeFetch = async (url) => {
      calls.push(url);
      if (url.endsWith('/users/octocat')) {
        return mockResponse(
          200,
          {
            login: 'octocat',
            name: 'The Octocat',
            followers: 15000,
            public_repos: 8,
          },
          { 'x-ratelimit-limit': '60', 'x-ratelimit-remaining': '58' }
        );
      }
      return mockResponse(
        200,
        [
          {
            id: 1,
            name: 'Spoon-Knife',
            stargazers_count: 12000,
            forks_count: 4000,
            language: 'HTML',
            updated_at: '2025-02-01T00:00:00Z',
          },
          {
            id: 2,
            name: 'Hello-World',
            stargazers_count: 2500,
            forks_count: 1800,
            language: 'JavaScript',
            updated_at: '2025-03-01T00:00:00Z',
          },
          {
            id: 3,
            name: 'linguist',
            stargazers_count: 500,
            forks_count: 120,
            language: 'JavaScript',
            updated_at: '2025-01-01T00:00:00Z',
          },
        ],
        { 'x-ratelimit-limit': '60', 'x-ratelimit-remaining': '57' }
      );
    };

    const result = await fetchDevCardData('@octocat', { fetchImpl: fakeFetch });

    expect(calls).toHaveLength(2);
    expect(result.profile.login).toBe('octocat');
    expect(result.stats.totalStars).toBe(15000);
    expect(result.stats.totalForks).toBe(5920);
    expect(result.languageBreakdown.totalWithLanguage).toBe(3);
    expect(result.languageBreakdown.slices[0].language).toBe('JavaScript');
    expect(result.languageBreakdown.slices[0].count).toBe(2);
    expect(result.rateLimit.remaining).toBe(57);
  });

  it('throws a NOT_FOUND GitHubApiError when the user does not exist', async () => {
    const fakeFetch = async () =>
      mockResponse(404, { message: 'Not Found' });

    await expect(
      fetchDevCardData('definitely-not-a-user-xyz999', { fetchImpl: fakeFetch })
    ).rejects.toMatchObject({
      name: 'GitHubApiError',
      code: 'NOT_FOUND',
      status: 404,
    });
  });

  it('throws a RATE_LIMIT GitHubApiError with reset time when GitHub returns 403', async () => {
    const fakeFetch = async () =>
      mockResponse(
        403,
        { message: 'API rate limit exceeded' },
        {
          'x-ratelimit-limit': '60',
          'x-ratelimit-remaining': '0',
          'x-ratelimit-reset': '1760000000',
        }
      );

    await expect(
      fetchDevCardData('torvalds', { fetchImpl: fakeFetch })
    ).rejects.toMatchObject({
      name: 'GitHubApiError',
      code: 'RATE_LIMIT',
      status: 403,
    });
  });

  it('throws a NETWORK_ERROR GitHubApiError when fetch rejects', async () => {
    const fakeFetch = async () => {
      throw new TypeError('Failed to fetch');
    };

    await expect(
      fetchDevCardData('torvalds', { fetchImpl: fakeFetch })
    ).rejects.toMatchObject({
      name: 'GitHubApiError',
      code: 'NETWORK_ERROR',
    });
  });
});

describe('selectTopRepos & computeLanguageBreakdown', () => {
  const sampleRepos = [
    { id: 1, name: 'a', stargazers_count: 10, forks_count: 5, language: 'Python', updated_at: '2025-01-01T00:00:00Z' },
    { id: 2, name: 'b', stargazers_count: 90, forks_count: 2, language: 'TypeScript', updated_at: '2025-02-01T00:00:00Z' },
    { id: 3, name: 'c', stargazers_count: 45, forks_count: 30, language: 'TypeScript', updated_at: '2025-03-01T00:00:00Z' },
    { id: 4, name: 'd', stargazers_count: 5, forks_count: 1, language: null, updated_at: '2025-04-01T00:00:00Z' },
  ];

  it('sorts by stars descending and filters by language', () => {
    const top = selectTopRepos(sampleRepos, { sortBy: 'stars', limit: 2 });
    expect(top.map((r) => r.name)).toEqual(['b', 'c']);

    const pyOnly = selectTopRepos(sampleRepos, { languageFilter: 'Python' });
    expect(pyOnly.map((r) => r.name)).toEqual(['a']);
  });

  it('ignores null languages and calculates accurate percentages', () => {
    const breakdown = computeLanguageBreakdown(sampleRepos);
    expect(breakdown.totalWithLanguage).toBe(3);
    expect(breakdown.slices[0]).toMatchObject({
      language: 'TypeScript',
      count: 2,
      percentage: 66.7,
    });
    expect(breakdown.slices[1]).toMatchObject({
      language: 'Python',
      count: 1,
      percentage: 33.3,
    });
  });

  it('formats compact numbers cleanly', () => {
    expect(formatCompactNumber(950)).toBe('950');
    expect(formatCompactNumber(1450)).toBe('1.5k');
    expect(formatCompactNumber(2000000)).toBe('2M');
  });
});
