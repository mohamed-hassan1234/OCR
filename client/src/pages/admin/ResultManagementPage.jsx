import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import classService from '../../services/classService';
import courseService from '../../services/courseService';
import examService from '../../services/examService';
import resultService from '../../services/resultService';
import { formatDateTime, formatPercentage, getApiError, toSentenceCase } from '../../utils/formatters';

const initialFilters = {
  search: '',
  status: '',
  classId: '',
  courseId: '',
  examId: '',
};

const ResultManagementPage = () => {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filteredCourses = useMemo(
    () => courses.filter((course) => !filters.classId || String(course.classId?._id || course.classId) === String(filters.classId)),
    [courses, filters.classId]
  );

  const filteredExams = useMemo(
    () =>
      exams.filter((exam) => {
        const classMatches = !filters.classId || String(exam.classId?._id || exam.classId) === String(filters.classId);
        const courseMatches = !filters.courseId || String(exam.courseId?._id || exam.courseId) === String(filters.courseId);
        return classMatches && courseMatches;
      }),
    [exams, filters.classId, filters.courseId]
  );

  const loadPage = async () => {
    setLoading(true);
    setError('');

    try {
      const [classResponse, courseResponse, examResponse, resultResponse] = await Promise.all([
        classService.getClasses(),
        courseService.getCourses(),
        examService.getExams(),
        resultService.getResults(filters),
      ]);

      setClasses(classResponse.classes);
      setCourses(courseResponse.courses);
      setExams(examResponse.exams);
      setResults(resultResponse.results);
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
    const { name, value } = event.target;
    setFilters((current) => ({
      ...current,
      [name]: value,
      ...(name === 'classId' ? { courseId: '', examId: '' } : {}),
      ...(name === 'courseId' ? { examId: '' } : {}),
    }));
  };

  const passCount = results.filter((result) => result.status === 'pass').length;
  const failCount = results.filter((result) => result.status === 'fail').length;

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Result Management"
        title="Results"
        description="Review all saved OCR results, filter by academic structure, and inspect individual result detail pages."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="panel p-5">
          <p className="text-sm font-medium text-stone-500">Total Saved Results</p>
          <p className="mt-3 text-3xl font-semibold text-stone-900">{results.length}</p>
        </div>
        <div className="panel p-5">
          <p className="text-sm font-medium text-stone-500">Pass Count</p>
          <p className="mt-3 text-3xl font-semibold text-emerald-600">{passCount}</p>
        </div>
        <div className="panel p-5">
          <p className="text-sm font-medium text-stone-500">Fail Count</p>
          <p className="mt-3 text-3xl font-semibold text-rose-600">{failCount}</p>
        </div>
      </section>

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
              {filteredCourses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.courseCode}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="examFilter" className="field-label">
              Exam
            </label>
            <select id="examFilter" name="examId" className="field-input" value={filters.examId} onChange={handleFilterChange}>
              <option value="">All</option>
              {filteredExams.map((exam) => (
                <option key={exam._id} value={exam._id}>
                  {exam.examCode}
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
              <option value="pass">Pass</option>
              <option value="fail">Fail</option>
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
              setFilters(initialFilters);
              setTimeout(loadPage, 0);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <AlertMessage tone="danger">{error}</AlertMessage>

      <div className="table-shell">
        {loading ? <div className="p-8 text-sm text-stone-600">Loading results...</div> : null}
        {!loading && !results.length ? (
          <EmptyState title="No results found" description="Saved OCR results will appear here once a scan passes validation and is committed." />
        ) : null}
        {!loading && results.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Exam</th>
                  <th className="px-4 py-3 font-medium">Marks</th>
                  <th className="px-4 py-3 font-medium">Percentage</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Saved</th>
                  <th className="px-4 py-3 font-medium">Open</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => (
                  <tr key={result._id} className="table-row">
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-900">{result.studentSnapshot?.fullName || result.userId?.fullName}</p>
                      <p className="mt-1 text-xs text-stone-500">{result.studentSnapshot?.studentId || result.userId?.studentId}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-900">{result.examSnapshot?.examTitle || result.examId?.examTitle}</p>
                      <p className="mt-1 text-xs text-stone-500">{result.courseSnapshot?.courseCode || result.courseId?.courseCode}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-700">
                      {result.marks}/{result.examSnapshot?.totalMarks || result.examId?.totalMarks}
                    </td>
                    <td className="px-4 py-3 text-stone-700">{formatPercentage(result.percentage)}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={result.status}>{toSentenceCase(result.status)}</StatusPill>
                    </td>
                    <td className="px-4 py-3 text-stone-700">{formatDateTime(result.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Link to={`/results/${result._id}`} className="text-sm font-semibold text-brand-700">
                        View Result
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ResultManagementPage;
