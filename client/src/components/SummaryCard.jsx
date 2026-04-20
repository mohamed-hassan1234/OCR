const SummaryCard = ({ title, value, description, tone = 'brand' }) => {
  const accentClass =
    tone === 'accent'
      ? 'bg-emerald-500'
      : tone === 'danger'
        ? 'bg-rose-500'
        : tone === 'warning'
          ? 'bg-amber-500'
          : 'bg-sky-500';

  return (
    <section className="panel p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-stone-500">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-stone-900">{value}</p>
        </div>
        <span className={`mt-1 h-3 w-3 rounded-full ${accentClass}`} />
      </div>
      <p className="mt-4 text-sm text-stone-600">{description}</p>
    </section>
  );
};

export default SummaryCard;

