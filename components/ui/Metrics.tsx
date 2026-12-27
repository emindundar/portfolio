export function Metrics({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="my-8 grid grid-cols-2 gap-2 md:grid-cols-4">
      {items.map((m) => (
        <div key={m.label} className="flex flex-col-reverse rounded-2xl bg-surface p-4">
          <dt className="mt-1 text-sm text-muted">{m.label}</dt>
          <dd className="m-0 font-display text-3xl font-bold text-fg">{m.value}</dd>
        </div>
      ))}
    </dl>
  );
}
