import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import SummaryCard from '../../components/SummaryCard';
import dashboardService from '../../services/dashboardService';
import { formatDateTime, formatPercentage, getApiError, toSentenceCase } from '../../utils/formatters';

const AdminDashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await dashboardService.getAdminSummary();
        setDashboard(response);
      } catch (requestError) {
        setError(getApiError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const summaryCards = useMemo(() => {
    const summary = dashboard?.summary;

    if (!summary) {
      return [];
    }

    return [
      { title: 'Total Classes', value: summary.totalClasses, description: 'Academic class groups configured in the system.' },
      { title: 'Total Courses', value: summary.totalCourses, description: 'Courses linked to their classes and semesters.', tone: 'accent' },
      { title: 'Total Exams', value: summary.totalExams, description: 'Exam definitions available for OCR result entry.' },
      { title: 'Total Students', value: summary.totalStudents, description: 'Registered student accounts across all classes.', tone: 'accent' },
      { title: 'Scanned Papers', value: summary.totalScannedPapers, description: 'All OCR scan attempts that reached the backend.' },
      { title: 'Saved Results', value: summary.totalSavedResults, description: 'Validated exam entries saved as final results.', tone: 'accent' },
      { title: 'Rejected Scans', value: summary.totalRejectedScans, description: 'Scans blocked because validation did not pass.', tone: 'danger' },
      { title: 'Duplicates', value: summary.totalDuplicates, description: 'Duplicate scan attempts blocked by unique result rules.', tone: 'warning' },
      { title: 'Pass Count', value: summary.passCount, description: 'Results whose saved marks meet the exam pass mark.', tone: 'accent' },
      { title: 'Fail Count', value: summary.failCount, description: 'Saved results below the exam pass mark.', tone: 'danger' },
    ];
  }, [dashboard]);

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Admin Workspace"
        title="OCR-Based Exam Entry Overview"
        description="Track academic structure setup, scan activity, saved results, and duplicate or rejected entries from one control surface."
        actions={
          <>
            <Link to="/admin/classes" className="secondary-button">
              Manage Classes
            </Link>
            <Link to="/admin/exam-entry" className="primary-button">
              Open OCR Scan
            </Link>
          </>
        }
      />

      {loading ? <div className="panel p-8 text-sm text-stone-600">Loading dashboard data...</div> : null}
      <AlertMessage tone="danger">{error}</AlertMessage>

      {!loading && !error ? (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {summaryCards.map((card) => (
              <SummaryCard key={card.title} {...card} />
            ))}
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="panel p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-stone-900">Recent Scan Activity</h2>
                <Link to="/admin/exam-entry" className="text-sm font-semibold text-brand-700">
                  New scan
                </Link>
              </div>

              {dashboard?.recent?.scans?.length ? (
                <div className="mt-5 overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-stone-50 text-stone-600">
                      <tr>
                        <th className="px-4 py-3 font-medium">Exam</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Confidence</th>
                        <th className="px-4 py-3 font-medium">Scanned</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.recent.scans.map((scan) => (
                        <tr key={scan._id} className="table-row">
                          <td className="px-4 py-3">
                            <p className="font-medium text-stone-900">{scan.examId?.examTitle || 'Exam scan'}</p>
                            <p className="mt-1 text-xs text-stone-500">
                              {scan.classId?.classCode || 'Class'} • {scan.courseId?.courseCode || 'Course'}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <StatusPill status={scan.captureStatus}>{toSentenceCase(scan.captureStatus)}</StatusPill>
                          </td>
                          <td className="px-4 py-3 text-stone-700">{formatPercentage(scan.ocrConfidence)}</td>
                          <td className="px-4 py-3 text-stone-700">{formatDateTime(scan.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState title="No scans yet" description="OCR scan attempts will appear here after admins start processing exam papers." />
              )}
            </div>

            <div className="space-y-6">
              <section className="panel p-6">
                <h2 className="text-lg font-semibold text-stone-900">Quick Actions</h2>
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <Link to="/admin/classes" className="secondary-button">
                    Create Class
                  </Link>
                  <Link to="/admin/courses" className="secondary-button">
                    Add Course
                  </Link>
                  <Link to="/admin/exams" className="secondary-button">
                    Add Exam
                  </Link>
                  <Link to="/admin/students" className="secondary-button">
                    Register Student
                  </Link>
                  <Link to="/admin/results" className="secondary-button">
                    Review Results
                  </Link>
                  <Link to="/admin/audit-logs" className="secondary-button">
                    View Logs
                  </Link>
                </div>
              </section>

              <section className="panel p-6">
                <h2 className="text-lg font-semibold text-stone-900">Recent Academic Setup</h2>
                <div className="mt-5 space-y-4 text-sm">
                  <div>
                    <p className="font-medium text-stone-900">Classes</p>
                    <div className="mt-2 space-y-2 text-stone-600">
                      {dashboard?.recent?.classes?.slice(0, 3).map((item) => (
                        <p key={item._id}>
                          {item.className} ({item.classCode})
                        </p>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-stone-900">Courses</p>
                    <div className="mt-2 space-y-2 text-stone-600">
                      {dashboard?.recent?.courses?.slice(0, 3).map((item) => (
                        <p key={item._id}>
                          {item.courseTitle} ({item.courseCode})
                        </p>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-stone-900">Exams</p>
                    <div className="mt-2 space-y-2 text-stone-600">
                      {dashboard?.recent?.exams?.slice(0, 3).map((item) => (
                        <p key={item._id}>
                          {item.examTitle} ({item.examCode})
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </section>

          <section className="panel p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-stone-900">Recent Saved Results</h2>
              <Link to="/admin/results" className="text-sm font-semibold text-brand-700">
                Open all results
              </Link>
            </div>

            {dashboard?.recent?.results?.length ? (
              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-stone-50 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Student</th>
                      <th className="px-4 py-3 font-medium">Exam</th>
                      <th className="px-4 py-3 font-medium">Marks</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Saved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recent.results.map((result) => (
                      <tr key={result._id} className="table-row">
                        <td className="px-4 py-3">
                          <p className="font-medium text-stone-900">{result.studentSnapshot?.fullName || 'Student'}</p>
                          <p className="mt-1 text-xs text-stone-500">{result.studentSnapshot?.studentId}</p>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{result.examSnapshot?.examTitle || result.examSnapshot?.examCode}</td>
                        <td className="px-4 py-3 text-stone-700">
                          {result.marks}/{result.examSnapshot?.totalMarks}
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill status={result.status}>{toSentenceCase(result.status)}</StatusPill>
                        </td>
                        <td className="px-4 py-3 text-stone-700">{formatDateTime(result.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No saved results yet" description="Validated OCR entries will show up here once the scan workflow starts saving final marks." />
            )}
          </section>
        </>
      ) : null}
    </div>
  );
};

export default AdminDashboardPage;
