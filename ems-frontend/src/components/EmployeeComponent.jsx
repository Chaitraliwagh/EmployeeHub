import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiUserPlus } from 'react-icons/fi';
import EmployeeForm from './employee/EmployeeForm';
import { createEmployee } from '../services/EmployeeService';

// "Add Employee" page — thin wrapper around the shared EmployeeForm.
const EmployeeComponent = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (values) => {
    setSubmitting(true);
    createEmployee(values)
      .then(() => {
        toast.success(`${values.firstName} ${values.lastName} was added successfully.`);
        navigate('/employees');
      })
      .catch((error) => {
        console.error('Error adding employee', error);
        toast.error('Could not add employee. Please try again.');
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow"><FiUserPlus /> New Record</p>
          <h2>Add Employee</h2>
          <p className="text-soft">Fill in the details below to add a new employee to the directory.</p>
        </div>
      </div>

      <EmployeeForm
        mode="add"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/employees')}
        submitting={submitting}
      />
    </div>
  );
};

export default EmployeeComponent;
