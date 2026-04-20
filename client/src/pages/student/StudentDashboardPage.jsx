import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import SummaryCard from '../../components/SummaryCard';
import dashboardService from '../../services/dashboardService';
import { formatDateTime, formatPercentage, getApiError, toSentenceCase } from '../../utils/formatters';

const StudentDashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await dashboardService.getStudentSummary();
        setDashboard(response);
      } catch (requestError) {
        setError(getApiError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const latestResult = dashboard?.summary?.latestResult || null;

  const summaryCards = useMemo(() => {
    if (!dashboard?.summary) {
      return [];
    }

    return [
      { title: 'Total Results', value: dashboard.summary.totalResults, description: 'All exam results currently available on your account.' },
      { title: 'Passed Exams', value: dashboard.summary.passCount, description: 'Results that met or exceeded the exam pass mark.', tone: 'accent' },
      { title: 'Failed Exams', value: dashboard.summary.failCount, description: 'Results that fell below the required pass mark.', tone: 'danger' },
      {
        title: 'Latest Result',
        value: latestResult ? `${latestResult.marks}/${latestResult.examSnapshot?.totalMarks}` : 'No result',
        description: latestResult ? latestResult.examSnapshot?.examTitle || 'Latest saved result' : 'No exam result has been published yet.',
      },
    ];
  }, [dashboard, latestResult]);

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Student Workspace"
        title="My Result Dashboard"
        description="Review the latest published result, see your pass and fail counts, and open your full result history."
        actions={
          <Link to="/student/results" className="primary-button">
            Open My Results
          </Link>
        }
      />

      {loading ? <div className="panel p-8 text-sm text-stone-600">Loading dashboard data...</div> : null}
      <AlertMessage tone="danger">{error}</AlertMessage>

      {!loading && !error ? (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <SummaryCard key={card.title} {...card} />
            ))}
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Latest Result</h2>
              {latestResult ? (
                <div className="mt-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusPill status={latestResult.status}>{toSentenceCase(latestResult.status)}</StatusPill>
                    <span className="text-sm text-stone-600">
                      {latestResult.examSnapshot?.examTitle} • Grade {latestResult.grade}
                    </span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Marks</p>
                      <p className="mt-2 text-2xl font-semibold text-stone-900">
                        {latestResult.marks}/{latestResult.examSnapshot?.totalMarks}
                      </p>
                    </div>
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Percentage</p>
                      <p className="mt-2 text-2xl font-semibold text-stone-900">{formatPercentage(latestResult.percentage)}</p>
                    </div>
                    <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                      <p className="text-sm font-medium text-stone-500">Processed</p>
                      <p className="mt-2 text-sm font-semibold text-stone-900">{formatDateTime(latestResult.createdAt)}</p>
                    </div>
                  </div>
                  <p className="text-sm text-stone-600">{latestResult.remarks || 'No remarks were stored for this result.'}</p>
                  <Link to={`/results/${latestResult._id}`} className="secondary-button">
                    View Result Detail
                  </Link>
                </div>
              ) : (
                <EmptyState title="No published result yet" description="Your results will appear here after an admin validates and saves an OCR exam entry for your account." />
              )}
            </div>

            <div className="panel p-6">
              <h2 className="text-lg font-semibold text-stone-900">Recent History</h2>
              {dashboard?.results?.length ? (
                <div className="mt-5 space-y-4">
                  {dashboard.results.slice(0, 5).map((result) => (
                    <div key={result._id} className="rounded-md border border-stone-200 px-4 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-stone-900">{result.courseSnapshot?.courseCode || result.courseId?.courseCode}</p>
                          <p className="mt-1 text-sm text-stone-600">{result.examSnapshot?.examTitle || result.examId?.examTitle}</p>
                        </div>
                        <StatusPill status={result.status}>{toSentenceCase(result.status)}</StatusPill>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No history yet" description="Once results are published, your recent exam history will appear here." />
              )}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
};

export default StudentDashboardPage;
