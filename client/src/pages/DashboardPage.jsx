import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import EmptyState from '../components/EmptyState';
import StatusPill from '../components/StatusPill';
import SummaryCard from '../components/SummaryCard';
import { useAuth } from '../hooks/useAuth';
import adminService from '../services/adminService';
import resultService from '../services/resultService';
import { formatDateTime, getApiError } from '../utils/formatters';

const studentHeaderImage =
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=80';
const adminHeaderImage =
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1400&q=80';

const DashboardPage = () => {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        if (user?.role === 'admin') {
          const [studentResponse, resultResponse] = await Promise.all([adminService.getStudents(), adminService.getResults()]);
          setStudents(studentResponse.students);
          setResults(resultResponse.results);
        } else {
          const response = await resultService.getMyResults();
          setResults(response.results);
        }
      } catch (requestError) {
        setError(getApiError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user?.role]);

  const dashboardMetrics = useMemo(() => {
    const passCount = results.filter((entry) => entry.status === 'Pass').length;
    const failCount = results.filter((entry) => entry.status === 'Fail').length;

    if (user?.role === 'admin') {
      return [
        {
          title: 'Registered Students',
          value: students.length,
          description: 'Student accounts available for the admin AI camera workflow.',
          tone: 'brand',
        },
        {
          title: 'Published Results',
          value: results.length,
          description: 'Exam results generated and stored from admin paper capture.',
          tone: 'accent',
        },
        {
          title: 'Pass Outcomes',
          value: passCount,
          description: 'Student results currently published as pass.',
          tone: 'accent',
        },
        {
          title: 'Failed Outcomes',
          value: failCount,
          description: 'Results that may need review or another paper capture.',
          tone: 'danger',
        },
      ];
    }

    const latestResult = results[0];

    return [
      {
        title: 'Published Results',
        value: results.length,
        description: 'Results linked to your student data.',
        tone: 'brand',
      },
      {
        title: 'Latest Score',
        value: latestResult ? `${latestResult.score}/100` : 'No score',
        description: 'Most recent score published for your account.',
        tone: 'accent',
      },
      {
        title: 'Pass Count',
        value: passCount,
        description: 'Total number of passed results on your record.',
        tone: 'accent',
      },
      {
        title: 'Needs Review',
        value: failCount,
        description: 'Results below the pass mark on your record.',
        tone: 'warning',
      },
    ];
  }, [results, students.length, user?.role]);

  return (
    <div className="space-y-8">
      <section
        className="overflow-hidden rounded-lg px-6 py-10 text-white"
        style={{
          backgroundImage: `linear-gradient(rgba(14, 116, 144, 0.72), rgba(6, 95, 70, 0.78)), url(${
            user?.role === 'admin' ? adminHeaderImage : studentHeaderImage
          })`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/80">
          {user?.role === 'admin' ? 'Institution Control' : 'Student Workspace'}
        </p>
        <h3 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight">
          {user?.role === 'admin'
            ? 'Register students, capture their exam papers with the AI camera, and publish results from one workspace.'
            : 'View your exam result clearly using the data saved on your student account.'}
        </h3>
        <p className="mt-4 max-w-2xl text-sm text-white/85">
          {user?.role === 'admin'
            ? 'This dashboard tracks student onboarding and the full admin-controlled paper-to-result pipeline.'
            : 'Your admin captures the paper and stores the result. Your role here is to view only your own published results.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {user?.role === 'admin' ? (
            <>
              <Link to="/register" className="primary-button bg-white text-stone-900 hover:bg-stone-100">
                Register Student
              </Link>
              <Link to="/exam-processing" className="primary-button bg-emerald-500 text-white hover:bg-emerald-600">
                Open AI Camera
              </Link>
              <Link to="/results" className="secondary-button border-white/40 bg-white/10 text-white hover:bg-white/20">
                Review Results
              </Link>
            </>
          ) : (
            <Link to="/results" className="primary-button bg-white text-stone-900 hover:bg-stone-100">
              View My Results
            </Link>
          )}
        </div>
      </section>

      {loading ? (
        <div className="panel p-8 text-sm text-stone-600">Loading dashboard data...</div>
      ) : error ? (
        <div className="rounded-md bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">{error}</div>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {dashboardMetrics.map((metric) => (
              <SummaryCard key={metric.title} {...metric} />
            ))}
          </section>

          {results.length === 0 ? (
            <EmptyState
              title={user?.role === 'admin' ? 'No results yet' : 'No result has been published yet'}
              description={
                user?.role === 'admin'
                  ? 'Results will appear here after you capture student papers and process them with the AI camera.'
                  : 'Your result will appear here once the admin captures your exam paper and publishes the processing outcome.'
              }
              action={
                user?.role === 'admin' ? (
                  <Link to="/register" className="primary-button">
                    Register a Student
                  </Link>
                ) : (
                  <Link to="/results" className="primary-button">
                    Open Results
                  </Link>
                )
              }
            />
          ) : (
            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
              <div className="table-shell">
                <div className="border-b border-stone-200 px-6 py-5">
                  <h4 className="text-lg font-semibold text-stone-900">
                    {user?.role === 'admin' ? 'Recent Published Results' : 'Your Recent Results'}
                  </h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-stone-50 text-stone-600">
                      <tr>
                        {user?.role === 'admin' ? <th className="px-6 py-4 font-medium">Student</th> : null}
                        <th className="px-6 py-4 font-medium">Exam Title</th>
                        <th className="px-6 py-4 font-medium">Score</th>
                        <th className="px-6 py-4 font-medium">Grade</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium">Processed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.slice(0, 6).map((entry) => (
                        <tr key={entry._id} className="table-row">
                          {user?.role === 'admin' ? (
                            <td className="px-6 py-4">
                              <p className="font-medium text-stone-900">
                                {entry.userId?.fullName || entry.studentSnapshot?.fullName || 'Student'}
                              </p>
                              <p className="mt-1 text-xs text-stone-500">
                                {entry.userId?.studentId || entry.studentSnapshot?.studentId}
                              </p>
                            </td>
                          ) : null}
                          <td className="px-6 py-4 text-stone-700">{entry.examTitle}</td>
                          <td className="px-6 py-4 text-stone-700">{entry.score}/100</td>
                          <td className="px-6 py-4 text-stone-700">{entry.grade}</td>
                          <td className="px-6 py-4">
                            <StatusPill tone={entry.status === 'Pass' ? 'success' : 'danger'}>{entry.status}</StatusPill>
                          </td>
                          <td className="px-6 py-4 text-stone-700">
                            {formatDateTime(entry.sourceCaptureId?.processedAt || entry.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <section className="panel p-6">
                <h4 className="text-lg font-semibold text-stone-900">
                  {user?.role === 'admin' ? 'Operational Snapshot' : 'Latest Result'}
                </h4>
                {user?.role === 'admin' ? (
                  <div className="mt-6 space-y-4">
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Newest student</p>
                      <p className="mt-2 text-lg font-semibold text-stone-900">
                        {students[0]?.fullName || 'No student registered'}
                      </p>
                      <p className="mt-1 text-sm text-stone-600">
                        {students[0]?.studentId
                          ? `${students[0].studentId} • ${students[0].className || 'No class set'}`
                          : 'Start by registering the first student.'}
                      </p>
                    </div>
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Most recent processed exam</p>
                      <p className="mt-2 text-lg font-semibold text-stone-900">
                        {results[0]?.examTitle || 'No processed paper yet'}
                      </p>
                      <p className="mt-1 text-sm text-stone-600">
                        {results[0]
                          ? `${results[0].status} • ${results[0].percentage}%`
                          : 'Processed papers will appear as you publish student results.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Exam Title</p>
                      <p className="mt-2 text-lg font-semibold text-stone-900">{results[0]?.examTitle || 'No result yet'}</p>
                    </div>
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Outcome</p>
                      <div className="mt-3 flex items-center gap-3">
                        <StatusPill tone={results[0]?.status === 'Pass' ? 'success' : 'danger'}>
                          {results[0]?.status || 'Pending'}
                        </StatusPill>
                        <span className="text-sm text-stone-600">
                          {results[0] ? `${results[0].percentage}% • Grade ${results[0].grade}` : 'Your result appears here after the admin processes your paper.'}
                        </span>
                      </div>
                    </div>
                    <Link to="/results" className="primary-button w-full">
                      Open Results Page
                    </Link>
                  </div>
                )}
              </section>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardPage;
