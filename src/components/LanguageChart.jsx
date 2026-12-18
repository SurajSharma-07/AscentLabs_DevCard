import React, { useState } from 'react';
import { Code2 } from 'lucide-react';

export default function LanguageChart({
  breakdown,
  selectedLanguage,
  onSelectLanguage,
}) {
  const [hoveredLanguage, setHoveredLanguage] = useState(null);
  const { totalWithLanguage, slices } = breakdown;

  if (!slices || slices.length === 0) {
    return (
      <section className="card chart-card" aria-label="Language breakdown">
        <div className="card-head">
          <div>
            <h3>Language Breakdown</h3>
            <p className="card-subtitle">Primary languages across public repos</p>
          </div>
          <Code2 size={18} className="muted-icon" aria-hidden="true" />
        </div>
        <div className="empty-inline">
          No primary language metadata was found in this user&apos;s public
          repositories.
        </div>
      </section>
    );
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let accumulatedFraction = 0;

  const activeSlice =
    slices.find((s) => s.language === (hoveredLanguage || selectedLanguage)) ||
    null;

  const handleToggleSlice = (slice) => {
    if (slice.isOther) return;
    onSelectLanguage(
      selectedLanguage === slice.language ? null : slice.language
    );
  };

  return (
    <section className="card chart-card" aria-label="Language breakdown">
      <div className="card-head">
        <div>
          <h3>Language Breakdown</h3>
          <p className="card-subtitle">
            Across {totalWithLanguage} repo{totalWithLanguage === 1 ? '' : 's'}{' '}
            with a primary language
          </p>
        </div>
        {selectedLanguage && (
          <button
            type="button"
            className="text-btn"
            onClick={() => onSelectLanguage(null)}
          >
            Clear filter
          </button>
        )}
      </div>

      <div className="chart-body">
        <div className="donut-wrap">
          <svg
            viewBox="0 0 160 160"
            className="donut-svg"
            role="img"
            aria-label="Donut chart of repository languages"
          >
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth="18"
            />
            {slices.map((slice) => {
              const fraction = slice.count / totalWithLanguage;
              const dashLength = Math.max(fraction * circumference - 2, 1.5);
              const dashOffset = -accumulatedFraction * circumference;
              accumulatedFraction += fraction;

              const isHighlighted =
                hoveredLanguage === slice.language ||
                selectedLanguage === slice.language;
              const isDimmed =
                (hoveredLanguage || selectedLanguage) && !isHighlighted;

              return (
                <circle
                  key={slice.language}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={isHighlighted ? 21 : 18}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 80 80)"
                  className={`donut-arc ${slice.isOther ? '' : 'clickable'} ${
                    isDimmed ? 'dimmed' : ''
                  }`}
                  onMouseEnter={() => setHoveredLanguage(slice.language)}
                  onMouseLeave={() => setHoveredLanguage(null)}
                  onClick={() => handleToggleSlice(slice)}
                />
              );
            })}
          </svg>

          <div className="donut-center">
            {activeSlice ? (
              <>
                <span className="donut-center-value mono">
                  {activeSlice.percentage}%
                </span>
                <span className="donut-center-label">{activeSlice.language}</span>
              </>
            ) : (
              <>
                <span className="donut-center-value mono">{slices.length}</span>
                <span className="donut-center-label">
                  {slices.length === 1 ? 'Language' : 'Languages'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="chart-details">
          <div className="stacked-bar" aria-hidden="true">
            {slices.map((slice) => (
              <div
                key={`bar-${slice.language}`}
                className="stacked-segment"
                style={{
                  width: `${slice.percentage}%`,
                  backgroundColor: slice.color,
                  opacity:
                    (hoveredLanguage || selectedLanguage) &&
                    hoveredLanguage !== slice.language &&
                    selectedLanguage !== slice.language
                      ? 0.35
                      : 1,
                }}
              />
            ))}
          </div>

          <ul className="lang-legend">
            {slices.map((slice) => {
              const isSelected = selectedLanguage === slice.language;
              return (
                <li key={slice.language}>
                  <button
                    type="button"
                    className={`lang-row ${isSelected ? 'lang-row-active' : ''}`}
                    onMouseEnter={() => setHoveredLanguage(slice.language)}
                    onMouseLeave={() => setHoveredLanguage(null)}
                    onClick={() => handleToggleSlice(slice)}
                    disabled={slice.isOther}
                    title={
                      slice.isOther
                        ? `Includes: ${slice.otherLanguages.join(', ')}`
                        : `Click to filter repos by ${slice.language}`
                    }
                  >
                    <span className="lang-name">
                      <span
                        className="lang-dot"
                        style={{ backgroundColor: slice.color }}
                        aria-hidden="true"
                      />
                      <span>{slice.language}</span>
                    </span>
                    <span className="lang-metrics mono">
                      <span>{slice.count}</span>
                      <span className="lang-pct">{slice.percentage}%</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
