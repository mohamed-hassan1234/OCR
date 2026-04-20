const toneClasses = {
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  danger: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
};

const AlertMessage = ({ tone = 'info', children }) =>
  children ? <div className={`rounded-md px-4 py-3 text-sm ${toneClasses[tone]}`}>{children}</div> : null;

export default AlertMessage;
