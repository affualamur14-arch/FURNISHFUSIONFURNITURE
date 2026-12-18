export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${new Intl.NumberFormat('en-IN').format(safe)}`;
}
