import { useAuth } from './AuthContext';

export function LogoutButton() {
  const { logout } = useAuth();

  return (
    <button
      type="button"
      onClick={() => logout()}
      style={{
        background: 'none',
        border: 'none',
        color: 'var(--color-text-muted)',
        fontSize: 'var(--text-xs)',
        cursor: 'pointer',
      }}
    >
      Log out
    </button>
  );
}
