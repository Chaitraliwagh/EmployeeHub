import { useState } from 'react';
import { FiX, FiAlertCircle } from 'react-icons/fi';
import { useEscapeKey } from '../../hooks/useEscapeKey';

const EMPTY = { name: '', description: '', managerName: '' };

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Department name is required.';
  return errors;
}

const DepartmentFormModal = ({ open, mode = 'add', initialValues, onSubmit, onCancel, submitting }) => {
  const [values, setValues] = useState(() => ({ ...EMPTY, ...initialValues }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEscapeKey(onCancel, open && !submitting);
  if (!open) return null;

  const handleChange = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setTouched({ name: true, description: true, managerName: true });
    if (Object.keys(validationErrors).length === 0) {
      onSubmit(values);
    }
  };

  return (
    <div className="ems-modal-overlay" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="ems-modal ems-animate-in ems-modal-form" onClick={(e) => e.stopPropagation()}>
        <button className="ems-modal-close" onClick={onCancel} aria-label="Close">
          <FiX />
        </button>
        <h3 style={{ textAlign: 'left', marginBottom: 4 }}>
          {mode === 'add' ? 'Add Department' : 'Edit Department'}
        </h3>
        <p className="text-soft" style={{ textAlign: 'left', marginBottom: 20 }}>
          Stored locally in your browser — connect a Department table on the backend to sync this org-wide.
        </p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="ems-field">
            <label className="ems-label" htmlFor="dept-name">
              Department Name<span className="req">*</span>
            </label>
            <input
              id="dept-name"
              className={`ems-input ${touched.name && errors.name ? 'is-invalid' : ''}`}
              value={values.name}
              onChange={handleChange('name')}
              onBlur={handleBlur('name')}
              placeholder="e.g. Engineering"
            />
            {touched.name && errors.name && (
              <p className="ems-error-text"><FiAlertCircle size={13} /> {errors.name}</p>
            )}
          </div>

          <div className="ems-field">
            <label className="ems-label" htmlFor="dept-manager">Manager</label>
            <input
              id="dept-manager"
              className="ems-input"
              value={values.managerName}
              onChange={handleChange('managerName')}
              placeholder="e.g. Jordan Blake"
            />
          </div>

          <div className="ems-field">
            <label className="ems-label" htmlFor="dept-description">Description</label>
            <textarea
              id="dept-description"
              className="ems-input"
              rows={3}
              value={values.description}
              onChange={handleChange('description')}
              placeholder="What this department is responsible for…"
              style={{ resize: 'vertical' }}
            />
          </div>

          <div className="ems-modal-actions">
            <button type="button" className="ems-btn ems-btn-outline" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : mode === 'add' ? 'Add Department' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentFormModal;
