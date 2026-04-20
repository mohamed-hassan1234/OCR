import { useEffect, useMemo, useState } from 'react';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import classService from '../../services/classService';
import courseService from '../../services/courseService';
import examService from '../../services/examService';
import { formatDate, formatDateTime, getApiError, toSentenceCase } from '../../utils/formatters';

const initialForm = {
  examTitle: '',
  examType: 'Midterm',
  examCode: '',
  classId: '',
  courseId: '',
  totalMarks: 100,
  passMark: 50,
  examDate: '',
  status: 'active',
  description: '',
};

const ExamManagementPage = () => {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', classId: '', courseId: '', examType: '' });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [selectedExam, setSelectedExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const filteredFormCourses = useMemo(
    () => courses.filter((course) => !form.classId || String(course.classId?._id || course.classId) === String(form.classId)),
    [courses, form.classId]
  );

  const filteredCourseOptions = useMemo(
    () => courses.filter((course) => !filters.classId || String(course.classId?._id || course.classId) === String(filters.classId)),
    [courses, filters.classId]
  );

  const loadPage = async () => {
    setLoading(true);
    setError('');

    try {
      const [classResponse, courseResponse, examResponse] = await Promise.all([
        classService.getClasses(),
        courseService.getCourses(),
        examService.getExams(filters),
      ]);
      setClasses(classResponse.classes);
      setCourses(courseResponse.courses);
      setExams(examResponse.exams);

      if (!form.classId && classResponse.classes.length) {
        setForm((current) => ({ ...current, classId: classResponse.classes[0]._id }));
      }
      if (examResponse.exams.length && !selectedExam) {
        setSelectedExam(examResponse.exams[0]);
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

  useEffect(() => {
    if (form.classId && !filteredFormCourses.find((course) => String(course._id) === String(form.courseId))) {
      setForm((current) => ({ ...current, courseId: filteredFormCourses[0]?._id || '' }));
    }
  }, [filteredFormCourses, form.classId]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({
      ...current,
      [name]: value,
      ...(name === 'classId' ? { courseId: '' } : {}),
    }));
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'classId' ? { courseId: '' } : {}),
    }));
  };

  const resetForm = () => {
    setEditingId('');
    setForm({
      ...initialForm,
      classId: classes[0]?._id || '',
      courseId: '',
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
        totalMarks: Number(form.totalMarks),
        passMark: Number(form.passMark),
      };

      if (editingId) {
        await examService.updateExam(editingId, payload);
        setSuccess('Exam updated successfully.');
      } else {
        await examService.createExam(payload);
        setSuccess('Exam created successfully.');
      }

      resetForm();
      await loadPage();
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (exam) => {
    setEditingId(exam._id);
    setSelectedExam(exam);
    setForm({
      examTitle: exam.examTitle || '',
      examType: exam.examType || 'Midterm',
      examCode: exam.examCode || '',
      classId: exam.classId?._id || exam.classId || '',
      courseId: exam.courseId?._id || exam.courseId || '',
      totalMarks: exam.totalMarks || 100,
      passMark: exam.passMark || 50,
      examDate: exam.examDate ? new Date(exam.examDate).toISOString().slice(0, 10) : '',
      status: exam.status || 'active',
      description: exam.description || '',
    });
  };

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Exam Management"
        title="Exams"
        description="Define the exam catalogue that OCR result entry validates against, including pass marks, course ownership, and academic context."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <form className="panel p-6 space-y-5" onSubmit={handleSubmit}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-stone-900">{editingId ? 'Edit Exam' : 'Create Exam'}</h2>
            {editingId ? (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="examTitle" className="field-label">
                Exam Title
              </label>
              <input id="examTitle" name="examTitle" className="field-input" value={form.examTitle} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="examType" className="field-label">
                Exam Type
              </label>
              <select id="examType" name="examType" className="field-input" value={form.examType} onChange={handleFormChange}>
                {['Midterm', 'Final', 'Quiz', 'Assignment Test', 'Retake'].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="examCode" className="field-label">
                Exam Code
              </label>
              <input id="examCode" name="examCode" className="field-input" value={form.examCode} onChange={handleFormChange} required />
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
              <label htmlFor="courseId" className="field-label">
                Course
              </label>
              <select id="courseId" name="courseId" className="field-input" value={form.courseId} onChange={handleFormChange} required>
                <option value="">Select course</option>
                {filteredFormCourses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.courseTitle} ({course.courseCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="totalMarks" className="field-label">
                Total Marks
              </label>
              <input id="totalMarks" name="totalMarks" type="number" className="field-input" value={form.totalMarks} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="passMark" className="field-label">
                Pass Mark
              </label>
              <input id="passMark" name="passMark" type="number" className="field-input" value={form.passMark} onChange={handleFormChange} required />
            </div>
            <div>
              <label htmlFor="examDate" className="field-label">
                Exam Date
              </label>
              <input id="examDate" name="examDate" type="date" className="field-input" value={form.examDate} onChange={handleFormChange} required />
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
            {saving ? 'Saving...' : editingId ? 'Update Exam' : 'Create Exam'}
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
                <label htmlFor="courseFilter" className="field-label">
                  Course
                </label>
                <select id="courseFilter" name="courseId" className="field-input" value={filters.courseId} onChange={handleFilterChange}>
                  <option value="">All</option>
                  {filteredCourseOptions.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.courseCode}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="examTypeFilter" className="field-label">
                  Exam Type
                </label>
                <select id="examTypeFilter" name="examType" className="field-input" value={filters.examType} onChange={handleFilterChange}>
                  <option value="">All</option>
                  {['Midterm', 'Final', 'Quiz', 'Assignment Test', 'Retake'].map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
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
                  setFilters({ search: '', status: '', classId: '', courseId: '', examType: '' });
                  setTimeout(loadPage, 0);
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="table-shell">
            {loading ? <div className="p-8 text-sm text-stone-600">Loading exams...</div> : null}
            {!loading && !exams.length ? (
              <EmptyState title="No exams found" description="Create an exam after linking a course to a class." />
            ) : null}
            {!loading && exams.length ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-stone-50 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Exam</th>
                      <th className="px-4 py-3 font-medium">Course</th>
                      <th className="px-4 py-3 font-medium">Marks</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exams.map((exam) => (
                      <tr key={exam._id} className="table-row">
                        <td className="px-4 py-3">
                          <p className="font-medium text-stone-900">{exam.examTitle}</p>
                          <p className="mt-1 text-xs text-stone-500">
                            {exam.examCode} • {exam.examType}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{exam.courseId?.courseCode || 'Unknown course'}</td>
                        <td className="px-4 py-3 text-stone-700">
                          {exam.passMark}/{exam.totalMarks} pass/total
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill status={exam.status}>{toSentenceCase(exam.status)}</StatusPill>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-3">
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => setSelectedExam(exam)}>
                              View
                            </button>
                            <button type="button" className="text-sm font-semibold text-brand-700" onClick={() => startEdit(exam)}>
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

          {selectedExam ? (
            <section className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Exam Details</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-stone-500">Exam</p>
                  <p className="mt-2 text-stone-900">{selectedExam.examTitle}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Date</p>
                  <p className="mt-2 text-stone-900">{formatDate(selectedExam.examDate)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Course</p>
                  <p className="mt-2 text-stone-900">{selectedExam.courseId?.courseTitle || 'Unknown course'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-500">Updated</p>
                  <p className="mt-2 text-stone-900">{formatDateTime(selectedExam.updatedAt)}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-stone-500">Description</p>
                  <p className="mt-2 text-stone-900">{selectedExam.description || 'No description provided.'}</p>
                </div>
              </div>
            </section>
          ) : null}
        </section>
      </section>
    </div>
  );
};

export default ExamManagementPage;
