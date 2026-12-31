export default function EmptyState({ title, description, action }) {
  return (
    <div className="border-y border-line py-16 text-center sm:py-20">
      <h3 className="text-xl font-bold tracking-tight">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-sm text-[15px] text-muted">{description}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
