import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  FolderGit2,
  GitFork,
  Star,
  X,
} from 'lucide-react';
import {
  formatCompactNumber,
  formatRelativeDate,
  getLanguageColor,
  selectTopRepos,
} from '../utils/githubApi.js';

const SORT_OPTIONS = [
  { id: 'stars', label: 'Most Starred' },
  { id: 'updated', label: 'Recently Updated' },
  { id: 'forks', label: 'Most Forked' },
];

export default function RepoGrid({
  repos,
  selectedLanguage,
  onClearLanguage,
}) {
  const [sortBy, setSortBy] = useState('stars');
  const [showAll, setShowAll] = useState(false);

  const matchingRepos = selectTopRepos(repos, {
    sortBy,
    limit: null,
    languageFilter: selectedLanguage,
  });

  const visibleRepos = showAll ? matchingRepos : matchingRepos.slice(0, 6);

  return (
    <section className="card repos-card" aria-label="Top repositories">
      <div className="repos-head">
        <div className="repos-title-group">
          <div className="repos-title-row">
            <h3>Top Repositories</h3>
            <span className="count-pill mono">{matchingRepos.length}</span>
            {selectedLanguage && (
              <button
                type="button"
                className="filter-pill"
                onClick={onClearLanguage}
              >
                <span>{selectedLanguage}</span>
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="card-subtitle">
            Sorted from up to 100 latest public repositories
          </p>
        </div>

        <div className="sort-tabs" role="tablist" aria-label="Sort repositories">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={sortBy === option.id}
              className={`sort-tab ${sortBy === option.id ? 'sort-tab-active' : ''}`}
              onClick={() => setSortBy(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {visibleRepos.length === 0 ? (
        <div className="empty-inline">
          <FolderGit2 size={20} aria-hidden="true" />
          <span>
            {selectedLanguage
              ? `No repositories found with primary language "${selectedLanguage}".`
              : 'This account has no public repositories yet.'}
          </span>
        </div>
      ) : (
        <>
          <div className="repo-grid">
            {visibleRepos.map((repo) => (
              <article key={repo.id} className="repo-item">
                <div className="repo-top">
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="repo-name"
                  >
                    <span>{repo.name}</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                  {repo.fork && <span className="fork-badge">Fork</span>}
                </div>

                <p className="repo-desc">
                  {repo.description || 'No description provided.'}
                </p>

                <div className="repo-footer">
                  <span className="repo-lang">
                    <span
                      className="lang-dot"
                      style={{
                        backgroundColor: getLanguageColor(repo.language),
                      }}
                      aria-hidden="true"
                    />
                    <span>{repo.language || 'Unknown'}</span>
                  </span>

                  <div className="repo-metrics mono">
                    <span title={`${repo.stargazers_count} stars`}>
                      <Star size={13} aria-hidden="true" />
                      {formatCompactNumber(repo.stargazers_count)}
                    </span>
                    <span title={`${repo.forks_count} forks`}>
                      <GitFork size={13} aria-hidden="true" />
                      {formatCompactNumber(repo.forks_count)}
                    </span>
                    <span
                      className="repo-updated"
                      title={`Updated ${new Date(repo.updated_at).toLocaleDateString()}`}
                    >
                      <Clock size={12} aria-hidden="true" />
                      {formatRelativeDate(repo.updated_at)}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {matchingRepos.length > 6 && (
            <div className="repos-more">
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll
                  ? 'Show top 6 only'
                  : `Show all ${matchingRepos.length} repositories`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
