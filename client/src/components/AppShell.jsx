import { useMemo, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';

const adminItems = [
  { label: 'Dashboard', to: '/admin/dashboard' },
  { label: 'Classes', to: '/admin/classes' },
  { label: 'Courses', to: '/admin/courses' },
  { label: 'Exams', to: '/admin/exams' },
  { label: 'Students', to: '/admin/students' },
  { label: 'Exam Entry OCR Scan', to: '/admin/exam-entry' },
  { label: 'Results', to: '/admin/results' },
  { label: 'Audit Logs', to: '/admin/audit-logs' },
];

const studentItems = [
  { label: 'Dashboard', to: '/student/dashboard' },
  { label: 'My Results', to: '/student/results' },
  { label: 'Profile', to: '/student/profile' },
];

const pageTitles = [
  { match: (pathname) => pathname === '/admin/dashboard', title: 'Admin Dashboard' },
  { match: (pathname) => pathname === '/admin/classes', title: 'Class Management' },
  { match: (pathname) => pathname === '/admin/courses', title: 'Course Management' },
  { match: (pathname) => pathname === '/admin/exams', title: 'Exam Management' },
  { match: (pathname) => pathname === '/admin/students', title: 'Student Management' },
  { match: (pathname) => pathname === '/admin/exam-entry', title: 'Exam Entry OCR Scan' },
  { match: (pathname) => pathname === '/admin/results', title: 'Result Management' },
  { match: (pathname) => pathname === '/admin/audit-logs', title: 'Audit Logs' },
  { match: (pathname) => pathname === '/student/dashboard', title: 'Student Dashboard' },
  { match: (pathname) => pathname === '/student/results', title: 'My Results' },
  { match: (pathname) => pathname.startsWith('/results/'), title: 'Result Details' },
  { match: (pathname) => pathname === '/student/profile', title: 'Profile' },
];

const AppShell = ({ children }) => {
  const { user, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  const navItems = useMemo(() => (user?.role === 'admin' ? adminItems : studentItems), [user?.role]);
  const currentTitle = pageTitles.find((entry) => entry.match(location.pathname))?.title || 'Academic Workspace';

  const closeMobileNav = () => setMobileNavOpen(false);

  return (
    <div className="min-h-screen bg-stone-100">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px]">
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-72 border-r border-stone-200 bg-white px-6 py-6 transition lg:static lg:translate-x-0 ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Link to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} className="block" onClick={closeMobileNav}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">OCR Exam Entry</p>
            <h1 className="mt-2 text-2xl font-semibold text-stone-900">Academic Result Hub</h1>
          </Link>

          <div className="mt-10 space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMobileNav}
                className={({ isActive }) =>
                  `block rounded-md px-4 py-3 text-sm font-medium transition ${
                    isActive || (item.to === '/admin/results' && location.pathname.startsWith('/results/'))
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="mt-10 border-t border-stone-200 pt-6">
            <p className="text-sm font-semibold text-stone-900">{user?.fullName}</p>
            <p className="mt-1 text-sm text-stone-500">
              {user?.studentId} • {user?.role}
            </p>
            {user?.classId?.className ? (
              <p className="mt-1 text-sm text-stone-500">
                {user.classId.className} ({user.classId.classCode})
              </p>
            ) : null}
          </div>

          <button type="button" className="secondary-button mt-6 w-full" onClick={logout}>
            Log Out
          </button>
        </aside>

        {mobileNavOpen ? (
          <button
            type="button"
            className="fixed inset-0 z-20 bg-stone-950/30 lg:hidden"
            onClick={closeMobileNav}
            aria-label="Close navigation"
          />
        ) : null}

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-10 border-b border-stone-200 bg-stone-100/95 px-4 py-4 backdrop-blur lg:px-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-stone-500">Signed in as {user?.role}</p>
                <h2 className="text-xl font-semibold text-stone-900">{currentTitle}</h2>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="secondary-button lg:hidden"
                  onClick={() => setMobileNavOpen((current) => !current)}
                >
                  Menu
                </button>
                <span className="hidden rounded-md bg-white px-3 py-2 text-sm font-medium text-stone-600 ring-1 ring-stone-200 sm:inline-flex">
                  Local OCR first workflow
                </span>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-8 lg:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
};

export default AppShell;
