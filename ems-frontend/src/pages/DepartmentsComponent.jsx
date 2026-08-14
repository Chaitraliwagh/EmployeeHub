import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiUserCheck, FiArrowRight, FiBriefcase } from 'react-icons/fi';
import { listEmployees } from '../services/EmployeeService';
import { listDepartments, createDepartment, updateDepartment, deleteDepartment } from '../services/DepartmentService';
import DepartmentFormModal from '../components/departments/DepartmentFormModal';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import './DepartmentsComponent.css';

const DepartmentsComponent = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = () => {
    setLoading(true);
    Promise.all([listEmployees(), listDepartments()])
      .then(([empRes, deptRes]) => {
        setEmployees(empRes.data ?? []);
        setDepartments(deptRes.data ?? []);
      })
      .catch((error) => {
        console.error('Error loading departments page', error);
        toast.error('Could not load department data.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll();
  }, []);

  const deptStats = useMemo(() => {
    const map = new Map();
    departments.forEach((d) => map.set(d.name, { total: 0, active: 0 }));
    employees.forEach((e) => {
      const name = e.department || 'Unassigned';
      if (!map.has(name)) map.set(name, { total: 0, active: 0 });
      const stat = map.get(name);
      stat.total += 1;
      if (!e.status || e.status === 'ACTIVE') stat.active += 1;
    });
    return map;
  }, [employees, departments]);

  const cards = useMemo(() => {
    const known = departments.map((d) => ({
      ...d,
      total: deptStats.get(d.name)?.total ?? 0,
      active: deptStats.get(d.name)?.active ?? 0,
    }));
    // Departments that show up on real employee records but aren't in
    // the (locally stored) department list yet — still surfaced so the
    // page reflects real data, just without manager/description.
    const knownNames = new Set(departments.map((d) => d.name));
    const extra = [...deptStats.entries()]
      .filter(([name]) => !knownNames.has(name))
      .map(([name, stat]) => ({ id: `unlisted-${name}`, name, description: '', managerName: '', unlisted: true, ...stat }));
    return [...known, ...extra];
  }, [departments, deptStats]);

  const openAddModal = () => {
    setEditingDept(null);
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setModalOpen(true);
  };

  const handleSubmit = (values) => {
    setSubmitting(true);
    const action = editingDept
      ? updateDepartment(editingDept.id, values)
      : createDepartment(values);

    action
      .then(() => {
        toast.success(editingDept ? 'Department updated.' : 'Department added.');
        setModalOpen(false);
        loadAll();
      })
      .catch((error) => {
        console.error('Error saving department', error);
        toast.error('Could not save this department.');
      })
      .finally(() => setSubmitting(false));
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    deleteDepartment(deleteTarget.id)
      .then(() => {
        toast.success(`${deleteTarget.name} was removed.`);
        setDeleteTarget(null);
        loadAll();
      })
      .catch((error) => {
        console.error('Error deleting department', error);
        toast.error('Could not delete this department.');
      })
      .finally(() => setDeleting(false));
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Organization</p>
          <h2>Departments</h2>
          <p className="text-soft">
            {departments.length} department{departments.length === 1 ? '' : 's'} · headcount reflects real employee records
          </p>
        </div>
        <button className="ems-btn ems-btn-primary" onClick={openAddModal}>
          <FiPlus /> Add Department
        </button>
      </div>

      <div className="ems-card" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <FiBriefcase className="text-faint" />
        <span className="text-faint" style={{ fontSize: '0.82rem' }}>
          Department records are stored locally in your browser. Employee counts below are real, pulled from your live employee data.
        </span>
      </div>

      {loading && (
        <div className="ems-loading-block">
          <span className="ems-spinner ems-spinner-lg" />
          Loading departments…
        </div>
      )}

      {!loading && cards.length === 0 && (
        <EmptyState
          title="No departments yet"
          message="Add your first department to start organizing your workforce."
          actionLabel="Add Department"
          onAction={openAddModal}
        />
      )}

      {!loading && cards.length > 0 && (
        <div className="ems-dept-grid">
          <AnimatePresence>
            {cards.map((dept, i) => (
              <motion.div
                key={dept.id}
                className="ems-card ems-dept-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2, delay: i * 0.03 }}
                whileHover={{ y: -3 }}
              >
                <div className="ems-dept-card-header">
                  <div className="ems-dept-icon"><FiBriefcase size={18} /></div>
                  <div className="ems-dept-card-title">
                    <strong>{dept.name}</strong>
                    {dept.managerName ? (
                      <span className="text-faint">Managed by {dept.managerName}</span>
                    ) : (
                      <span className="text-faint">{dept.unlisted ? 'Not yet in your department list' : 'No manager assigned'}</span>
                    )}
                  </div>
                </div>

                {dept.description && <p className="text-soft ems-dept-description">{dept.description}</p>}

                <div className="ems-dept-stats">
                  <div>
                    <FiUsers size={14} />
                    <strong>{dept.total}</strong>
                    <span>Employees</span>
                  </div>
                  <div>
                    <FiUserCheck size={14} />
                    <strong>{dept.active}</strong>
                    <span>Active</span>
                  </div>
                </div>

                <div className="ems-dept-card-actions">
                  <button
                    className="ems-btn ems-btn-ghost ems-btn-sm"
                    onClick={() => navigate(`/employees?department=${encodeURIComponent(dept.name)}`)}
                  >
                    View employees <FiArrowRight />
                  </button>
                  {!dept.unlisted && (
                    <div className="ems-row-actions">
                      <button className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm" onClick={() => openEditModal(dept)} aria-label="Edit" title="Edit department">
                        <FiEdit2 size={13} />
                      </button>
                      <button className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm ems-btn-danger-outline" onClick={() => setDeleteTarget(dept)} aria-label="Delete" title="Delete department">
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <DepartmentFormModal
        open={modalOpen}
        mode={editingDept ? 'edit' : 'add'}
        initialValues={editingDept ?? undefined}
        onSubmit={handleSubmit}
        onCancel={() => setModalOpen(false)}
        submitting={submitting}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this department?"
        message={deleteTarget ? `This removes "${deleteTarget.name}" from your department list. Employees already assigned to it are not affected.` : ''}
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default DepartmentsComponent;
