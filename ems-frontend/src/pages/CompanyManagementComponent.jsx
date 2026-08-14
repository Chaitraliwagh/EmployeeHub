import { useEffect, useMemo, useState } from 'react';
import { FiBriefcase, FiCheck, FiExternalLink, FiPause, FiSearch } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { listCompanies, updateCompanyStatus } from '../services/CompanyService';
import EmptyState from '../components/common/EmptyState';
import '../components/ListEmployeeComponent.css';
import './CompanyManagementComponent.css';

const STATUS_TONE = { PENDING: 'warning', VERIFIED: 'success', SUSPENDED: 'danger' };

const CompanyManagementComponent = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    listCompanies()
      .then((res) => setCompanies(res.data ?? []))
      .catch((error) => toast.error(error.friendlyMessage || 'Could not load companies.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const visibleCompanies = useMemo(() => {
    const term = query.trim().toLowerCase();
    return companies
      .filter((c) => statusFilter === 'ALL' || c.status === statusFilter)
      .filter((c) => !term || [c.name, c.code, c.businessEmail].filter(Boolean).some((v) => v.toLowerCase().includes(term)));
  }, [companies, query, statusFilter]);

  const counts = useMemo(() => ({
    PENDING: companies.filter((c) => c.status === 'PENDING').length,
    VERIFIED: companies.filter((c) => c.status === 'VERIFIED').length,
    SUSPENDED: companies.filter((c) => c.status === 'SUSPENDED').length,
  }), [companies]);

  const setStatus = (company, status) => {
    if (busyId) return; // prevent double-submission
    setBusyId(company.id);
    updateCompanyStatus(company.id, status)
      .then(() => {
        toast.success(`${company.name} is now ${status.toLowerCase()}.`);
        load();
      })
      .catch((error) => toast.error(error.friendlyMessage || 'Could not update this company.'))
      .finally(() => setBusyId(null));
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Administration</p>
          <h2>Company Verification</h2>
          <p className="text-soft">Review companies that requested onboarding before their HR team gets access.</p>
        </div>
      </div>

      <div className="ems-user-summary">
        <div className="ems-card ems-user-stat"><FiBriefcase /><div><strong>{counts.PENDING}</strong><span>Pending review</span></div></div>
        <div className="ems-card ems-user-stat"><FiCheck /><div><strong>{counts.VERIFIED}</strong><span>Verified companies</span></div></div>
        <div className="ems-card ems-user-stat"><FiPause /><div><strong>{counts.SUSPENDED}</strong><span>Suspended</span></div></div>
      </div>

      <section className="ems-card ems-table-card">
        <div className="ems-toolbar">
          <input className="ems-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, code, or email" aria-label="Search companies" />
          <select className="ems-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="VERIFIED">Verified</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>

        {loading ? (
          <div className="ems-loading-block"><div className="ems-spinner" /> Loading companies...</div>
        ) : visibleCompanies.length === 0 ? (
          <EmptyState icon={FiBriefcase} title="No companies found" description="Companies appear here once they request onboarding." />
        ) : (
          <div className="ems-table-scroll">
            <table className="ems-table">
              <thead><tr><th>Company</th><th>Code</th><th>Business email</th><th>Status</th><th className="ems-table-actions-col">Actions</th></tr></thead>
              <tbody>
                {visibleCompanies.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.name}</strong>
                      {c.website && (
                        <a href={c.website} target="_blank" rel="noreferrer" className="ems-company-website">
                          {c.website} <FiExternalLink size={11} />
                        </a>
                      )}
                    </td>
                    <td className="text-mono">{c.code}</td>
                    <td>{c.businessEmail}</td>
                    <td><span className={`ems-badge ems-badge-${STATUS_TONE[c.status]}`}>{c.status}</span></td>
                    <td>
                      <div className="ems-row-actions">
                        {c.status !== 'VERIFIED' && (
                          <button className="ems-btn ems-btn-outline ems-btn-sm" disabled={busyId === c.id} onClick={() => setStatus(c, 'VERIFIED')}>
                            <FiCheck size={13} /> Verify
                          </button>
                        )}
                        {c.status !== 'SUSPENDED' && (
                          <button className="ems-btn ems-btn-outline ems-btn-danger-outline ems-btn-sm" disabled={busyId === c.id} onClick={() => setStatus(c, 'SUSPENDED')}>
                            <FiPause size={13} /> Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default CompanyManagementComponent;