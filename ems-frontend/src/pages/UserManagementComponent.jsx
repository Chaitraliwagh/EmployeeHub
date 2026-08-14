import { useEffect, useMemo, useState } from 'react';
import { FiEdit2, FiPlus, FiShield, FiTrash2, FiUsers } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { listEmployees } from '../services/EmployeeService';
import { listCompanies } from '../services/CompanyService';
import { createUser, deleteUser, listUsers, updateUser } from '../services/UserService';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/common/EmptyState';
import '../components/ListEmployeeComponent.css';
import './UserManagementComponent.css';

const EMPTY_FORM = { username: '', password: '', role: 'EMPLOYEE', employeeId: '', companyId: '' };

const UserManagementComponent = () => {
  const { auth } = useAuth();
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([listUsers(), listEmployees(), listCompanies()])
      .then(([userResponse, employeeResponse, companyResponse]) => {
        setUsers(userResponse.data ?? []);
        setEmployees(employeeResponse.data ?? []);
        setCompanies(companyResponse.data ?? []);
      })
      .catch((error) => toast.error(error.friendlyMessage || 'Could not load user accounts.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const visibleUsers = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter((user) => [user.username, user.role, user.employeeName].filter(Boolean)
      .some((value) => value.toLowerCase().includes(term)));
  }, [query, users]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({ username: user.username, password: '', role: user.role, employeeId: user.employeeId ? String(user.employeeId) : '', companyId: user.companyId ? String(user.companyId) : '' });
    setModalOpen(true);
  };

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const setRole = (event) => setForm((current) => ({ ...current, role: event.target.value, employeeId: event.target.value === 'EMPLOYEE' ? current.employeeId : '', companyId: event.target.value === 'HR' ? current.companyId : '' }));

  const save = (event) => {
    event.preventDefault();
    if (!form.username.trim()) return toast.info('Enter a username.');
    if (!editing && form.password.length < 6) return toast.info('New accounts need a password with at least 6 characters.');
    if (form.role === 'EMPLOYEE' && !form.employeeId) return toast.info('Select the employee record for this login.');
    if (form.role === 'HR' && !form.companyId) return toast.info('Select the verified company for this HR account.');
    const payload = { ...form, username: form.username.trim(), employeeId: form.role === 'EMPLOYEE' ? Number(form.employeeId) : null, companyId: form.role === 'HR' ? Number(form.companyId) : null };
    setSaving(true);
    const request = editing ? updateUser(editing.id, payload) : createUser(payload);
    request.then(() => {
      toast.success(editing ? 'User account updated.' : 'User account created.');
      setModalOpen(false);
      load();
    }).catch((error) => toast.error(error.friendlyMessage || 'Could not save the user account.'))
      .finally(() => setSaving(false));
  };

  const remove = (user) => {
    if (!window.confirm(`Delete the login account for ${user.username}? The employee record will be kept.`)) return;
    deleteUser(user.id)
      .then(() => { toast.success('User account deleted.'); load(); })
      .catch((error) => toast.error(error.friendlyMessage || 'Could not delete this account.'));
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div><p className="ems-page-eyebrow">Administration</p><h2>User Management</h2><p className="text-soft">Create secure logins and assign access to the right workspace.</p></div>
        <button className="ems-btn ems-btn-primary" onClick={openCreate}><FiPlus /> Add user</button>
      </div>

      <div className="ems-user-summary">
        <div className="ems-card ems-user-stat"><FiUsers /><div><strong>{users.length}</strong><span>Total accounts</span></div></div>
        <div className="ems-card ems-user-stat"><FiShield /><div><strong>{users.filter((user) => user.role !== 'EMPLOYEE').length}</strong><span>Administrative accounts</span></div></div>
      </div>

      <section className="ems-card ems-table-card">
        <div className="ems-toolbar"><input className="ems-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by username, role, or employee" aria-label="Search user accounts" /></div>
        {loading ? <div className="ems-loading-block"><div className="ems-spinner" /> Loading accounts...</div> : visibleUsers.length === 0 ? <EmptyState icon={FiUsers} title="No user accounts found" description="Create a login to give an employee or HR member access." /> : (
          <div className="ems-table-scroll"><table className="ems-table"><thead><tr><th>Username</th><th>Role</th><th>Company / employee</th><th className="ems-table-actions-col">Actions</th></tr></thead><tbody>
            {visibleUsers.map((user) => <tr key={user.id}><td><strong>{user.username}</strong>{user.username === auth?.username && <span className="ems-user-you">You</span>}</td><td><span className={`ems-user-role ems-user-role-${user.role.toLowerCase()}`}>{user.role}</span></td><td>{user.companyName || user.employeeName || <span className="text-faint">Platform account</span>}</td><td><div className="ems-row-actions"><button className="ems-btn ems-btn-ghost ems-btn-icon" onClick={() => openEdit(user)} aria-label={`Edit ${user.username}`}><FiEdit2 /></button><button className="ems-btn ems-btn-ghost ems-btn-icon ems-btn-danger-outline" disabled={user.username === auth?.username} onClick={() => remove(user)} aria-label={`Delete ${user.username}`}><FiTrash2 /></button></div></td></tr>)}
          </tbody></table></div>
        )}
      </section>

      {modalOpen && <div className="ems-modal-overlay" role="presentation"><form className="ems-modal ems-modal-form ems-user-modal" onSubmit={save} role="dialog" aria-modal="true" aria-label={editing ? 'Edit user account' : 'Create user account'}>
        <div className="ems-card-header"><div><p className="ems-page-eyebrow">{editing ? 'Update access' : 'New login'}</p><h3>{editing ? `Edit ${editing.username}` : 'Create user account'}</h3></div></div>
        <div className="ems-field"><label className="ems-label" htmlFor="user-username">Username</label><input id="user-username" className="ems-input" value={form.username} onChange={update('username')} autoFocus required /></div>
        <div className="ems-field"><label className="ems-label" htmlFor="user-role">Role</label><select id="user-role" className="ems-select" value={form.role} onChange={setRole}><option value="EMPLOYEE">Employee</option><option value="HR">HR</option><option value="ADMIN">Administrator</option></select></div>
        {form.role === 'HR' && <div className="ems-field"><label className="ems-label" htmlFor="user-company">Verified company</label><select id="user-company" className="ems-select" value={form.companyId} onChange={update('companyId')} required><option value="">Select a company</option>{companies.filter((company) => company.status === 'VERIFIED').map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select><p className="ems-user-help">HR users can manage only their assigned company.</p></div>}
        {form.role === 'EMPLOYEE' && <div className="ems-field"><label className="ems-label" htmlFor="user-employee">Employee record</label><select id="user-employee" className="ems-select" value={form.employeeId} onChange={update('employeeId')} required><option value="">Select an employee</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.firstName} {employee.lastName} · #{employee.id}</option>)}</select><p className="ems-user-help">One employee can have one login account.</p></div>}
        <div className="ems-field"><label className="ems-label" htmlFor="user-password">{editing ? 'New password (optional)' : 'Password'}</label><input id="user-password" className="ems-input" type="password" minLength="6" value={form.password} onChange={update('password')} required={!editing} placeholder={editing ? 'Leave blank to keep the current password' : 'At least 6 characters'} /></div>
        <div className="ems-modal-actions"><button className="ems-btn ems-btn-secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</button><button className="ems-btn ems-btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Create account'}</button></div>
      </form></div>}
    </div>
  );
};

export default UserManagementComponent;
