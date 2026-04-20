import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import AlertMessage from '../components/AlertMessage';
import PageHeader from '../components/PageHeader';
import StatusPill from '../components/StatusPill';
import { useAuth } from '../hooks/useAuth';
import resultService from '../services/resultService';
import { formatDate, formatDateTime, formatPercentage, getApiError, toSentenceCase } from '../utils/formatters';

const ResultDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResult = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await resultService.getResultById(id);
        setResult(response.result);
      } catch (requestError) {
        setError(getApiError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadResult();
  }, [id]);

  if (loading) {
    return <div className="panel p-8 text-sm text-stone-600">Loading result details...</div>;
  }

  if (error) {
    return <AlertMessage tone="danger">{error}</AlertMessage>;
  }

  if (!result) {
    return <div className="panel p-8 text-sm text-stone-600">Result was not found.</div>;
  }

  const student = result.userId || result.studentSnapshot || {};
  const capture = result.sourceCaptureId || {};
  const backTarget = user?.role === 'admin' ? '/admin/results' : '/student/results';
  const extractedEntries = useMemo(() => {
    if (!result.extractedData) {
      return [];
    }

    return Object.entries(result.extractedData);
  }, [result.extractedData]);

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Result Detail"
        title={result.examSnapshot?.examTitle || result.examId?.examTitle || 'Result Detail'}
        description="Review the saved academic result, the OCR-extracted fields, and the source scan data that passed validation."
        actions={
          <Link to={backTarget} className="secondary-button">
            Back to Results
          </Link>
        }
      />

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <div className="panel overflow-hidden">
          <div className="border-b border-stone-200 bg-stone-50 px-6 py-5">
            <h4 className="text-xl font-semibold text-stone-900">Saved Result Summary</h4>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <tbody>
                <tr className="table-row">
                  <th className="w-56 px-6 py-4 font-medium text-stone-500">Student Name</th>
                  <td className="px-6 py-4 text-stone-900">{student.fullName || 'Student'}</td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Student ID</th>
                  <td className="px-6 py-4 text-stone-900">{student.studentId || 'Not available'}</td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Class / Department</th>
                  <td className="px-6 py-4 text-stone-900">
                    {result.classSnapshot?.className || student.classId?.className || 'Not provided'}
                  </td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Exam Title</th>
                  <td className="px-6 py-4 text-stone-900">{result.examSnapshot?.examTitle || result.examId?.examTitle}</td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Marks</th>
                  <td className="px-6 py-4 text-stone-900">
                    {result.marks}/{result.examSnapshot?.totalMarks || result.examId?.totalMarks}
                  </td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Percentage</th>
                  <td className="px-6 py-4 text-stone-900">{formatPercentage(result.percentage)}</td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Grade</th>
                  <td className="px-6 py-4 text-stone-900">{result.grade}</td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Pass / Fail</th>
                  <td className="px-6 py-4">
                    <StatusPill status={result.status}>{toSentenceCase(result.status)}</StatusPill>
                  </td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Remarks</th>
                  <td className="px-6 py-4 text-stone-900">{result.remarks || 'No remarks were saved.'}</td>
                </tr>
                <tr className="table-row">
                  <th className="px-6 py-4 font-medium text-stone-500">Saved Date</th>
                  <td className="px-6 py-4 text-stone-900">{formatDateTime(result.createdAt)}</td>
                </tr>
                <tr>
                  <th className="px-6 py-4 font-medium text-stone-500">Exam Date</th>
                  <td className="px-6 py-4 text-stone-900">
                    {formatDate(result.examSnapshot?.examDate || result.examId?.examDate)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <aside className="space-y-5">
          <section className="panel p-5">
            <h4 className="text-lg font-semibold text-stone-900">OCR Capture Details</h4>
            <div className="mt-5 space-y-4">
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">OCR Confidence</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {formatPercentage(result.ocrConfidence || capture.ocrConfidence)}
                </p>
              </div>
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Capture Status</p>
                <p className="mt-2 text-stone-900">{toSentenceCase(capture.captureStatus || 'saved')}</p>
              </div>
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Processed By Admin</p>
                <p className="mt-2 text-stone-900">
                  {result.processedByAdminId?.fullName
                    ? `${result.processedByAdminId.fullName} (${result.processedByAdminId.studentId})`
                    : 'Admin record not available'}
                </p>
              </div>
              <div className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                <p className="text-sm font-medium text-stone-500">Validation Status</p>
                <p className="mt-2 text-stone-900">{toSentenceCase(capture.validationStatus || 'passed')}</p>
              </div>
            </div>
          </section>

          <section className="panel p-5">
            <h4 className="text-lg font-semibold text-stone-900">Extracted Fields</h4>
            <div className="mt-5 space-y-4">
              {extractedEntries.length ? (
                extractedEntries.map(([key, value]) => (
                  <div key={key} className="rounded-md bg-stone-50 px-4 py-4 ring-1 ring-stone-200">
                    <p className="text-sm font-medium text-stone-500">{toSentenceCase(key)}</p>
                    <p className="mt-2 text-stone-900">{value === null || value === '' ? 'Not detected' : String(value)}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-stone-600">No extracted data is available for this result.</p>
              )}
            </div>
          </section>
        </aside>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="panel p-6">
          <h2 className="text-lg font-semibold text-stone-900">Raw OCR Text</h2>
          <pre className="mt-5 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-md bg-stone-950 px-4 py-4 text-sm text-stone-100">
            {capture.rawOcrText || 'No OCR text was stored for this capture.'}
          </pre>
        </div>

        <div className="space-y-6">
          <section className="panel p-6">
            <h2 className="text-lg font-semibold text-stone-900">Processed Scan Image</h2>
            {capture.processedImage ? (
              <img src={capture.processedImage} alt="Processed OCR scan" className="mt-5 w-full rounded-md ring-1 ring-stone-200" />
            ) : (
              <p className="mt-5 text-sm text-stone-600">No processed scan image was stored.</p>
            )}
          </section>

          <section className="panel p-6">
            <h2 className="text-lg font-semibold text-stone-900">Original Capture Image</h2>
            {capture.capturedImage ? (
              <img src={capture.capturedImage} alt="Original exam capture" className="mt-5 w-full rounded-md ring-1 ring-stone-200" />
            ) : (
              <p className="mt-5 text-sm text-stone-600">No original capture image was stored.</p>
            )}
          </section>
        </div>
      </section>
    </div>
  );
};

export default ResultDetailPage;
