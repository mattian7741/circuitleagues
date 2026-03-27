/**
 * Logged-in indicator: avatar + identifier. Click to reveal Profile and Logout.
 */

import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { api } from '@/core/api';

const AVATAR_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%239ca3af"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>'
);

interface ProfileIndicatorProps {
  onProfileClick: () => void;
}

export function ProfileIndicator({ onProfileClick }: ProfileIndicatorProps) {
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [pictureUrl, setPictureUrl] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ profile_picture_url?: string | null }>('/profile').then((res) => {
      setPictureUrl(res.data?.profile_picture_url ?? null);
    });
    const onUpdate = () => {
      api.get<{ profile_picture_url?: string | null }>('/profile').then((res) => {
        setPictureUrl(res.data?.profile_picture_url ?? null);
      });
    };
    window.addEventListener('profile-picture-updated', onUpdate);
    return () => window.removeEventListener('profile-picture-updated', onUpdate);
  }, []);

  if (!session) return null;

  const identifier = session.identifier || '';

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          padding: 'var(--space-1) var(--space-2)',
          background: 'none',
          border: '1px solid var(--color-border)',
          borderRadius: '8px',
          cursor: 'pointer',
          color: 'var(--color-text)',
        }}
      >
        <img
          src={pictureUrl || AVATAR_PLACEHOLDER}
          alt=""
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            objectFit: 'cover',
          }}
        />
        <span style={{ fontSize: 'var(--text-sm)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {identifier}
        </span>
        <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>▼</span>
      </button>

      {open && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 10,
            }}
            onClick={() => setOpen(false)}
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '100%',
              marginTop: 'var(--space-1)',
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              minWidth: 140,
              zIndex: 20,
              overflow: 'hidden',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onProfileClick();
              }}
              style={{
                display: 'block',
                width: '100%',
                padding: 'var(--space-3) var(--space-4)',
                background: 'none',
                border: 'none',
                textAlign: 'left',
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text)',
                cursor: 'pointer',
              }}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              style={{
                display: 'block',
                width: '100%',
                padding: 'var(--space-3) var(--space-4)',
                background: 'none',
                border: 'none',
                textAlign: 'left',
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
              }}
            >
              Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
