import { useState } from 'react';
import { FiAlertCircle } from 'react-icons/fi';
import { DEPARTMENTS, DESIGNATIONS, STATUS_OPTIONS } from '../../constants/employeeOptions';
import './EmployeeForm.css';

const EMPTY_EMPLOYEE = {
  firstName: '',
  lastName: '',
  email: '',
  department: '',
  designation: '',
  phoneNumber: '',
  salary: '',
  joiningDate: '',
  status: 'ACTIVE',
  address: '',
  dateOfBirth: '',
  managerName: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s-()]{7,15}$/;

function validate(values) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'First name is required.';
  if (!values.lastName.trim()) errors.lastName = 'Last name is required.';

  if (!values.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.department) errors.department = 'Select a department.';
  if (!values.designation) errors.designation = 'Select a designation.';

  if (values.phoneNumber && !PHONE_REGEX.test(values.phoneNumber.trim())) {
    errors.phoneNumber = 'Enter a valid phone number.';
  }

  if (values.salary !== '' && (Number.isNaN(Number(values.salary)) || Number(values.salary) < 0)) {
    errors.salary = 'Salary must be a positive number.';
  }

  if (values.dateOfBirth && new Date(values.dateOfBirth) > new Date()) {
    errors.dateOfBirth = 'Date of birth cannot be in the future.';
  }

  return errors;
}
/**
 * mode: 'add' | 'edit'
 * initialValues: employee object to prefill (edit mode)
 * onSubmit(values): called with validated form values
 * submitting: disables the submit button while a request is in flight
 */
// Note: when editing, the parent should render this with `key={employee.id}`
// so switching to a different employee mounts a fresh form instead of
// needing an effect to re-sync state.
const EmployeeForm = ({ mode = 'add', initialValues, onSubmit, onCancel, submitting }) => {
  const [values, setValues] = useState(() => ({ ...EMPTY_EMPLOYEE, ...initialValues }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      setErrors(validate({ ...values, [field]: value }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validate(values);
    setErrors(validation);
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      department: true,
      designation: true,
      phoneNumber: true,
      salary: true,
    });
    if (Object.keys(validation).length === 0) {
      onSubmit(values);
    }
  };
  

  const handleReset = () => {
    setValues({ ...EMPTY_EMPLOYEE, ...initialValues });
    setErrors({});
    setTouched({});
  };

  const fieldError = (field) => touched[field] && errors[field];

  return (
    <form className="ems-card ems-employee-form ems-animate-in" onSubmit={handleSubmit} noValidate>
      <div className="ems-form-grid">
        <div className="ems-field">
          <label className="ems-label" htmlFor="firstName">
            First Name<span className="req">*</span>
          </label>
          <input
            id="firstName"
            className={`ems-input ${fieldError('firstName') ? 'is-invalid' : ''}`}
            value={values.firstName}
            onChange={handleChange('firstName')}
            onBlur={handleBlur('firstName')}
            placeholder="e.g. Priya"
          />
          {fieldError('firstName') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.firstName}
            </div>
          )}
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="lastName">
            Last Name<span className="req">*</span>
          </label>
          <input
            id="lastName"
            className={`ems-input ${fieldError('lastName') ? 'is-invalid' : ''}`}
            value={values.lastName}
            onChange={handleChange('lastName')}
            onBlur={handleBlur('lastName')}
            placeholder="e.g. Sharma"
          />
          {fieldError('lastName') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.lastName}
            </div>
          )}
        </div>

        <div className="ems-field ems-field-wide">
          <label className="ems-label" htmlFor="email">
            Email<span className="req">*</span>
          </label>
          <input
            id="email"
            type="email"
            className={`ems-input ${fieldError('email') ? 'is-invalid' : ''}`}
            value={values.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            placeholder="name@company.com"
          />
          {fieldError('email') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.email}
            </div>
          )}
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="department">
            Department<span className="req">*</span>
          </label>
          <select
            id="department"
            className={`ems-select ${fieldError('department') ? 'is-invalid' : ''}`}
            value={values.department}
            onChange={handleChange('department')}
            onBlur={handleBlur('department')}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {fieldError('department') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.department}
            </div>
          )}
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="designation">
            Designation<span className="req">*</span>
          </label>
          <select
            id="designation"
            className={`ems-select ${fieldError('designation') ? 'is-invalid' : ''}`}
            value={values.designation}
            onChange={handleChange('designation')}
            onBlur={handleBlur('designation')}
          >
            <option value="">Select designation</option>
            {DESIGNATIONS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {fieldError('designation') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.designation}
            </div>
          )}
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="phoneNumber">Phone Number</label>
          <input
            id="phoneNumber"
            className={`ems-input ${fieldError('phoneNumber') ? 'is-invalid' : ''}`}
            value={values.phoneNumber}
            onChange={handleChange('phoneNumber')}
            onBlur={handleBlur('phoneNumber')}
            placeholder="e.g. +91 98765 43210"
          />
          {fieldError('phoneNumber') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.phoneNumber}
            </div>
          )}
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="salary">Salary (USD / year)</label>
          <input
            id="salary"
            type="number"
            min="0"
            className={`ems-input ${fieldError('salary') ? 'is-invalid' : ''}`}
            value={values.salary}
            onChange={handleChange('salary')}
            onBlur={handleBlur('salary')}
            placeholder="e.g. 65000"
          />
          {fieldError('salary') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.salary}
            </div>
          )}
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="joiningDate">Joining Date</label>
          <input
            id="joiningDate"
            type="date"
            className="ems-input"
            value={values.joiningDate}
            onChange={handleChange('joiningDate')}
          />
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="status">Status</label>
          <select
            id="status"
            className="ems-select"
            value={values.status}
            onChange={handleChange('status')}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="dateOfBirth">Date of Birth</label>
          <input
            id="dateOfBirth"
            type="date"
            className={`ems-input ${fieldError('dateOfBirth') ? 'is-invalid' : ''}`}
            value={values.dateOfBirth}
            onChange={handleChange('dateOfBirth')}
            onBlur={handleBlur('dateOfBirth')}
          />
          {fieldError('dateOfBirth') && (
            <div className="ems-error-text">
              <FiAlertCircle /> {errors.dateOfBirth}
            </div>
          )}
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="managerName">Manager</label>
          <input
            id="managerName"
            className="ems-input"
            value={values.managerName}
            onChange={handleChange('managerName')}
            placeholder="e.g. Anita Desai"
          />
        </div>

        <div className="ems-field ems-field-wide">
          <label className="ems-label" htmlFor="address">Address</label>
          <input
            id="address"
            className="ems-input"
            value={values.address}
            onChange={handleChange('address')}
            placeholder="e.g. 221B, MG Road, Pune"
          />
        </div>
      </div>

      <div className="ems-form-actions">
        <button type="button" className="ems-btn ems-btn-ghost" onClick={handleReset} disabled={submitting}>
          Reset
        </button>
        <div className="ems-form-actions-right">
          <button type="button" className="ems-btn ems-btn-outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : mode === 'edit' ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default EmployeeForm;
