import { useState } from 'react';
import { downloadReport } from '../api/reports';
import { useToast } from '../context/ToastContext';

export default function Reports() {
  const { showToast } = useToast();
  const [busy, setBusy] = useState('');

  const handleDownload = async (type, filename, label) => {
    setBusy(type);
    try {
      await downloadReport(type, filename);
      showToast(`${label} downloaded`, 'success');
    } catch {
      showToast('Could not generate report', 'error');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Reports</h1>
          <p className="page-subtitle">Export records to share with Student Life mentors.</p>
        </div>
      </div>

      <div className="card-grid">
        <div className="card report-card">
          <h3>Complete Inventory Report</h3>
          <p className="muted">All consumables and equipment, with quantities, status and supplier details.</p>
          <button
            className="btn btn-primary"
            disabled={busy === 'inventory'}
            onClick={() => handleDownload('inventory', 'inventory-report.csv', 'Inventory report')}
          >
            {busy === 'inventory' ? 'Preparing...' : 'Download CSV'}
          </button>
        </div>
        <div className="card report-card">
          <h3>Financial Transactions Report</h3>
          <p className="muted">Budget, income, purchases and expenses with linked projects/events.</p>
          <button
            className="btn btn-primary"
            disabled={busy === 'transactions'}
            onClick={() => handleDownload('transactions', 'transactions-report.csv', 'Transactions report')}
          >
            {busy === 'transactions' ? 'Preparing...' : 'Download CSV'}
          </button>
        </div>
      </div>
    </div>
  );
}
