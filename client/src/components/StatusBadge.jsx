const toneMap = {
  available: 'success',
  returned: 'success',
  completed: 'success',
  income: 'success',
  budget: 'info',
  planned: 'info',
  issued: 'warning',
  ongoing: 'warning',
  purchase: 'warning',
  expense: 'danger',
  damaged: 'danger',
  missing: 'danger',
};

export default function StatusBadge({ status }) {
  const tone = toneMap[status] || 'default';
  return <span className={`badge badge-${tone}`}>{status}</span>;
}
