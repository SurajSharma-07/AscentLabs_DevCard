import React, { useState } from 'react';
import {
  BookMarked,
  Building2,
  Calendar,
  Check,
  ExternalLink,
  GitFork,
  Link2,
  MapPin,
  Share2,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { formatCompactNumber, formatJoinDate } from '../utils/githubApi.js';

function normalizeWebsiteUrl(rawBlog) {
  if (!rawBlog) return null;
  const trimmed = rawBlog.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function ProfileCard({ profile, stats }) {
  const [copied, setCopied] = useState(false);

  const blogUrl = normalizeWebsiteUrl(profile.blog);
  const joinedLabel = formatJoinDate(profile.created_at);

  const handleCopyShareLink = async () => {
    try {
      const shareUrl = new URL(window.location.href);
      shareUrl.searchParams.set('user', profile.login);
      await navigator.clipboard.writeText(shareUrl.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="card profile-card" aria-label="Developer profile">
      <div className="profile-header">
        <div className="avatar-wrap">
          <img
            src={profile.avatar_url}
            alt={`${profile.name || profile.login}'s GitHub avatar`}
            className="avatar"
            width={104}
            height={104}
          />
          {profile.type === 'Organization' && (
            <span className="org-badge">Org</span>
          )}
        </div>

        <div className="profile-identity">
          <div className="profile-name-row">
            <h2>{profile.name || profile.login}</h2>
            {profile.hireable && (
              <span className="status-pill">Available for hire</span>
            )}
          </div>
          <a
            href={profile.html_url}
            target="_blank"
            rel="noreferrer"
            className="profile-handle mono"
          >
            @{profile.login}
          </a>
          <p className="profile-bio">
            {profile.bio || 'No bio added on GitHub yet.'}
          </p>
        </div>
      </div>

      <div className="profile-meta">
        {profile.company && (
          <span className="meta-item">
            <Building2 size={15} aria-hidden="true" />
            <span>{profile.company}</span>
          </span>
        )}
        {profile.location && (
          <span className="meta-item">
            <MapPin size={15} aria-hidden="true" />
            <span>{profile.location}</span>
          </span>
        )}
        {blogUrl && (
          <a
            href={blogUrl}
            target="_blank"
            rel="noreferrer"
            className="meta-item meta-link"
          >
            <Link2 size={15} aria-hidden="true" />
            <span>{profile.blog.replace(/^https?:\/\//i, '')}</span>
          </a>
        )}
        {joinedLabel && (
          <span className="meta-item">
            <Calendar size={15} aria-hidden="true" />
            <span>Joined {joinedLabel}</span>
          </span>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-label">
            <Users size={14} aria-hidden="true" />
            <span>Followers</span>
          </div>
          <strong className="stat-value mono">
            {formatCompactNumber(profile.followers)}
          </strong>
        </div>

        <div className="stat-box">
          <div className="stat-label">
            <UserCheck size={14} aria-hidden="true" />
            <span>Following</span>
          </div>
          <strong className="stat-value mono">
            {formatCompactNumber(profile.following)}
          </strong>
        </div>

        <div className="stat-box">
          <div className="stat-label">
            <BookMarked size={14} aria-hidden="true" />
            <span>Public Repos</span>
          </div>
          <strong className="stat-value mono">
            {formatCompactNumber(profile.public_repos)}
          </strong>
        </div>

        <div className="stat-box">
          <div className="stat-label">
            <Star size={14} aria-hidden="true" />
            <span>Total Stars</span>
          </div>
          <strong className="stat-value mono">
            {formatCompactNumber(stats.totalStars)}
          </strong>
          <span className="stat-sub mono">
            <GitFork size={11} aria-hidden="true" />
            {formatCompactNumber(stats.totalForks)} forks
          </span>
        </div>
      </div>

      <div className="profile-actions">
        <a
          href={profile.html_url}
          target="_blank"
          rel="noreferrer"
          className="btn-primary btn-sm"
        >
          <span>View on GitHub</span>
          <ExternalLink size={15} aria-hidden="true" />
        </a>
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={handleCopyShareLink}
        >
          {copied ? (
            <>
              <Check size={15} aria-hidden="true" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Share2 size={15} aria-hidden="true" />
              <span>Share Card</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
