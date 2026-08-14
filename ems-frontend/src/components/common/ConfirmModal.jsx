import { FiAlertTriangle, FiX } from 'react-icons/fi';
import { useEscapeKey } from '../../hooks/useEscapeKey';

const ConfirmModal = ({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  useEscapeKey(onCancel, open && !loading);
  if (!open) return null;

  return (
    <div
      className="ems-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div className="ems-modal ems-animate-in" onClick={(e) => e.stopPropagation()}>
        <button className="ems-modal-close" onClick={onCancel} aria-label="Close">
          <FiX />
        </button>
        <div className={`ems-modal-icon ems-modal-icon-${tone}`}>
          <FiAlertTriangle />
        </div>
        <h3 id="confirm-modal-title">{title}</h3>
        {message && <p className="text-soft">{message}</p>}
        <div className="ems-modal-actions">
          <button className="ems-btn ems-btn-outline" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            className={`ems-btn ${tone === 'danger' ? 'ems-btn-danger' : 'ems-btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
