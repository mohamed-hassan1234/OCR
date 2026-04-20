import { useEffect, useState } from 'react';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import classService from '../../services/classService';
import studentService from '../../services/studentService';
import { formatDateTime, getApiError, toSentenceCase } from '../../utils/formatters';

const initialForm = {
  fullName: '',
  studentId: '',
  password: '',
  classId: '',
  gender: '',
  phone: '',
  email: '',
  status: 'active',
};

const StudentManagementPage = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', classId: '' });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadPage = async () => {
    setLoading(true);
    setError('');

    try {
      const [classResponse, studentResponse] = await Promise.all([
        classService.getClasses(),
        studentService.getStudents(filters),
      ]);
      setClasses(classResponse.classes);
      setStudents(studentResponse.students);

      if (!form.classId && classResponse.classes.length) {
        setForm((current) => ({ ...current, classId: classResponse.classes[0]._id }));
      }
      if (studentResponse.students.length && !selectedStudent) {
        setSelectedStudent(studentResponse.students[0]);
      }
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPage();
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
    setEditingId('');
    setForm({
      ...initialForm,
      classId: classes[0]?._id || '',
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = { ...form };
      if (editingId && !payload.password) {
        delete payload.password;
      }

      if (editingId) {
        await studentService.updateStudent(editingId, payload);
        setSuccess('Student updated successfully.');
      } else {
        await studentService.createStudent(payload);
        setSuccess('Student registered successfully.');
      }

      resetForm();
      await loadPage();
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (student) => {
    setEditingId(student._id);
    setSelectedStudent(student);
    setForm({
      fullName: student.fullName || '',
      studentId: student.studentId || '',
      password: '',
      classId: student.classId?._id || student.classId || '',
      gender: student.gender || '',
      phone: student.phone || '',
      email: student.email || '',
      status: student.status || 'active',
    });
  };

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Student Management"
        title="Students"
        description="Register student accounts under classes, edit profile details, and keep login access aligned with active academic records."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <form className="panel p-6 space-y-5" onSubmit={handleSubmit}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-stone-900">{editingId ? 'Edit Student' : 'Register Student'}</h2>
            {editingId ? (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="fullName" className="field-label">
                Full Name
              </label>
              <input id="fullName" name="fullName" className="field-input" value={form.fullName} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="studentId" className="field-label">
                Student ID
              </label>
              <input id="studentId" name="studentId" className="field-input" value={form.studentId} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="classId" className="field-label">
                Class
              </label>
              <select id="classId" name="classId" className="field-input" value={form.classId} onChange={handleFormChange} required>
                <option value="">Select class</option>
                {classes.map((classItem) => (
                  <option key={classItem._id} value={classItem._id}>
                    {classItem.className} ({classItem.classCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="password" className="field-label">
                {editingId ? 'New Password (optional)' : 'Password'}
              </label>
              <input id="password" name="password" type="password" className="field-input" value={form.password} onChange={handleFormChange} required={!editingId} />
            </div>
            <div>
              <label htmlFor="gender" className="field-label">
                Gender
              </label>
              <select id="gender" name="gender" className="field-input" value={form.gender} onChange={handleFormChange}>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="phone" className="field-label">
                Phone
              </label>
              <input id="phone" name="phone" className="field-input" value={form.phone} onChange={handleFormChange} />
            </div>
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input id="email" name="email" className="field-input" value={form.email} onChange={handleFormChange} />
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

          <AlertMessage tone="danger">{error}</AlertMessage>
          <AlertMessage tone="success">{success}</AlertMessage>

          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update Student' : 'Register Student'}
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
                <label htmlFor="classFilter" className="field-label">
                  Class
                </label>
                <select id="classFilter" name="classId" className="field-input" value={filters.classId} onChange={handleFilterChange}>
                  <option value="">All</option>
                  {classes.map((classItem) => (
                    <option key={classItem._id} value={classItem._id}>
                      {classItem.classCode}
                    </option>
                  ))}
                </select>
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
              <button type="button" className="secondary-button" onClick={loadPage}>
                Apply Filters
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setFilters({ search: '', status: '', classId: '' });
                  setTimeout(loadPage, 0);
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="table-shell">
            {loading ? <div className="p-8 text-sm text-stone-600">Loading students...</div> : null}
            {!loading && !students.length ? (
              <EmptyState title="No students found" description="Register a student so OCR scans have valid student records to validate against." />
            ) : null}
            {!loading && students.length ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-stone-50 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Student</th>
                      <th className="px-4 py-3 font-medium">Class</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Updated</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student._id} className="table-row">
                        <td className="px-4 py-3">
                          <p className="font-medium text-stone-900">{student.fullName}</p>
                          <p className="mt-1 text-xs text-stone-500">{student.studentId}</p>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{student.classId?.classCode || 'No class'}</td>
                        <td className="px-4 py-3">
                          <StatusPill status={student.status}>{toSentenceCase(student.status)}</StatusPill>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{formatDateTime(student.updatedAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-3">
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => setSelectedStudent(student)}>
                              View
                            </button>
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => startEdit(student)}>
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

          {selectedStudent ? (
            <section className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Student Details</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-stone-500">Full Name</p>
                  <p className="mt-2 text-stone-900">{selectedStudent.fullName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Student ID</p>
                  <p className="mt-2 text-stone-900">{selectedStudent.studentId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Class</p>
                  <p className="mt-2 text-stone-900">{selectedStudent.classId?.className || 'Unknown class'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Email</p>
                  <p className="mt-2 text-stone-900">{selectedStudent.email || 'Not set'}</p>
                </div>
              </div>
            </section>
          ) : null}
        </section>
      </section>
    </div>
  );
};

export default StudentManagementPage;
