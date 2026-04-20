import { useEffect, useState } from 'react';

import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';
import auditService from '../../services/auditService';
import { formatDateTime, getApiError, toSentenceCase, truncateText } from '../../utils/formatters';

const initialFilters = {
  search: '',
  status: '',
  action: '',
};

const AuditLogPage = () => {
  const [logs, setLogs] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await auditService.getAuditLogs(filters);
      setLogs(response.logs);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleChange = (event) => {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Audit Logs"
        title="Activity Logs"
        description="Review login attempts, academic setup changes, OCR scan outcomes, and saved-result events across the platform."
      />

      <div className="panel p-6 space-y-4">
        <div className="filter-grid">
          <div>
            <label htmlFor="search" className="field-label">
              Search Details
            </label>
            <input id="search" name="search" className="field-input" value={filters.search} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="action" className="field-label">
              Action
            </label>
            <input id="action" name="action" className="field-input" value={filters.action} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="status" className="field-label">
              Status
            </label>
            <select id="status" name="status" className="field-input" value={filters.status} onChange={handleChange}>
              <option value="">All</option>
              <option value="success">Success</option>
              <option value="failure">Failure</option>
              <option value="info">Info</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="secondary-button" onClick={loadLogs}>
            Apply Filters
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setFilters(initialFilters);
              setTimeout(loadLogs, 0);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <AlertMessage tone="danger">{error}</AlertMessage>

      <div className="table-shell">
        {loading ? <div className="p-8 text-sm text-stone-600">Loading audit logs...</div> : null}
        {!loading && !logs.length ? (
          <EmptyState title="No audit logs found" description="Platform activity will appear here as users log in, scan papers, and manage academic records." />
        ) : null}
        {!loading && logs.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actor</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="table-row">
                    <td className="px-4 py-3 text-stone-700">{toSentenceCase(log.action)}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={log.status}>{toSentenceCase(log.status)}</StatusPill>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-900">{log.userId?.fullName || 'System'}</p>
                      <p className="mt-1 text-xs text-stone-500">{log.userId?.studentId || 'N/A'}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-700">{truncateText(log.details, 140)}</td>
                    <td className="px-4 py-3 text-stone-700">{formatDateTime(log.createdAt)}</td>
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

export default AuditLogPage;
