import React from 'react';
import {
  AtSign,
  Loader2,
  Moon,
  Search,
  Sparkles,
  Sun,
  Terminal,
  X,
} from 'lucide-react';

const SAMPLE_USERS = [
  'SurajSharma-07',
  'torvalds',
  'gaearon',
  'sindresorhus',
  'addyosmani',
];

export default function SearchBar({
  query,
  onQueryChange,
  onSubmit,
  onSelectUser,
  isLoading,
  recentUsers,
  activeUsername,
  rateLimit,
  theme,
  onToggleTheme,
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    onSubmit(query);
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-row">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">
              <Terminal size={20} />
            </div>
            <div>
              <div className="brand-title-row">
                <h1>DevCard</h1>
                <span className="brand-badge">Live GitHub API</span>
              </div>
              <p className="brand-subtitle">
                Instant developer profile, language breakdown &amp; top repos
              </p>
            </div>
          </div>

          <div className="header-actions">
            {rateLimit && (
              <span
                className="rate-pill mono"
                title="Unauthenticated GitHub REST API requests remaining this hour"
              >
                API {rateLimit.remaining}/{rateLimit.limit}
              </span>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>

        <form className="search-form" onSubmit={handleFormSubmit} role="search">
          <label htmlFor="github-username-input" className="sr-only">
            GitHub username
          </label>
          <div className="search-input-wrap">
            <AtSign size={18} className="search-prefix-icon" aria-hidden="true" />
            <input
              id="github-username-input"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Type a GitHub username (e.g. torvalds, gaearon)..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className="clear-input-btn"
                onClick={() => onQueryChange('')}
                aria-label="Clear username"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary search-submit-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 size={17} className="spin" aria-hidden="true" />
                <span>Fetching...</span>
              </>
            ) : (
              <>
                <Search size={17} aria-hidden="true" />
                <span>Lookup</span>
              </>
            )}
          </button>
        </form>

        <div className="quick-row">
          <span className="quick-label">
            <Sparkles size={13} aria-hidden="true" />
            Try:
          </span>
          <div className="chip-list">
            {SAMPLE_USERS.map((username) => {
              const isActive =
                activeUsername?.toLowerCase() === username.toLowerCase();
              return (
                <button
                  key={username}
                  type="button"
                  className={`chip ${isActive ? 'chip-active' : ''}`}
                  onClick={() => onSelectUser(username)}
                  disabled={isLoading}
                >
                  @{username}
                </button>
              );
            })}
            {recentUsers
              .filter(
                (recent) =>
                  !SAMPLE_USERS.some(
                    (sample) => sample.toLowerCase() === recent.toLowerCase()
                  )
              )
              .map((username) => {
                const isActive =
                  activeUsername?.toLowerCase() === username.toLowerCase();
                return (
                  <button
                    key={`recent-${username}`}
                    type="button"
                    className={`chip chip-recent ${isActive ? 'chip-active' : ''}`}
                    onClick={() => onSelectUser(username)}
                    disabled={isLoading}
                    title="Recent search"
                  >
                    @{username}
                  </button>
                );
              })}
          </div>
        </div>
      </div>
    </header>
  );
}
