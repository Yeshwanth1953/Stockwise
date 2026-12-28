import { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { getDashboardSummary } from '../api/dashboard';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { getErrorMessage } from '../utils/getErrorMessage';

const EQUIPMENT_COLORS = { available: '#22c55e', issued: '#eab308', damaged: '#ef4444', missing: '#f97316' };
const currency = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN')}`;

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getDashboardSummary()
      .then((res) => active && setSummary(res.data))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader label="Loading dashboard..." />;
  if (error) return <EmptyState title="Could not load dashboard" message={error} />;
  if (!summary) return null;

  const equipmentData = Object.entries(summary.inventory.equipmentStatus).map(([status, count]) => ({
    name: status,
    value: count,
  }));
  const hasEquipment = equipmentData.some((d) => d.value > 0);

  const financeData = [
    { name: 'Budget + Income', value: summary.finance.totalInflow },
    { name: 'Expenditure', value: summary.finance.totalExpenditure },
    { name: 'Remaining', value: summary.finance.remainingBudget },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Live overview of inventory, activities and finances.</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Inventory Items" value={summary.inventory.totalItems} />
        <StatCard label="Total Quantity On Hand" value={summary.inventory.totalQuantity} />
        <StatCard label="Inventory Value" value={currency(summary.inventory.inventoryValue)} />
        <StatCard
          label="Low Stock Items"
          value={summary.inventory.lowStockCount}
          tone={summary.inventory.lowStockCount > 0 ? 'warning' : 'default'}
        />
        <StatCard label="Total Expenditure" value={currency(summary.finance.totalExpenditure)} />
        <StatCard label="Budget + Income" value={currency(summary.finance.totalInflow)} />
        <StatCard
          label="Remaining Budget"
          value={currency(summary.finance.remainingBudget)}
          tone={summary.finance.remainingBudget < 0 ? 'danger' : 'success'}
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Equipment Status</h3>
          {!hasEquipment ? (
            <EmptyState title="No equipment recorded yet" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={equipmentData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>
                  {equipmentData.map((entry) => (
                    <Cell key={entry.name} fill={EQUIPMENT_COLORS[entry.name] || '#64748b'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3>Budget Overview</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={financeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#243042" />
              <XAxis dataKey="name" stroke="#8b96a5" fontSize={12} />
              <YAxis stroke="#8b96a5" fontSize={12} />
              <Tooltip />
              <Bar dataKey="value" fill="#6ea8fe" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Low Stock Alerts</h3>
          {summary.lowStockItems.length === 0 ? (
            <EmptyState title="Nothing is low on stock" />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Threshold</th>
                </tr>
              </thead>
              <tbody>
                {summary.lowStockItems.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>
                      {item.quantity} {item.unit}
                    </td>
                    <td>{item.minThreshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h3>Recent Transactions</h3>
          {summary.recentTransactions.length === 0 ? (
            <EmptyState title="No transactions yet" />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentTransactions.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <StatusBadge status={t.type} />
                    </td>
                    <td>{t.category}</td>
                    <td>{currency(t.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
