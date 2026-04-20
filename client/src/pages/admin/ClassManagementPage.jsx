import { useEffect, useState } from 'react';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import classService from '../../services/classService';
import { formatDateTime, getApiError, toSentenceCase } from '../../utils/formatters';

const initialForm = {
  className: '',
  classCode: '',
  department: '',
  academicYear: '',
  semester: '',
  status: 'active',
  description: '',
};

const ClassManagementPage = () => {
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [selectedClass, setSelectedClass] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadClasses = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await classService.getClasses(filters);
      setClasses(response.classes);
      if (response.classes.length && !selectedClass) {
        setSelectedClass(response.classes[0]);
      }
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleFilterChange = (event) => {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleFormChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        await classService.updateClass(editingId, form);
        setSuccess('Class updated successfully.');
      } else {
        await classService.createClass(form);
        setSuccess('Class created successfully.');
      }

      resetForm();
      await loadClasses();
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (classItem) => {
    setEditingId(classItem._id);
    setSelectedClass(classItem);
    setForm({
      className: classItem.className || '',
      classCode: classItem.classCode || '',
      department: classItem.department || '',
      academicYear: classItem.academicYear || '',
      semester: classItem.semester || '',
      status: classItem.status || 'active',
      description: classItem.description || '',
    });
  };

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Class Management"
        title="Classes"
        description="Create, update, activate, deactivate, and review the class records that anchor the rest of the academic structure."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <form className="panel p-6 space-y-5" onSubmit={handleSubmit}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-stone-900">{editingId ? 'Edit Class' : 'Create Class'}</h2>
            {editingId ? (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="className" className="field-label">
                Class Name
              </label>
              <input id="className" name="className" className="field-input" value={form.className} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="classCode" className="field-label">
                Class Code
              </label>
              <input id="classCode" name="classCode" className="field-input" value={form.classCode} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="department" className="field-label">
                Department
              </label>
              <input id="department" name="department" className="field-input" value={form.department} onChange={handleFormChange} />
            </div>
            <div>
              <label htmlFor="academicYear" className="field-label">
                Academic Year
              </label>
              <input id="academicYear" name="academicYear" className="field-input" value={form.academicYear} onChange={handleFormChange} />
            </div>
            <div>
              <label htmlFor="semester" className="field-label">
                Semester
              </label>
              <input id="semester" name="semester" className="field-input" value={form.semester} onChange={handleFormChange} />
            </div>
            <div>
              <label htmlFor="status" className="field-label">
                Status
              </label>
              <select id="status" name="status" className="field-input" value={form.status} onChange={handleFormChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="field-label">
              Description
            </label>
            <textarea id="description" name="description" className="field-textarea" value={form.description} onChange={handleFormChange} />
          </div>

          <AlertMessage tone="danger">{error}</AlertMessage>
          <AlertMessage tone="success">{success}</AlertMessage>

          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update Class' : 'Create Class'}
          </button>
        </form>

        <section className="space-y-6">
          <div className="panel p-6 space-y-4">
            <div className="filter-grid">
              <div>
                <label htmlFor="search" className="field-label">
                  Search
                </label>
                <input id="search" name="search" className="field-input" value={filters.search} onChange={handleFilterChange} />
              </div>
              <div>
                <label htmlFor="statusFilter" className="field-label">
                  Status
                </label>
                <select id="statusFilter" name="status" className="field-input" value={filters.status} onChange={handleFilterChange}>
                  <option value="">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="button" className="secondary-button" onClick={loadClasses}>
                Apply Filters
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setFilters({ search: '', status: '' });
                  setTimeout(loadClasses, 0);
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="table-shell">
            {loading ? <div className="p-8 text-sm text-stone-600">Loading classes...</div> : null}
            {!loading && !classes.length ? (
              <EmptyState title="No classes found" description="Create the first class to start linking courses, exams, and students." />
            ) : null}
            {!loading && classes.length ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-stone-50 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Class</th>
                      <th className="px-4 py-3 font-medium">Department</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Updated</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.map((classItem) => (
                      <tr key={classItem._id} className="table-row">
                        <td className="px-4 py-3">
                          <p className="font-medium text-stone-900">{classItem.className}</p>
                          <p className="mt-1 text-xs text-stone-500">{classItem.classCode}</p>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{classItem.department || 'Not set'}</td>
                        <td className="px-4 py-3">
                          <StatusPill status={classItem.status}>{toSentenceCase(classItem.status)}</StatusPill>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{formatDateTime(classItem.updatedAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-3">
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => setSelectedClass(classItem)}>
                              View
                            </button>
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => startEdit(classItem)}>
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>

          {selectedClass ? (
            <section className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Class Details</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-stone-500">Name</p>
                  <p className="mt-2 text-stone-900">{selectedClass.className}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Code</p>
                  <p className="mt-2 text-stone-900">{selectedClass.classCode}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Academic Year</p>
                  <p className="mt-2 text-stone-900">{selectedClass.academicYear || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Semester</p>
                  <p className="mt-2 text-stone-900">{selectedClass.semester || 'Not set'}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-stone-500">Description</p>
                  <p className="mt-2 text-stone-900">{selectedClass.description || 'No description provided.'}</p>
                </div>
              </div>
            </section>
          ) : null}
        </section>
      </section>
    </div>
  );
};

export default ClassManagementPage;
