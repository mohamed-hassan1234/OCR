import { useEffect, useMemo, useState } from 'react';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import classService from '../../services/classService';
import courseService from '../../services/courseService';
import { formatDateTime, getApiError, toSentenceCase } from '../../utils/formatters';

const initialForm = {
  courseTitle: '',
  courseCode: '',
  classId: '',
  creditHours: 0,
  semester: '',
  academicYear: '',
  instructorName: '',
  status: 'active',
  description: '',
};

const CourseManagementPage = () => {
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', classId: '' });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const classLookup = useMemo(
    () => Object.fromEntries(classes.map((item) => [item._id, item])),
    [classes]
  );

  const loadPage = async () => {
    setLoading(true);
    setError('');

    try {
      const [classResponse, courseResponse] = await Promise.all([
        classService.getClasses(),
        courseService.getCourses(filters),
      ]);
      setClasses(classResponse.classes);
      setCourses(courseResponse.courses);

      if (!form.classId && classResponse.classes.length) {
        setForm((current) => ({ ...current, classId: classResponse.classes[0]._id }));
      }
      if (courseResponse.courses.length && !selectedCourse) {
        setSelectedCourse(courseResponse.courses[0]);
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
      const payload = {
        ...form,
        creditHours: Number(form.creditHours || 0),
      };

      if (editingId) {
        await courseService.updateCourse(editingId, payload);
        setSuccess('Course updated successfully.');
      } else {
        await courseService.createCourse(payload);
        setSuccess('Course created successfully.');
      }

      resetForm();
      await loadPage();
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (course) => {
    setEditingId(course._id);
    setSelectedCourse(course);
    setForm({
      courseTitle: course.courseTitle || '',
      courseCode: course.courseCode || '',
      classId: course.classId?._id || course.classId || '',
      creditHours: course.creditHours || 0,
      semester: course.semester || '',
      academicYear: course.academicYear || '',
      instructorName: course.instructorName || '',
      status: course.status || 'active',
      description: course.description || '',
    });
  };

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Course Management"
        title="Courses"
        description="Link courses to classes, maintain academic year details, and keep course records active or inactive as needed."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <form className="panel p-6 space-y-5" onSubmit={handleSubmit}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-stone-900">{editingId ? 'Edit Course' : 'Create Course'}</h2>
            {editingId ? (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="courseTitle" className="field-label">
                Course Title
              </label>
              <input id="courseTitle" name="courseTitle" className="field-input" value={form.courseTitle} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="courseCode" className="field-label">
                Course Code
              </label>
              <input id="courseCode" name="courseCode" className="field-input" value={form.courseCode} onChange={handleFormChange} required />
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
              <label htmlFor="creditHours" className="field-label">
                Credit Hours
              </label>
              <input id="creditHours" name="creditHours" type="number" className="field-input" value={form.creditHours} onChange={handleFormChange} />
            </div>
            <div>
              <label htmlFor="semester" className="field-label">
                Semester
              </label>
              <input id="semester" name="semester" className="field-input" value={form.semester} onChange={handleFormChange} />
            </div>
            <div>
              <label htmlFor="academicYear" className="field-label">
                Academic Year
              </label>
              <input id="academicYear" name="academicYear" className="field-input" value={form.academicYear} onChange={handleFormChange} />
            </div>
            <div>
              <label htmlFor="instructorName" className="field-label">
                Instructor Name
              </label>
              <input id="instructorName" name="instructorName" className="field-input" value={form.instructorName} onChange={handleFormChange} />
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
            {saving ? 'Saving...' : editingId ? 'Update Course' : 'Create Course'}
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
            {loading ? <div className="p-8 text-sm text-stone-600">Loading courses...</div> : null}
            {!loading && !courses.length ? (
              <EmptyState title="No courses found" description="Create a course and link it to a valid class to continue the academic setup." />
            ) : null}
            {!loading && courses.length ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-stone-50 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Course</th>
                      <th className="px-4 py-3 font-medium">Class</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Updated</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => (
                      <tr key={course._id} className="table-row">
                        <td className="px-4 py-3">
                          <p className="font-medium text-stone-900">{course.courseTitle}</p>
                          <p className="mt-1 text-xs text-stone-500">{course.courseCode}</p>
                        </td>
                        <td className="px-4 py-3 text-stone-700">
                          {course.classId?.classCode || classLookup[course.classId]?.classCode || 'Unknown'}
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill status={course.status}>{toSentenceCase(course.status)}</StatusPill>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{formatDateTime(course.updatedAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-3">
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => setSelectedCourse(course)}>
                              View
                            </button>
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => startEdit(course)}>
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

          {selectedCourse ? (
            <section className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Course Details</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-stone-500">Title</p>
                  <p className="mt-2 text-stone-900">{selectedCourse.courseTitle}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Code</p>
                  <p className="mt-2 text-stone-900">{selectedCourse.courseCode}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Linked Class</p>
                  <p className="mt-2 text-stone-900">{selectedCourse.classId?.className || 'Unknown class'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Instructor</p>
                  <p className="mt-2 text-stone-900">{selectedCourse.instructorName || 'Not set'}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-stone-500">Description</p>
                  <p className="mt-2 text-stone-900">{selectedCourse.description || 'No description provided.'}</p>
                </div>
              </div>
            </section>
          ) : null}
        </section>
      </section>
    </div>
  );
};

export default CourseManagementPage;
