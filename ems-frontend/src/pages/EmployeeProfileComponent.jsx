import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FiArrowLeft,
  FiEdit2,
  FiTrash2,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCalendar,
  FiBriefcase,
  FiHash,
  FiDollarSign,
  FiUser,
  FiFileText,
  FiAward,
  FiCheckSquare,
  FiUserPlus,
  FiEdit3,
} from 'react-icons/fi';
import { getEmployeeById, deleteEmployee, uploadEmployeeAvatar } from '../services/EmployeeService';
import Avatar from '../components/common/Avatar';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import { formatCurrency, formatDate } from '../utils/format';
import './EmployeeProfileComponent.css';

const InfoRow = ({ icon: Icon, label, value, unavailableHint }) => (
  <div className="ems-info-row">
    <div className="ems-info-icon"><Icon size={15} /></div>
    <div className="ems-info-text">
      <span className="text-faint">{label}</span>
      {value ? <strong>{value}</strong> : <em className="ems-info-unavailable">{unavailableHint}</em>}
    </div>
  </div>
);

const EmployeeProfileComponent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    // Intentional fetch-on-mount/id-change; loading/error flags reset
    // synchronously so the UI doesn't flash stale data while it loads.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setLoadError(false);
    getEmployeeById(id)
      .then((res) => setEmployee(res.data))
      .catch((error) => {
        console.error('Error loading employee profile', error);
        setLoadError(true);
        toast.error('Could not load this employee.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = () => {
    setDeleting(true);
    deleteEmployee(id)
      .then(() => {
        toast.success('Employee removed.');
        navigate('/employees');
      })
      .catch((error) => {
        console.error('Error deleting employee', error);
        toast.error('Could not delete employee.');
      })
      .finally(() => {
        setDeleting(false);
        setDeleteOpen(false);
      });
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    uploadEmployeeAvatar(employee.id, file)
      .then((res) => {
        setEmployee(res.data);
        toast.success('Photo updated.');
      })
      .catch((error) => {
        console.error('Error uploading avatar', error);
        toast.error(error.friendlyMessage || 'Could not upload photo.');
      })
      .finally(() => {
        setUploadingAvatar(false);
        e.target.value = ''; // allow re-selecting the same file later
      });
  };

  if (loading) {
    return (
      <div className="ems-page">
        <div className="ems-loading-block">
          <span className="ems-spinner ems-spinner-lg" />
          Loading employee profile…
        </div>
      </div>
    );
  }

  if (loadError || !employee) {
    return (
      <div className="ems-page">
        <div className="ems-card" style={{ padding: 32, textAlign: 'center' }}>
          <p className="text-soft">
            We couldn't load employee #{id}. Make sure your backend exposes{' '}
            <code>GET /api/employees/{'{id}'}</code>.
          </p>
          <button className="ems-btn ems-btn-outline" onClick={() => navigate('/employees')}>
            Back to Employees
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ems-page">
      <button className="ems-btn ems-btn-ghost ems-btn-sm ems-back-link" onClick={() => navigate('/employees')}>
        <FiArrowLeft /> Back to Employees
      </button>

      <div className="ems-card ems-profile-header">
        <button
          type="button"
          className="ems-avatar-upload-trigger"
          onClick={handleAvatarClick}
          disabled={uploadingAvatar}
          title="Change photo"
          style={{ background: 'none', border: 'none', padding: 0, cursor: uploadingAvatar ? 'wait' : 'pointer' }}
        >
          <Avatar firstName={employee.firstName} lastName={employee.lastName} size="lg" imageUrl={employee.profileImageUrl} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={handleAvatarChange}
          style={{ display: 'none' }}
        />
        <div className="ems-profile-header-info">
          <h2>{employee.firstName} {employee.lastName}</h2>
          <p className="text-soft">{employee.designation || 'No designation set'} · {employee.department || 'No department set'}</p>
          <div className="ems-profile-header-meta">
            <span className="text-faint"><FiHash size={12} /> {employee.employeeCode || `#${employee.id}`}</span>
            <StatusBadge status={employee.status} />
          </div>
        </div>
        <div className="ems-profile-header-actions">
          <button className="ems-btn ems-btn-outline" onClick={() => navigate(`/edit-employee/${employee.id}`)}>
            <FiEdit2 /> Edit
          </button>
          <button className="ems-btn ems-btn-outline ems-btn-danger-outline" onClick={() => setDeleteOpen(true)}>
            <FiTrash2 /> Delete
          </button>
        </div>
      </div>

      <div className="ems-profile-grid">
        <div className="ems-card ems-profile-section">
          <div className="ems-card-header"><h3>Personal Information</h3></div>
          <div className="ems-info-list">
            <InfoRow icon={FiUser} label="Full Name" value={`${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim()} />
            <InfoRow icon={FiMail} label="Email" value={employee.email} />
            <InfoRow icon={FiPhone} label="Phone" value={employee.phoneNumber} unavailableHint="No phone number on file" />
            <InfoRow icon={FiMapPin} label="Address" value={employee.address} unavailableHint="No address on file" />
            <InfoRow icon={FiCalendar} label="Date of Birth" value={employee.dateOfBirth ? formatDate(employee.dateOfBirth) : null} unavailableHint="No date of birth on file" />
          </div>
        </div>

        <div className="ems-card ems-profile-section">
          <div className="ems-card-header"><h3>Job Information</h3></div>
          <div className="ems-info-list">
            <InfoRow icon={FiHash} label="Employee ID" value={employee.employeeCode || `#${employee.id}`} />
            <InfoRow icon={FiBriefcase} label="Department" value={employee.department} />
            <InfoRow icon={FiBriefcase} label="Designation" value={employee.designation} />
            <InfoRow icon={FiCalendar} label="Joining Date" value={employee.joiningDate ? formatDate(employee.joiningDate) : null} />
            <InfoRow icon={FiDollarSign} label="Salary" value={employee.salary ? formatCurrency(employee.salary) : null} />
            <InfoRow icon={FiUser} label="Manager" value={employee.managerName} unavailableHint="No manager assigned" />
            <InfoRow icon={FiCheckSquare} label="Employment Status" value={employee.status} />
          </div>
        </div>
      </div>

      <div className="ems-profile-grid">
        <div className="ems-card ems-profile-section">
          <div className="ems-card-header">
            <h3>Performance</h3>
            <span className="ems-demo-tag">Demo data</span>
          </div>
          <div className="ems-perf-grid">
            <div className="ems-perf-stat"><strong>82%</strong><span>Performance score</span></div>
            <div className="ems-perf-stat"><strong>96%</strong><span>Attendance</span></div>
            <div className="ems-perf-stat"><strong>14</strong><span>Projects completed</span></div>
            <div className="ems-perf-stat"><strong>58</strong><span>Tasks completed</span></div>
          </div>
        </div>

        <div className="ems-card ems-profile-section">
          <div className="ems-card-header">
            <h3>Activity Timeline</h3>
            <span className="ems-demo-tag">Demo data</span>
          </div>
          <ul className="ems-timeline">
            <li><FiUserPlus size={14} /> <span>Joined as {employee.designation || 'employee'}</span><span className="text-faint">{formatDate(employee.joiningDate)}</span></li>
            <li><FiEdit3 size={14} /> <span>Profile details updated</span><span className="text-faint">Recently</span></li>
            <li><FiAward size={14} /> <span>Completed onboarding</span><span className="text-faint">On joining</span></li>
          </ul>
        </div>
      </div>

      <div className="ems-card ems-profile-section">
        <div className="ems-card-header">
          <h3>Documents</h3>
          <span className="ems-demo-tag">UI only — no file upload yet</span>
        </div>
        <div className="ems-documents-grid">
          {['Resume', 'ID Proof', 'Certificates'].map((doc) => (
            <div key={doc} className="ems-document-tile">
              <FiFileText size={22} />
              <strong>{doc}</strong>
              <span className="text-faint">Not uploaded</span>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={deleteOpen}
        title="Delete this employee?"
        message={`This will permanently remove ${employee.firstName} ${employee.lastName} from the directory.`}
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
};

export default EmployeeProfileComponent;