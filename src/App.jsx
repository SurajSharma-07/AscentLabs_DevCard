import React, { useCallback, useEffect, useRef, useState } from 'react';
import ErrorBanner from './components/ErrorBanner.jsx';
import LanguageChart from './components/LanguageChart.jsx';
import LoadingSkeleton from './components/LoadingSkeleton.jsx';
import ProfileCard from './components/ProfileCard.jsx';
import RepoGrid from './components/RepoGrid.jsx';
import SearchBar from './components/SearchBar.jsx';
import { fetchDevCardData, GitHubApiError } from './utils/githubApi.js';

const RECENT_STORAGE_KEY = 'devcard_recent_users';
const THEME_STORAGE_KEY = 'devcard_theme';
const DEFAULT_USERNAME = 'SurajSharma-07';

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors in private browsing modes.
  }
  return 'light';
}

function loadRecentUsers() {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function getInitialUsername() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('user');
    if (fromQuery && fromQuery.trim()) return fromQuery.trim();
  } catch {
    // Ignore URL errors.
  }
  return DEFAULT_USERNAME;
}

export default function App() {
  const initialUser = useRef(getInitialUsername());
  const abortRef = useRef(null);

  const [theme, setTheme] = useState(loadInitialTheme);
  const [query, setQuery] = useState(initialUser.current);
  const [activeUsername, setActiveUsername] = useState(initialUser.current);
  const [recentUsers, setRecentUsers] = useState(loadRecentUsers);
  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors.
    }
  }, [theme]);

  const recordRecentUser = useCallback((login) => {
    setRecentUsers((prev) => {
      const next = [
        login,
        ...prev.filter((u) => u.toLowerCase() !== login.toLowerCase()),
      ].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  const lookupUser = useCallback(
    async (rawUsername) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('loading');
      setError(null);
      setSelectedLanguage(null);
      setActiveUsername(String(rawUsername || '').trim().replace(/^@+/, ''));

      try {
        const result = await fetchDevCardData(rawUsername, {
          signal: controller.signal,
        });
        setData(result);
        setStatus('success');
        setActiveUsername(result.profile.login);
        setQuery(result.profile.login);
        recordRecentUser(result.profile.login);

        try {
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set('user', result.profile.login);
          window.history.replaceState(null, '', nextUrl.toString());
        } catch {
          // Ignore URL update errors.
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        const normalizedError =
          err instanceof GitHubApiError
            ? err
            : new GitHubApiError(
                'HTTP_ERROR',
                'Something went wrong while fetching this GitHub profile.'
              );
        setError(normalizedError);
        setStatus('error');
      }
    },
    [recordRecentUser]
  );

  useEffect(() => {
    lookupUser(initialUser.current);
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [lookupUser]);

  const handleSelectUser = (username) => {
    setQuery(username);
    lookupUser(username);
  };

  return (
    <div className="app-shell">
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        onSubmit={lookupUser}
        onSelectUser={handleSelectUser}
        isLoading={status === 'loading'}
        recentUsers={recentUsers}
        activeUsername={data?.profile?.login || activeUsername}
        rateLimit={data?.rateLimit}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
      />

      <main className="main-content">
        {status === 'loading' && (
          <LoadingSkeleton username={activeUsername || query} />
        )}

        {status === 'error' && (
          <ErrorBanner
            error={error}
            onRetry={() => lookupUser(query || activeUsername)}
            onSelectSample={handleSelectUser}
          />
        )}

        {status === 'success' && data && (
          <div className="dashboard-grid">
            <div className="top-row-grid">
              <ProfileCard profile={data.profile} stats={data.stats} />
              <LanguageChart
                breakdown={data.languageBreakdown}
                selectedLanguage={selectedLanguage}
                onSelectLanguage={setSelectedLanguage}
              />
            </div>

            <RepoGrid
              repos={data.repos}
              selectedLanguage={selectedLanguage}
              onClearLanguage={() => setSelectedLanguage(null)}
            />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>
          DevCard · Public GitHub REST API (no token required) · Built for{' '}
          <strong>Ascent Labs</strong>
        </p>
      </footer>
    </div>
  );
}
