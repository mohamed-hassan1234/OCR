import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import EmptyState from '../components/EmptyState';
import StatusPill from '../components/StatusPill';
import { useAuth } from '../hooks/useAuth';
import adminService from '../services/adminService';
import resultService from '../services/resultService';
import { formatDateTime, getApiError } from '../utils/formatters';

const ResultsPage = () => {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResults = async () => {
      setLoading(true);
      setError('');

      try {
        const response = user?.role === 'admin' ? await adminService.getResults() : await resultService.getMyResults();
        setResults(response.results);
      } catch (requestError) {
        setError(getApiError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [user?.role]);

  if (loading) {
    return <div className="panel p-8 text-sm text-stone-600">Loading results...</div>;
  }

  if (error) {
    return <div className="rounded-md bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">{error}</div>;
  }

  if (results.length === 0) {
    return (
      <EmptyState
        title="No results available"
        description={
          user?.role === 'admin'
            ? 'Once you capture a student paper and finish AI processing, the result will appear here.'
            : 'Your result will appear here after the admin captures your exam paper and publishes the decision.'
        }
        action={
          user?.role === 'admin' ? (
            <Link to="/exam-processing" className="primary-button">
              Open AI Camera Processing
            </Link>
          ) : null
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="panel px-6 py-6">
        <h3 className="text-2xl font-semibold text-stone-900">{user?.role === 'admin' ? 'All Processed Results' : 'My Results'}</h3>
        <p className="mt-2 text-sm text-stone-600">
          {user?.role === 'admin'
            ? 'Review the student data, processed paper outcome, and final decision stored by the AI camera workflow.'
            : 'Open any result to see your score, grade, remarks, and the processing data linked to your account.'}
        </p>
      </section>

      <section className="table-shell">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-stone-50 text-stone-600">
              <tr>
                {user?.role === 'admin' ? <th className="px-6 py-4 font-medium">Student</th> : null}
                <th className="px-6 py-4 font-medium">Exam Title</th>
                <th className="px-6 py-4 font-medium">Score</th>
                <th className="px-6 py-4 font-medium">Percentage</th>
                <th className="px-6 py-4 font-medium">Grade</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Processed At</th>
                <th className="px-6 py-4 font-medium">Open</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result._id} className="table-row">
                  {user?.role === 'admin' ? (
                    <td className="px-6 py-4">
                      <p className="font-medium text-stone-900">
                        {result.userId?.fullName || result.studentSnapshot?.fullName || 'Student'}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        {result.userId?.studentId || result.studentSnapshot?.studentId}
                      </p>
                    </td>
                  ) : null}
                  <td className="px-6 py-4 text-stone-700">{result.examTitle}</td>
                  <td className="px-6 py-4 text-stone-700">{result.score}/100</td>
                  <td className="px-6 py-4 text-stone-700">{result.percentage}%</td>
                  <td className="px-6 py-4 text-stone-700">{result.grade}</td>
                  <td className="px-6 py-4">
                    <StatusPill tone={result.status === 'Pass' ? 'success' : 'danger'}>{result.status}</StatusPill>
                  </td>
                  <td className="px-6 py-4 text-stone-700">
                    {formatDateTime(result.sourceCaptureId?.processedAt || result.createdAt)}
                  </td>
                  <td className="px-6 py-4">
                    <Link to={`/results/${result._id}`} className="font-semibold text-brand-700 hover:text-brand-800">
                      View Result
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default ResultsPage;
