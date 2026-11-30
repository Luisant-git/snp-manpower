import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { authApi } from '../../api/authApi.js';
import { getSession, setSession, clearSession } from '../../data/session.js';

export const isAdminRole = (role) => ['admin', 'super_admin'].includes(String(role || '').toLowerCase());

export default function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [session, setCurrentSession] = useState(getSession);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    authApi.me()
      .then((user) => {
        if (active) {
          const current = setSession(user);
          setCurrentSession(current);
          if (!isAdminRole(current.role)) navigate('/login', { replace: true });
        }
      })
      .catch(() => {
        if (active) {
          clearSession();
          setCurrentSession(null);
          navigate('/login', { replace: true });
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => { active = false; };
  }, [navigate]);

  /* Admin-only guard */
  if (checkingSession) {
    return <div className="container py-5 text-center">Checking administrator session…</div>;
  }
  if (!session || !isAdminRole(session.role)) {
    return null;
  }

  const pageTitle = pathname === '/admin'
    ? 'Dashboard'
    : pathname === '/admin/users'
      ? 'User Management'
      : pathname === '/admin/branches'
        ? 'Branch Master'
        : pathname === '/admin/fee-master'
          ? 'Fee Master'
          : pathname === '/admin/hiring-jobs'
            ? 'Hiring Job Board'
            : pathname === '/admin/applications'
              ? 'Manage Applications'
              : pathname.endsWith('/edit')
                ? 'Edit Application'
                : pathname.startsWith('/admin/application/')
                  ? 'Application Details'
                  : 'Admin';

  const isApplicationsPage = pathname === '/admin/applications';

  return (
    <div className={isApplicationsPage ? 'admin-shell admin-shell-fullwidth' : 'container admin-shell'}>
      {pathname !== '/admin/users' && pathname !== '/admin/branches' && (
        <h1 className="admin-page-title">{pageTitle}</h1>
      )}
      <Outlet />
    </div>
  );
}
