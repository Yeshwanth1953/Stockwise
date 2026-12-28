import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getItems, createItem, updateItem, deleteItem } from '../api/items';
import { getEquipmentLogs, issueEquipment, returnEquipment } from '../api/equipmentLogs';
import { getActivities } from '../api/activities';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { getErrorMessage } from '../utils/getErrorMessage';

const emptyForm = {
  name: '',
  category: 'consumable',
  unit: 'pcs',
  quantity: 0,
  minThreshold: 0,
  purchasePrice: 0,
  supplier: '',
  purchaseDate: '',
  status: 'available',
  notes: '',
};

export default function Inventory() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ category: '', status: '', search: '', lowStock: false });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [issueModalItem, setIssueModalItem] = useState(null);
  const [issueForm, setIssueForm] = useState({ issuedTo: '', activity: '', expectedReturnDate: '' });
  const [activitiesList, setActivitiesList] = useState([]);

  const [returnModalItem, setReturnModalItem] = useState(null);
  const [returnForm, setReturnForm] = useState({ condition: '', status: 'returned' });
  const [activeLog, setActiveLog] = useState(null);

  const loadItems = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      if (filters.search) params.search = filters.search;
      if (filters.lowStock) params.lowStock = 'true';
      const res = await getItems(params);
      setItems(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.status, filters.lowStock]);

  useEffect(() => {
    const timer = setTimeout(loadItems, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      unit: item.unit,
      quantity: item.quantity,
      minThreshold: item.minThreshold,
      purchasePrice: item.purchasePrice,
      supplier: item.supplier || '',
      purchaseDate: item.purchaseDate ? item.purchaseDate.slice(0, 10) : '',
      status: item.status,
      notes: item.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingItem) {
        await updateItem(editingItem._id, form);
        showToast('Item updated', 'success');
      } else {
        await createItem(form);
        showToast('Item added', 'success');
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await deleteItem(item._id);
      showToast('Item deleted', 'success');
      loadItems();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const openIssueModal = async (item) => {
    setIssueModalItem(item);
    setIssueForm({ issuedTo: '', activity: '', expectedReturnDate: '' });
    try {
      const res = await getActivities();
      setActivitiesList(res.data);
    } catch {
      setActivitiesList([]);
    }
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    try {
      await issueEquipment({ item: issueModalItem._id, ...issueForm });
      showToast(`${issueModalItem.name} issued`, 'success');
      setIssueModalItem(null);
      loadItems();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const openReturnModal = async (item) => {
    setReturnModalItem(item);
    setReturnForm({ condition: '', status: 'returned' });
    try {
      const res = await getEquipmentLogs({ item: item._id, status: 'issued' });
      setActiveLog(res.data[0] || null);
    } catch {
      setActiveLog(null);
    }
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    if (!activeLog) {
      showToast('No active issue log found for this item', 'error');
      return;
    }
    try {
      await returnEquipment(activeLog._id, returnForm);
      showToast(`${returnModalItem.name} marked as ${returnForm.status}`, 'success');
      setReturnModalItem(null);
      loadItems();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p className="page-subtitle">Consumables and reusable equipment owned by the club.</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreateModal}>
            + Add Item
          </button>
        )}
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search by name..."
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
        />
        <select
          className="input"
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
        >
          <option value="">All categories</option>
          <option value="consumable">Consumable</option>
          <option value="equipment">Equipment</option>
        </select>
        <select
          className="input"
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="issued">Issued</option>
          <option value="damaged">Damaged</option>
          <option value="missing">Missing</option>
        </select>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={filters.lowStock}
            onChange={(e) => setFilters((f) => ({ ...f, lowStock: e.target.checked }))}
          />
          Low stock only
        </label>
      </div>

      {loading && <Loader label="Loading inventory..." />}
      {!loading && error && <EmptyState title="Could not load inventory" message={error} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState title="No inventory items found" message="Try adjusting filters, or add the club's first item." />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Supplier</th>
                <th>Price</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className={item.isLowStock ? 'row-warning' : ''}>
                  <td>
                    {item.name}
                    {item.isLowStock && <span className="inline-flag">Low stock</span>}
                  </td>
                  <td>{item.category}</td>
                  <td>
                    {item.quantity} {item.unit}
                  </td>
                  <td>{item.category === 'equipment' ? <StatusBadge status={item.status} /> : '-'}</td>
                  <td>{item.supplier || '-'}</td>
                  <td>Rs. {item.purchasePrice}</td>
                  {isAdmin && (
                    <td className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(item)}>
                        Edit
                      </button>
                      {item.category === 'equipment' && item.status === 'available' && (
                        <button className="btn btn-ghost btn-sm" onClick={() => openIssueModal(item)}>
                          Issue
                        </button>
                      )}
                      {item.category === 'equipment' && item.status === 'issued' && (
                        <button className="btn btn-ghost btn-sm" onClick={() => openReturnModal(item)}>
                          Return
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>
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
        <Modal title={editingItem ? 'Edit Item' : 'Add Item'} onClose={() => setModalOpen(false)} width={560}>
          <form className="form-grid" onSubmit={handleSave}>
            <label className="field">
              <span>Name</span>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </label>
            <label className="field">
              <span>Category</span>
              <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                <option value="consumable">Consumable</option>
                <option value="equipment">Equipment</option>
              </select>
            </label>
            <label className="field">
              <span>Unit</span>
              <input value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))} />
            </label>
            <label className="field">
              <span>Quantity</span>
              <input
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Minimum Threshold</span>
              <input
                type="number"
                min="0"
                value={form.minThreshold}
                onChange={(e) => setForm((f) => ({ ...f, minThreshold: e.target.value }))}
              />
            </label>
            <label className="field">
              <span>Purchase Price (Rs.)</span>
              <input
                type="number"
                min="0"
                value={form.purchasePrice}
                onChange={(e) => setForm((f) => ({ ...f, purchasePrice: e.target.value }))}
              />
            </label>
            <label className="field">
              <span>Supplier</span>
              <input value={form.supplier} onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))} />
            </label>
            <label className="field">
              <span>Purchase Date</span>
              <input
                type="date"
                value={form.purchaseDate}
                onChange={(e) => setForm((f) => ({ ...f, purchaseDate: e.target.value }))}
              />
            </label>
            {form.category === 'equipment' && (
              <label className="field">
                <span>Status</span>
                <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                  <option value="available">Available</option>
                  <option value="issued">Issued</option>
                  <option value="damaged">Damaged</option>
                  <option value="missing">Missing</option>
                </select>
              </label>
            )}
            <label className="field field-wide">
              <span>Notes</span>
              <textarea rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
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

      {issueModalItem && (
        <Modal title={`Issue "${issueModalItem.name}"`} onClose={() => setIssueModalItem(null)}>
          <form className="form-grid" onSubmit={handleIssue}>
            <label className="field field-wide">
              <span>Issued To</span>
              <input
                value={issueForm.issuedTo}
                onChange={(e) => setIssueForm((f) => ({ ...f, issuedTo: e.target.value }))}
                required
              />
            </label>
            <label className="field field-wide">
              <span>Linked Project/Event (optional)</span>
              <select
                value={issueForm.activity}
                onChange={(e) => setIssueForm((f) => ({ ...f, activity: e.target.value }))}
              >
                <option value="">None</option>
                {activitiesList.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field field-wide">
              <span>Expected Return Date</span>
              <input
                type="date"
                value={issueForm.expectedReturnDate}
                onChange={(e) => setIssueForm((f) => ({ ...f, expectedReturnDate: e.target.value }))}
              />
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setIssueModalItem(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Issue
              </button>
            </div>
          </form>
        </Modal>
      )}

      {returnModalItem && (
        <Modal title={`Return "${returnModalItem.name}"`} onClose={() => setReturnModalItem(null)}>
          <form className="form-grid" onSubmit={handleReturn}>
            <label className="field field-wide">
              <span>Condition on Return</span>
              <select
                value={returnForm.status}
                onChange={(e) => setReturnForm((f) => ({ ...f, status: e.target.value }))}
              >
                <option value="returned">Good / Returned</option>
                <option value="damaged">Damaged</option>
                <option value="missing">Missing</option>
              </select>
            </label>
            <label className="field field-wide">
              <span>Notes</span>
              <textarea
                rows={2}
                value={returnForm.condition}
                onChange={(e) => setReturnForm((f) => ({ ...f, condition: e.target.value }))}
              />
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setReturnModalItem(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Return
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
