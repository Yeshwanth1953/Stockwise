import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  allocateItemToActivity,
} from '../api/activities';
import { getItems } from '../api/items';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { getErrorMessage } from '../utils/getErrorMessage';

const emptyForm = {
  type: 'project',
  name: '',
  description: '',
  status: 'planned',
  startDate: '',
  endDate: '',
  teamMembers: '',
};

export default function Activities() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [typeFilter, setTypeFilter] = useState('');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [allocateTarget, setAllocateTarget] = useState(null);
  const [itemsList, setItemsList] = useState([]);
  const [allocateForm, setAllocateForm] = useState({ itemId: '', quantityUsed: 1 });

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const res = await getActivities(params);
      setActivities(res.data);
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

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({
      type: a.type,
      name: a.name,
      description: a.description || '',
      status: a.status,
      startDate: a.startDate ? a.startDate.slice(0, 10) : '',
      endDate: a.endDate ? a.endDate.slice(0, 10) : '',
      teamMembers: (a.teamMembers || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      teamMembers: form.teamMembers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editing) {
        await updateActivity(editing._id, payload);
        showToast('Updated', 'success');
      } else {
        await createActivity(payload);
        showToast('Created', 'success');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a) => {
    if (!window.confirm(`Delete "${a.name}"?`)) return;
    try {
      await deleteActivity(a._id);
      showToast('Deleted', 'success');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const openAllocate = async (a) => {
    setAllocateTarget(a);
    setAllocateForm({ itemId: '', quantityUsed: 1 });
    try {
      const res = await getItems();
      setItemsList(res.data);
    } catch {
      setItemsList([]);
    }
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    try {
      await allocateItemToActivity(allocateTarget._id, allocateForm);
      showToast('Item allocated', 'success');
      setAllocateTarget(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Projects &amp; Events</h1>
          <p className="page-subtitle">Technical projects and club events, with linked materials.</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreate}>
            + New
          </button>
        )}
      </div>

      <div className="toolbar">
        <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All</option>
          <option value="project">Projects</option>
          <option value="event">Events</option>
        </select>
      </div>

      {loading && <Loader label="Loading..." />}
      {!loading && error && <EmptyState title="Could not load" message={error} />}
      {!loading && !error && activities.length === 0 && (
        <EmptyState title="Nothing here yet" message="Create the club's first project or event." />
      )}

      {!loading && !error && activities.length > 0 && (
        <div className="card-grid">
          {activities.map((a) => (
            <div className="card activity-card" key={a._id}>
              <div className="activity-card-header">
                <span className="badge badge-type">{a.type}</span>
                <StatusBadge status={a.status} />
              </div>
              <h3>{a.name}</h3>
              <p className="muted">{a.description || 'No description'}</p>
              <div className="activity-meta">
                <span>Team: {a.teamMembers?.length ? a.teamMembers.join(', ') : '-'}</span>
              </div>
              <div className="activity-items">
                <strong>Allocated materials:</strong>
                {a.allocatedItems?.length ? (
                  <ul>
                    {a.allocatedItems.map((ai) => (
                      <li key={ai.item?._id || ai.item}>
                        {ai.item?.name || 'Item'} &times; {ai.quantityUsed}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="muted"> none yet</span>
                )}
              </div>
              {isAdmin && (
                <div className="actions-cell">
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(a)}>
                    Edit
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => openAllocate(a)}>
                    Allocate Item
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a)}>
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit' : 'New Project / Event'} onClose={() => setModalOpen(false)} width={560}>
          <form className="form-grid" onSubmit={handleSave}>
            <label className="field">
              <span>Type</span>
              <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option value="project">Project</option>
                <option value="event">Event</option>
              </select>
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                <option value="planned">Planned</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label className="field field-wide">
              <span>Name</span>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </label>
            <label className="field field-wide">
              <span>Description</span>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </label>
            <label className="field">
              <span>Start Date</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
            </label>
            <label className="field">
              <span>End Date</span>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              />
            </label>
            <label className="field field-wide">
              <span>Team Members (comma separated)</span>
              <input
                value={form.teamMembers}
                onChange={(e) => setForm((f) => ({ ...f, teamMembers: e.target.value }))}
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

      {allocateTarget && (
        <Modal title={`Allocate Material to "${allocateTarget.name}"`} onClose={() => setAllocateTarget(null)}>
          <form className="form-grid" onSubmit={handleAllocate}>
            <label className="field field-wide">
              <span>Item</span>
              <select
                value={allocateForm.itemId}
                onChange={(e) => setAllocateForm((f) => ({ ...f, itemId: e.target.value }))}
                required
              >
                <option value="">Select an item...</option>
                {itemsList.map((i) => (
                  <option key={i._id} value={i._id}>
                    {i.name} ({i.quantity} {i.unit} available)
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Quantity</span>
              <input
                type="number"
                min="1"
                value={allocateForm.quantityUsed}
                onChange={(e) => setAllocateForm((f) => ({ ...f, quantityUsed: e.target.value }))}
                required
              />
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setAllocateTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Allocate
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
