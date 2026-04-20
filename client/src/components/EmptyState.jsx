const EmptyState = ({ title, description, action }) => (
  <div className="panel p-8 text-center">
    <h3 className="text-lg font-semibold text-stone-900">{title}</h3>
    <p className="mt-3 text-sm text-stone-600">{description}</p>
    {action ? <div className="mt-6">{action}</div> : null}
  </div>
);

export default EmptyState;

