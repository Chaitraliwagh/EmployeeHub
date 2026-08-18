import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiUser, FiGrid, FiBriefcase, FiClock, FiCalendar, FiTrendingUp, FiBarChart2, FiSettings } from 'react-icons/fi';
import { listEmployees } from '../../services/EmployeeService';
import { getInitials, getAvatarColor } from '../../utils/avatarColor';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import './GlobalSearch.css';
import { useAuth } from '../../context/AuthContext';
const SECTIONS = [
  { label: 'Dashboard', path: '/', icon: FiGrid },
  { label: 'Employees', path: '/employees', icon: FiUser },
  { label: 'Departments', path: '/departments', icon: FiBriefcase },
  { label: 'Attendance', path: '/attendance', icon: FiClock },
  { label: 'Leave Management', path: '/leave', icon: FiCalendar },
  { label: 'Performance', path: '/performance', icon: FiTrendingUp },
  { label: 'Reports', path: '/reports', icon: FiBarChart2 },
  { label: 'Settings', path: '/settings', icon: FiSettings },
];

const GlobalSearch = () => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const containerRef = useRef(null);

  const canSearchEmployees = role === 'ADMIN' || role === 'HR';

  useEffect(() => {
    if (!canSearchEmployees) return; // Employees don't have list access — avoid the 403 entirely
    // Loaded once, in the background — search works instantly without
    // a spinner once this resolves.
    listEmployees().then((res) => setEmployees(res.data ?? [])).catch(() => {});
  }, [canSearchEmployees]);
  
  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  useEscapeKey(() => setOpen(false), open);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { employees: [], sections: [] };

    const matchedEmployees = employees
      .filter((e) =>
        `${e.firstName ?? ''} ${e.lastName ?? ''}`.toLowerCase().includes(q) ||
        (e.email ?? '').toLowerCase().includes(q) ||
        (e.department ?? '').toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedSections = SECTIONS.filter((s) => s.label.toLowerCase().includes(q));

    return { employees: matchedEmployees, sections: matchedSections };
  }, [query, employees]);

  const hasResults = results.employees.length > 0 || results.sections.length > 0;

  const goTo = (path) => {
    navigate(path);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="ems-global-search" ref={containerRef}>
      <FiSearch className="ems-global-search-icon" aria-hidden="true" />
      <input
        className="ems-global-search-input"
        placeholder="Search employees or sections…"
        aria-label="Global search"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => query && setOpen(true)}
      />

      {open && query.trim() && (
        <div className="ems-global-search-panel ems-animate-in">
          {!hasResults && <div className="ems-global-search-empty text-faint">No matches for "{query}"</div>}

          {results.sections.length > 0 && (
            <div className="ems-global-search-group">
              <span className="ems-global-search-group-label">Sections</span>
              {results.sections.map((s) => (
                <button key={s.path} className="ems-global-search-result" onClick={() => goTo(s.path)}>
                  <s.icon size={15} />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          )}

          {results.employees.length > 0 && (
            <div className="ems-global-search-group">
              <span className="ems-global-search-group-label">Employees</span>
              {results.employees.map((e) => {
                const color = getAvatarColor(`${e.firstName ?? ''}${e.lastName ?? ''}`);
                return (
                  <button key={e.id} className="ems-global-search-result" onClick={() => goTo(`/employees/${e.id}`)}>
                    <span
                      className="ems-global-search-avatar"
                      style={{ background: color.bg, color: color.fg }}
                    >
                      {getInitials(e.firstName, e.lastName)}
                    </span>
                    <span className="ems-global-search-result-text">
                      <strong>{e.firstName} {e.lastName}</strong>
                      <span className="text-faint">{e.department || 'No department'}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
