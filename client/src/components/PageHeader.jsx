const PageHeader = ({ eyebrow, title, description, actions = null }) => (
  <section className="space-y-3 border-b border-stone-200 pb-5">
    {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">{eyebrow}</p> : null}
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-semibold text-stone-900">{title}</h1>
        {description ? <p className="text-sm text-stone-600">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  </section>
);

export default PageHeader;
