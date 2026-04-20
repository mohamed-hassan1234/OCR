import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import resultService from '../../services/resultService';
import { formatDateTime, formatPercentage, getApiError, toSentenceCase } from '../../utils/formatters';

const MyResultsPage = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResults = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await resultService.getMyResults();
        setResults(response.results);
      } catch (requestError) {
        setError(getApiError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, []);

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Student Results"
        title="My Results"
        description="Open any saved exam result to review marks, OCR capture detail, and validation context."
      />

      <AlertMessage tone="danger">{error}</AlertMessage>

      <div className="table-shell">
        {loading ? <div className="p-8 text-sm text-stone-600">Loading my results...</div> : null}
        {!loading && !results.length ? (
          <EmptyState title="No results available" description="Your results will appear once a valid OCR exam entry has been saved for your account." />
        ) : null}
        {!loading && results.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Exam</th>
                  <th className="px-4 py-3 font-medium">Course</th>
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
                      <p className="font-medium text-stone-900">{result.examSnapshot?.examTitle || result.examId?.examTitle}</p>
                      <p className="mt-1 text-xs text-stone-500">{result.examSnapshot?.examCode || result.examId?.examCode}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-700">{result.courseSnapshot?.courseCode || result.courseId?.courseCode}</td>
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

export default MyResultsPage;
