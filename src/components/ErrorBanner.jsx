import React from 'react';
import {
  AlertTriangle,
  Clock,
  RefreshCw,
  UserX,
  WifiOff,
} from 'lucide-react';

const ERROR_CONFIG = {
  NOT_FOUND: {
    title: 'Developer not found',
    icon: UserX,
    tone: 'warn',
  },
  RATE_LIMIT: {
    title: 'GitHub API rate limit reached',
    icon: Clock,
    tone: 'warn',
  },
  NETWORK_ERROR: {
    title: 'Connection problem',
    icon: WifiOff,
    tone: 'danger',
  },
  INVALID_USERNAME: {
    title: 'Check the username',
    icon: AlertTriangle,
    tone: 'warn',
  },
  HTTP_ERROR: {
    title: 'GitHub returned an error',
    icon: AlertTriangle,
    tone: 'danger',
  },
};

export default function ErrorBanner({ error, onRetry, onSelectSample }) {
  if (!error) return null;

  const config = ERROR_CONFIG[error.code] || ERROR_CONFIG.HTTP_ERROR;
  const Icon = config.icon;

  return (
    <section
      className={`card error-card error-${config.tone}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="error-icon-wrap" aria-hidden="true">
        <Icon size={24} />
      </div>
      <div className="error-content">
        <h2>{config.title}</h2>
        <p>{error.message}</p>
        <div className="error-actions">
          {error.code !== 'INVALID_USERNAME' &&
            error.code !== 'NOT_FOUND' &&
            onRetry && (
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={onRetry}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Try Again</span>
              </button>
            )}
          {error.code === 'NOT_FOUND' && onSelectSample && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => onSelectSample('torvalds')}
            >
              Try @torvalds instead
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
