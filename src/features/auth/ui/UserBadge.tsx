import { Link, useNavigate } from 'react-router-dom';
import { useSessionStore } from '../model/sessionStore';
import { useLogoutMutation } from '../api/mutations';

export function UserBadge() {
  const user = useSessionStore((s) => s.user);
  const logoutMutation = useLogoutMutation();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/login', { replace: true }),
    });
  }

  return (
    <div className="user-badge">
      <span className="user-badge__name">{user.name}</span>
      <Link to="/settings/password" className="user-badge__link">
        修改密码
      </Link>
      <button
        type="button"
        className="user-badge__logout"
        onClick={handleLogout}
        disabled={logoutMutation.isPending}
      >
        登出
      </button>
    </div>
  );
}
