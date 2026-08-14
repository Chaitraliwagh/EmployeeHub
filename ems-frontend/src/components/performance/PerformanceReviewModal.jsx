import { useEffect, useState } from 'react';
import { FiX, FiAward } from 'react-icons/fi';
import { useEscapeKey } from '../../hooks/useEscapeKey';

const EMPTY_FORM = { score: 0, attendance: 0, tasksCompleted: 0, goalsCompleted: 0, goalsTotal: 6 };

const PerformanceReviewModal = ({ open, employee, initialValues, loading, onSave, onCancel }) => {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (open) {
      setForm(initialValues ?? EMPTY_FORM);
    }
  }, [open, initialValues]);

  useEscapeKey(onCancel, open && !loading);
  if (!open) return null;

  const handleChange = (field) => (e) => {
    const raw = e.target.value;
    const num = raw === '' ? 0 : Number(raw);
    setForm((prev) => ({ ...prev, [field]: Number.isNaN(num) ? 0 : num }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading) return; // prevent duplicate submission
    onSave(form);
  };

  return (
    <div
      className="ems-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="performance-modal-title"
      onClick={onCancel}
    >
      <div className="ems-modal ems-animate-in" onClick={(e) => e.stopPropagation()}>
        <button className="ems-modal-close" onClick={onCancel} aria-label="Close">
          <FiX />
        </button>
        <div className="ems-modal-icon ems-modal-icon-brand">
          <FiAward />
        </div>
        <h3 id="performance-modal-title">
          Rate {employee?.firstName} {employee?.lastName}
        </h3>

        <form onSubmit={handleSubmit} className="ems-form-grid" style={{ marginTop: 12, textAlign: 'left' }}>
          <label className="ems-field">
            <span>Score (0–100)</span>
            <input
              type="number" min="0" max="100" required
              value={form.score} onChange={handleChange('score')}
              autoFocus
            />
          </label>
          <label className="ems-field">
            <span>Attendance % (0–100)</span>
            <input
              type="number" min="0" max="100" required
              value={form.attendance} onChange={handleChange('attendance')}
            />
          </label>
          <label className="ems-field">
            <span>Tasks completed</span>
            <input
              type="number" min="0" required
              value={form.tasksCompleted} onChange={handleChange('tasksCompleted')}
            />
          </label>
          <label className="ems-field">
            <span>Goals completed</span>
            <input
              type="number" min="0" required
              value={form.goalsCompleted} onChange={handleChange('goalsCompleted')}
            />
          </label>
          <label className="ems-field">
            <span>Goals total</span>
            <input
              type="number" min="1" required
              value={form.goalsTotal} onChange={handleChange('goalsTotal')}
            />
          </label>

          <div className="ems-modal-actions">
            <button type="button" className="ems-btn ems-btn-outline" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="ems-btn ems-btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PerformanceReviewModal;