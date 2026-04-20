import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { getApiError } from '../utils/formatters';

const studentImage = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=80';
const adminImage = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80';

const LoginPage = ({ mode = 'student' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login } = useAuth();
  const isAdmin = mode === 'admin';
  const [form, setForm] = useState({
    studentId: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
  }

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(form, mode);
      navigate(location.state?.from || (isAdmin ? '/admin/dashboard' : '/student/dashboard'), { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.25fr_minmax(420px,0.75fr)]">
      <section
        className="relative hidden min-h-screen overflow-hidden lg:block"
        style={{
          backgroundImage: `linear-gradient(rgba(12, 74, 110, 0.48), rgba(5, 46, 22, 0.42)), url(${isAdmin ? adminImage : studentImage})`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      >
        <div className="absolute inset-0 flex flex-col justify-end px-12 py-14 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.24em]">
            {isAdmin ? 'Admin OCR Workflow' : 'Student Result Access'}
          </p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight">
            {isAdmin
              ? 'Manage classes, courses, exams, students, and local OCR exam-entry scans from one secure academic workspace.'
              : 'Sign in to review only the result records saved under your student account.'}
          </h1>
          <p className="mt-4 max-w-lg text-base text-white/85">
            {isAdmin
              ? 'The scan page uses local OCR first, validates the extracted paper data against the selected class, course, exam, and student, and only saves a result when every rule passes.'
              : 'Students cannot scan papers or manage academic records. This portal is only for viewing your own saved results and profile details.'}
          </p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10">
        <div className="panel w-full max-w-md p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
            {isAdmin ? 'Administrator Access' : 'Student Access'}
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-stone-900">
            {isAdmin ? 'Admin Login' : 'Student Login'}
          </h2>
          <p className="mt-3 text-sm text-stone-600">
            {isAdmin
              ? 'Use your admin credentials to manage academic setup and process OCR exam entries.'
              : 'Use your student ID and password to open your dashboard and result history.'}
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="studentId" className="field-label">
                {isAdmin ? 'Admin ID' : 'Student ID'}
              </label>
              <input
                id="studentId"
                name="studentId"
                type="text"
                className="field-input"
                placeholder={isAdmin ? 'Enter admin ID' : 'Enter student ID'}
                value={form.studentId}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="field-input"
                placeholder="Enter password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>

            {error ? (
              <div className="rounded-md bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">{error}</div>
            ) : null}

            <button type="submit" className="primary-button w-full" disabled={loading}>
              {loading ? 'Signing In...' : isAdmin ? 'Login as Admin' : 'Login as Student'}
            </button>
          </form>

          <div className="mt-8 rounded-md bg-stone-50 px-4 py-4 text-sm text-stone-600 ring-1 ring-stone-200">
            {isAdmin
              ? 'Admins can create classes, courses, exams, and students, then use the OCR scan page to validate and save exam results.'
              : 'Students can only view results that have already been validated and saved by the admin workflow.'}
          </div>

          <p className="mt-6 text-sm text-stone-500">
            {isAdmin ? 'Need the student portal instead?' : 'Need the admin portal instead?'}
            <Link className="ml-1 font-semibold text-brand-700" to={isAdmin ? '/login' : '/admin/login'}>
              {isAdmin ? 'Open student login' : 'Open admin login'}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
