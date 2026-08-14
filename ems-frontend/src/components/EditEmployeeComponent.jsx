import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiEdit3 } from 'react-icons/fi';
import EmployeeForm from './employee/EmployeeForm';
import { getEmployeeById, updateEmployee } from '../services/EmployeeService';

// "Edit Employee" page. Requires GET /api/employees/{id} and
// PUT /api/employees/{id} on the backend — see Backend Changes notes.
const EditEmployeeComponent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    getEmployeeById(id)
      .then((res) => setEmployee(res.data))
      .catch((error) => {
        console.error('Error loading employee', error);
        setLoadError(true);
        toast.error('Could not load this employee. The Get-by-ID endpoint may not exist yet on the backend.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = (values) => {
    setSubmitting(true);
    updateEmployee(id, values)
      .then(() => {
        toast.success('Employee details updated.');
        navigate('/employees');
      })
      .catch((error) => {
        console.error('Error updating employee', error);
        toast.error('Could not save changes. The Update endpoint may not exist yet on the backend.');
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow"><FiEdit3 /> Edit Record</p>
          <h2>Edit Employee</h2>
          <p className="text-soft">Update this employee's details and save your changes.</p>
        </div>
      </div>

      {loading && (
        <div className="ems-loading-block">
          <span className="ems-spinner ems-spinner-lg" />
          Loading employee details…
        </div>
      )}

      {!loading && loadError && (
        <div className="ems-card" style={{ padding: 32, textAlign: 'center' }}>
          <p className="text-soft">
            We couldn't load employee #{id}. Make sure your backend exposes{' '}
            <code>GET /api/employees/{'{id}'}</code>.
          </p>
          <button className="ems-btn ems-btn-outline" onClick={() => navigate('/employees')}>
            Back to Employees
          </button>
        </div>
      )}

      {!loading && !loadError && employee && (
        <EmployeeForm
          key={employee.id}
          mode="edit"
          initialValues={employee}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/employees')}
          submitting={submitting}
        />
      )}
    </div>
  );
};

export default EditEmployeeComponent;
