import { useState } from 'react';

import authService from '../services/authService';
import { getApiError } from '../utils/formatters';

const initialFormState = {
  fullName: '',
  studentId: '',
  password: '',
  className: '',
};

const RegisterPage = () => {
  const [form, setForm] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
    setSuccess('');

    try {
      await authService.register(form);
      setSuccess(`Student ${form.studentId.toUpperCase()} registered successfully.`);
      setForm(initialFormState);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <section className="panel overflow-hidden">
        <div className="border-b border-stone-200 bg-stone-50 px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">Admin Only</p>
          <h3 className="mt-2 text-2xl font-semibold text-stone-900">Register Student</h3>
          <p className="mt-2 max-w-2xl text-sm text-stone-600">
            Create student accounts for the exam result processing workflow. Each student will later sign in and capture the exam paper or answer sheet from their dashboard.
          </p>
        </div>

        <form className="grid gap-6 px-6 py-6 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="md:col-span-2">
            <label htmlFor="fullName" className="field-label">
              Full Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className="field-input"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Student full name"
              required
            />
          </div>

          <div>
            <label htmlFor="studentId" className="field-label">
              Student ID
            </label>
            <input
              id="studentId"
              name="studentId"
              type="text"
              className="field-input"
              value={form.studentId}
              onChange={handleChange}
              placeholder="Example: STU1024"
              required
            />
          </div>

          <div>
            <label htmlFor="className" className="field-label">
              Class or Department
            </label>
            <input
              id="className"
              name="className"
              type="text"
              className="field-input"
              value={form.className}
              onChange={handleChange}
              placeholder="Computer Science"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="password" className="field-label">
              Temporary Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="field-input"
              value={form.password}
              onChange={handleChange}
              placeholder="Set an initial password"
              required
            />
          </div>

          <div className="md:col-span-2 space-y-4">
            {error ? (
              <div className="rounded-md bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">{error}</div>
            ) : null}
            {success ? (
              <div className="rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-emerald-200">
                {success}
              </div>
            ) : null}
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button type="submit" className="primary-button min-w-44" disabled={loading}>
              {loading ? 'Registering...' : 'Register Student'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default RegisterPage;

