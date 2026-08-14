import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { FiCheck, FiX, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { listLeaveRequests, setLeaveStatus } from '../services/LeaveService';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import { formatDate } from '../utils/format';
import '../pages/DashboardComponent.css';
import './LeaveManagementComponent.css';

const TABS = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
];

const LeaveManagementComponent = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('PENDING');
  const [confirmAction, setConfirmAction] = useState(null); // { id, status, name }
  const [processing, setProcessing] = useState(false);

  const load = () => {
    setLoading(true);
    listLeaveRequests()
      .then(setRequests)
      .catch((error) => {
        console.error('Error loading leave requests', error);
        toast.error('Could not load leave requests.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  const counts = useMemo(() => ({
    PENDING: requests.filter((r) => r.status === 'PENDING').length,
    APPROVED: requests.filter((r) => r.status === 'APPROVED').length,
    REJECTED: requests.filter((r) => r.status === 'REJECTED').length,
  }), [requests]);

  const filtered = requests.filter((r) => r.status === tab);

  const handleConfirm = () => {
    if (!confirmAction) return;
    setProcessing(true);
    setLeaveStatus(confirmAction.id, confirmAction.status)
      .then(() => {
        toast.success(`Leave request ${confirmAction.status === 'APPROVED' ? 'approved' : 'rejected'}.`);
        load();
      })
      .catch((error) => {
        console.error('Error updating leave request', error);
        toast.error('Could not update this request.');
      })
      .finally(() => {
        setProcessing(false);
        setConfirmAction(null);
      });
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Workforce</p>
          <h2>Leave Management</h2>
          <p className="text-soft">Review and act on employee leave requests.</p>
        </div>
        <span className="ems-demo-tag">Demo data</span>
      </div>

      <div className="ems-stat-grid ems-stat-grid-3">
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-accent"><FiClock size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.PENDING}</div><div className="ems-stat-label">Pending</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-success"><FiCheckCircle size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.APPROVED}</div><div className="ems-stat-label">Approved</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-danger"><FiXCircle size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.REJECTED}</div><div className="ems-stat-label">Rejected</div></div>
        </div>
      </div>

      <div className="ems-card" style={{ padding: 0 }}>
        <div className="ems-tab-row">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`ems-tab-btn ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label} <span className="ems-tab-count">{counts[t.key]}</span>
            </button>
          ))}
        </div>

        {!loading && filtered.length === 0 && (
          <EmptyState variant="no-data" title={`No ${tab.toLowerCase()} requests`} message="Nothing to show in this tab right now." />
        )}

        <div className="ems-leave-list">
          {filtered.map((req, i) => (
            <motion.div
              key={req.id}
              className="ems-leave-row"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, duration: 0.2 }}
            >
              <div className="ems-leave-row-main">
                <strong>{req.employeeName}</strong>
                <span className="text-faint">{req.leaveType} · {req.days} day{req.days === 1 ? '' : 's'}</span>
              </div>
              <div className="ems-leave-row-dates text-faint">
                {formatDate(req.startDate)} — {formatDate(req.endDate)}
              </div>
              <div className="ems-leave-row-reason text-soft">{req.reason}</div>
              {tab === 'PENDING' ? (
                <div className="ems-leave-row-actions">
                  <button
                    className="ems-btn ems-btn-outline ems-btn-sm"
                    style={{ borderColor: 'var(--success)', color: 'var(--success)' }}
                    onClick={() => setConfirmAction({ id: req.id, status: 'APPROVED', name: req.employeeName })}
                  >
                    <FiCheck /> Approve
                  </button>
                  <button
                    className="ems-btn ems-btn-outline ems-btn-danger-outline ems-btn-sm"
                    onClick={() => setConfirmAction({ id: req.id, status: 'REJECTED', name: req.employeeName })}
                  >
                    <FiX /> Reject
                  </button>
                </div>
              ) : (
                <span className={`ems-badge ems-badge-${req.status === 'APPROVED' ? 'success' : 'danger'}`}>
                  {req.status === 'APPROVED' ? 'Approved' : 'Rejected'}
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={!!confirmAction}
        title={confirmAction?.status === 'APPROVED' ? 'Approve this leave request?' : 'Reject this leave request?'}
        message={confirmAction ? `${confirmAction.name}'s request will be marked as ${confirmAction.status.toLowerCase()}.` : ''}
        confirmLabel={confirmAction?.status === 'APPROVED' ? 'Approve' : 'Reject'}
        tone={confirmAction?.status === 'APPROVED' ? 'primary' : 'danger'}
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};

export default LeaveManagementComponent;
