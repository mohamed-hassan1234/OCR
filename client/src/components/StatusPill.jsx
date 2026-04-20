const toneClasses = {
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  danger: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  neutral: 'bg-stone-100 text-stone-700 ring-1 ring-stone-200',
};

const toneByStatus = {
  active: 'success',
  inactive: 'neutral',
  pass: 'success',
  fail: 'danger',
  saved: 'success',
  rejected: 'danger',
  duplicate: 'warning',
  unique: 'success',
  passed: 'success',
  failed: 'danger',
  manual_review: 'warning',
  pending: 'neutral',
  processing: 'info',
  captured: 'info',
  success: 'success',
  failure: 'danger',
};

const StatusPill = ({ children, tone = 'neutral', status }) => {
  const resolvedTone = status ? toneByStatus[status] || tone : tone;

  return (
    <span className={`inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold ${toneClasses[resolvedTone]}`}>
      {children}
    </span>
  );
};

export default StatusPill;
