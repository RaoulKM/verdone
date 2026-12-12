export function FormStatus({ state }: { state?: { error?: string; ok?: string } }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="col-span-full rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{state.error}</p>;
  if (state.ok) return <p role="status" className="col-span-full rounded-lg bg-leaf/10 px-3 py-2 text-sm text-leaf-light">{state.ok}</p>;
  return null;
}
