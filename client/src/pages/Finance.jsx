import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../api/transactions';
import { getActivities } from '../api/activities';
import { getItems } from '../api/items';
import { getDashboardSummary } from '../api/dashboard';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { getErrorMessage } from '../utils/getErrorMessage';

const emptyForm = { type: 'expense', amount: '', category: '', activity: '', item: '', date: '', description: '' };
const currency = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN')}`;

export default function Finance() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [finance, setFinance] = useState(null);

  const [activitiesList, setActivitiesList] = useState([]);
  const [itemsList, setItemsList] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const [txRes, summaryRes] = await Promise.all([getTransactions(params), getDashboardSummary()]);
      setTransactions(txRes.data);
      setFinance(summaryRes.data.finance);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter]);

  const loadPickers = async () => {
    try {
      const [a, i] = await Promise.all([getActivities(), getItems()]);
      setActivitiesList(a.data);
      setItemsList(i.data);
    } catch {
      /* non-blocking: pickers are optional, the form still works without them */
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
    loadPickers();
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      type: t.type,
      amount: t.amount,
      category: t.category,
      activity: t.activity?._id || '',
      item: t.item?._id || '',
      date: t.date ? t.date.slice(0, 10) : '',
      description: t.description || '',
    });
    setModalOpen(true);
    loadPickers();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form };
    if (!payload.activity) delete payload.activity;
    if (!payload.item) delete payload.item;
    try {
      if (editing) {
        await updateTransaction(editing._id, payload);
        showToast('Transaction updated', 'success');
      } else {
        await createTransaction(payload);
        showToast('Transaction recorded', 'success');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(t._id);
      showToast('Deleted', 'success');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Finance</h1>
          <p className="page-subtitle">Budget, income, purchases and expenses.</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreate}>
            + Record Transaction
          </button>
        )}
      </div>

      {finance && (
        <div className="stat-grid">
          <StatCard label="Total Budget + Income" value={currency(finance.totalInflow)} />
          <StatCard label="Total Expenditure" value={currency(finance.totalExpenditure)} />
          <StatCard
            label="Remaining Budget"
            value={currency(finance.remainingBudget)}
            tone={finance.remainingBudget < 0 ? 'danger' : 'success'}
          />
        </div>
      )}

      <div className="toolbar">
        <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All types</option>
          <option value="budget">Budget</option>
          <option value="income">Income</option>
          <option value="purchase">Purchase</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      {loading && <Loader label="Loading transactions..." />}
      {!loading && error && <EmptyState title="Could not load transactions" message={error} />}
      {!loading && !error && transactions.length === 0 && <EmptyState title="No transactions recorded yet" />}

      {!loading && !error && transactions.length > 0 && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Linked To</th>
                <th>Description</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td>{new Date(t.date).toLocaleDateString()}</td>
                  <td>
                    <StatusBadge status={t.type} />
                  </td>
                  <td>{t.category}</td>
                  <td>{currency(t.amount)}</td>
                  <td>{t.activity?.name || t.item?.name || '-'}</td>
                  <td>{t.description || '-'}</td>
                  {isAdmin && (
                    <td className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)}>
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit Transaction' : 'Record Transaction'} onClose={() => setModalOpen(false)} width={560}>
          <form className="form-grid" onSubmit={handleSave}>
            <label className="field">
              <span>Type</span>
              <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option value="budget">Budget (inflow)</option>
                <option value="income">Income</option>
                <option value="purchase">Purchase</option>
                <option value="expense">Expense</option>
              </select>
            </label>
            <label className="field">
              <span>Amount (Rs.)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                required
              />
            </label>
            <label className="field field-wide">
              <span>Category</span>
              <input
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="e.g. Electronics, Student Life Budget"
                required
              />
            </label>
            <label className="field">
              <span>Linked Project/Event</span>
              <select value={form.activity} onChange={(e) => setForm((f) => ({ ...f, activity: e.target.value }))}>
                <option value="">None</option>
                {activitiesList.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Linked Item (for purchases)</span>
              <select value={form.item} onChange={(e) => setForm((f) => ({ ...f, item: e.target.value }))}>
                <option value="">None</option>
                {itemsList.map((i) => (
                  <option key={i._id} value={i._id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Date</span>
              <input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            </label>
            <label className="field field-wide">
              <span>Description</span>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
