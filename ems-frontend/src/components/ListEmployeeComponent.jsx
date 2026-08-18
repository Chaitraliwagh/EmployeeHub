import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FiSearch,
  FiPlus,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiChevronUp,
  FiChevronDown,
  FiMail,
  FiPhone,
  FiDownload,
  FiRefreshCw,
  FiX,
} from 'react-icons/fi';
import { listEmployees, deleteEmployee, createInvite } from '../services/EmployeeService';
import Avatar from './common/Avatar';
import StatusBadge from './common/StatusBadge';
import ConfirmModal from './common/ConfirmModal';
import EmptyState from './common/EmptyState';
import TableSkeleton from './common/TableSkeleton';
import Pagination from './common/Pagination';
import InviteModal from './common/InviteModal';
import { debounce, formatDate } from '../utils/format';
import { exportToCsv } from '../utils/csvExport';
import { getSettings } from '../services/SettingsService';
import { DEPARTMENTS, STATUS_OPTIONS } from '../constants/employeeOptions';
import './ListEmployeeComponent.css';

// Kept outside the component so it isn't recreated on every render.
const SortIcon = ({ field, sortField, sortDir }) => {
  if (sortField !== field) return null;
  return sortDir === 'asc' ? <FiChevronUp /> : <FiChevronDown />;
};

const CSV_COLUMNS = [
  { label: 'ID', value: (e) => e.id },
  { label: 'First Name', value: (e) => e.firstName },
  { label: 'Last Name', value: (e) => e.lastName },
  { label: 'Email', value: (e) => e.email },
  { label: 'Phone', value: (e) => e.phoneNumber },
  { label: 'Department', value: (e) => e.department },
  { label: 'Designation', value: (e) => e.designation },
  { label: 'Status', value: (e) => e.status || 'ACTIVE' },
  { label: 'Joining Date', value: (e) => e.joiningDate },
  { label: 'Salary', value: (e) => e.salary },
];

const ListEmployeeComponent = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState(() => searchParams.get('department') || '');
  const [status, setStatus] = useState('');
  const [sortField, setSortField] = useState('firstName');
  const [sortDir, setSortDir] = useState('asc');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(() => getSettings().defaultPageSize);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [selected, setSelected] = useState(() => new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const [activeInvite, setActiveInvite] = useState(null);

  const debouncedSetSearch = useMemo(() => debounce(setSearch, 300), []);

  const fetchEmployees = () => {
    setLoading(true);
    setLoadFailed(false);
    listEmployees()
      .then((res) => setEmployees(res.data ?? []))
      .catch((error) => {
        console.error('Error fetching employees', error);
        setLoadFailed(true);
        toast.error('Could not load employees. Check that the backend is running.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Intentional mount-time data fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEmployees();
  }, []);

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
    debouncedSetSearch(e.target.value);
    setPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesSearch =
        !q ||
        `${emp.firstName ?? ''} ${emp.lastName ?? ''}`.toLowerCase().includes(q) ||
        (emp.email ?? '').toLowerCase().includes(q) ||
        (emp.department ?? '').toLowerCase().includes(q) ||
        String(emp.id ?? '').includes(q);
      const matchesDept = !department || emp.department === department;
      const matchesStatus = !status || emp.status === status;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, department, status]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      let av = a[sortField] ?? '';
      let bv = b[sortField] ?? '';
      if (sortField === 'joiningDate') {
        av = av ? new Date(av).getTime() : 0;
        bv = bv ? new Date(bv).getTime() : 0;
      } else {
        av = String(av).toLowerCase();
        bv = String(bv).toLowerCase();
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const pageIds = useMemo(() => paginated.map((e) => e.id), [paginated]);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const toggleSelected = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllOnPage = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allOnPageSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const clearSelection = () => setSelected(new Set());

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    deleteEmployee(deleteTarget.id)
      .then(() => {
        toast.success(`${deleteTarget.firstName} ${deleteTarget.lastName} was removed.`);
        setEmployees((prev) => prev.filter((e) => e.id !== deleteTarget.id));
        setSelected((prev) => {
          const next = new Set(prev);
          next.delete(deleteTarget.id);
          return next;
        });
        setDeleteTarget(null);
      })
      .catch((error) => {
        console.error('Error deleting employee', error);
        toast.error('Could not delete employee. The Delete endpoint may not exist yet on the backend.');
      })
      .finally(() => setDeleting(false));
  };

  const handleBulkDelete = async () => {
    setBulkDeleting(true);
    const ids = Array.from(selected);
    const results = await Promise.allSettled(ids.map((id) => deleteEmployee(id)));
    const succeeded = ids.filter((_, i) => results[i].status === 'fulfilled');
    const failed = ids.length - succeeded.length;

    if (succeeded.length > 0) {
      setEmployees((prev) => prev.filter((e) => !succeeded.includes(e.id)));
      toast.success(`${succeeded.length} employee${succeeded.length === 1 ? '' : 's'} removed.`);
    }
    if (failed > 0) {
      toast.error(`${failed} employee${failed === 1 ? '' : 's'} could not be removed.`);
    }

    setSelected(new Set());
    setBulkDeleting(false);
    setBulkDeleteOpen(false);
  };

  const handleExport = () => {
    if (sorted.length === 0) {
      toast.info('Nothing to export yet.');
      return;
    }
    exportToCsv(`employees-${new Date().toISOString().slice(0, 10)}.csv`, sorted, CSV_COLUMNS);
    toast.success(`Exported ${sorted.length} employee${sorted.length === 1 ? '' : 's'} to CSV.`);
  };

  const handleInvite = (emp) => {
    createInvite(emp.id)
      .then((res) => setActiveInvite(res.data))
      .catch((error) => toast.error(error.friendlyMessage || 'Could not create an invite.'));
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Directory</p>
          <h2>Employees</h2>
          <p className="text-soft">{employees.length} total employees across your organization.</p>
        </div>
        <div className="ems-quick-actions">
          <button className="ems-btn ems-btn-outline" onClick={fetchEmployees} disabled={loading} title="Refresh data">
            <FiRefreshCw className={loading ? 'ems-spin-icon' : ''} /> Refresh
          </button>
          <button className="ems-btn ems-btn-outline" onClick={handleExport} title="Export current view to CSV">
            <FiDownload /> Export
          </button>
          <button className="ems-btn ems-btn-primary" onClick={() => navigate('/add-employee')}>
            <FiPlus /> Add Employee
          </button>
        </div>
      </div>

      <div className="ems-card ems-toolbar">
        <div className="ems-search-box">
          <FiSearch aria-hidden="true" />
          <input
            className="ems-input"
            style={{ border: 'none', boxShadow: 'none', padding: '10px 6px' }}
            placeholder="Search by name, email, ID or department…"
            aria-label="Search employees"
            value={searchInput}
            onChange={handleSearchChange}
          />
        </div>

        <select
          className="ems-select ems-toolbar-select"
          aria-label="Filter by department"
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setPage(1);
            if (searchParams.get('department')) setSearchParams({}, { replace: true });
          }}
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          className="ems-select ems-toolbar-select"
          aria-label="Filter by status"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {selected.size > 0 && (
        <div className="ems-card ems-bulk-bar">
          <span><strong>{selected.size}</strong> selected</span>
          <div className="ems-bulk-bar-actions">
            <button className="ems-btn ems-btn-ghost ems-btn-sm" onClick={clearSelection}>
              <FiX /> Clear
            </button>
            <button className="ems-btn ems-btn-danger ems-btn-sm" onClick={() => setBulkDeleteOpen(true)}>
              <FiTrash2 /> Delete selected
            </button>
          </div>
        </div>
      )}

      <div className="ems-card ems-table-card">
        <div className="ems-table-scroll">
          <table className="ems-table">
            <thead>
              <tr>
                <th className="ems-table-checkbox-col">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAllOnPage}
                    aria-label="Select all employees on this page"
                  />
                </th>
                <th onClick={() => handleSort('firstName')} className="sortable">
                  Employee <SortIcon field="firstName" sortField={sortField} sortDir={sortDir} />
                </th>
                <th className="text-mono">ID</th>
                <th onClick={() => handleSort('email')} className="sortable">
                  Contact <SortIcon field="email" sortField={sortField} sortDir={sortDir} />
                </th>
                <th onClick={() => handleSort('department')} className="sortable">
                  Department <SortIcon field="department" sortField={sortField} sortDir={sortDir} />
                </th>
                <th>Designation</th>
                <th onClick={() => handleSort('joiningDate')} className="sortable">
                  Joined <SortIcon field="joiningDate" sortField={sortField} sortDir={sortDir} />
                </th>
                <th>Status</th>
                <th className="ems-table-actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <TableSkeleton rows={pageSize > 8 ? 8 : pageSize} columns={9} />}

              {!loading && paginated.map((emp) => (
                <tr key={emp.id} className={selected.has(emp.id) ? 'is-selected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.has(emp.id)}
                      onChange={() => toggleSelected(emp.id)}
                      aria-label={`Select ${emp.firstName} ${emp.lastName}`}
                    />
                  </td>
                  <td>
                    <div className="ems-employee-cell" onClick={() => navigate(`/employees/${emp.id}`)} style={{ cursor: 'pointer' }}>
                      <Avatar firstName={emp.firstName} lastName={emp.lastName} />
                      <div>
                        <div className="ems-employee-name">{emp.firstName} {emp.lastName}</div>
                        <div className="text-faint" style={{ fontSize: '0.78rem' }}>{emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-mono" style={{ fontSize: '0.82rem' }}>{emp.employeeCode || `#${emp.id}`}</td>
                  <td>
                    <div className="ems-contact-cell">
                      <span><FiMail size={13} /> {emp.email}</span>
                      {emp.phoneNumber && <span><FiPhone size={13} /> {emp.phoneNumber}</span>}
                    </div>
                  </td>
                  <td>{emp.department || '—'}</td>
                  <td>{emp.designation || '—'}</td>
                  <td className="text-mono" style={{ fontSize: '0.82rem' }}>{formatDate(emp.joiningDate)}</td>
                  <td><StatusBadge status={emp.status} /></td>
                  <td>
                    <div className="ems-row-actions">
                      <button
                        className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm"
                        onClick={() => navigate(`/employees/${emp.id}`)}
                        aria-label="View"
                        title="View profile"
                      >
                        <FiEye size={14} />
                      </button>
                      <button
                        className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm"
                        onClick={() => navigate(`/edit-employee/${emp.id}`)}
                        aria-label="Edit"
                        title="Edit employee"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm"
                        onClick={() => handleInvite(emp)}
                        aria-label="Invite"
                        title="Send activation invite"
                      >
                        <FiMail size={14} />
                      </button>
                      <button
                        className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm ems-btn-danger-outline"
                        onClick={() => setDeleteTarget(emp)}
                        aria-label="Delete"
                        title="Delete employee"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && sorted.length === 0 && (
            <EmptyState
              variant={search || department || status ? 'search' : 'no-data'}
              actionLabel={search || department || status ? undefined : 'Add Employee'}
              onAction={search || department || status ? undefined : () => navigate('/add-employee')}
            />
          )}

          {!loading && loadFailed && employees.length === 0 && (
            <div style={{ padding: 24, textAlign: 'center' }}>
              <button className="ems-btn ems-btn-outline" onClick={fetchEmployees}>
                Retry
              </button>
            </div>
          )}
        </div>

        {!loading && sorted.length > 0 && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={sorted.length}
            onPageChange={setPage}
            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          />
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this employee?"
        message={deleteTarget ? `This will permanently remove ${deleteTarget.firstName} ${deleteTarget.lastName} from the directory.` : ''}
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={bulkDeleteOpen}
        title={`Delete ${selected.size} employee${selected.size === 1 ? '' : 's'}?`}
        message="This will permanently remove all selected employees from the directory. This cannot be undone."
        confirmLabel="Delete selected"
        tone="danger"
        loading={bulkDeleting}
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />

      <InviteModal invite={activeInvite} onClose={() => setActiveInvite(null)} />
    </div>
  );
};

export default ListEmployeeComponent;