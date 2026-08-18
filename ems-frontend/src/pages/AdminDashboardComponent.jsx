import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiUsers, FiClock, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import { listCompanies } from '../services/CompanyService';
import { listUsers } from '../services/UserService';

const AdminDashboardComponent = () => {
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listCompanies(), listUsers()])
      .then(([companyRes, userRes]) => {
        setCompanies(companyRes.data ?? []);
        setUsers(userRes.data ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => ({
    pending: companies.filter((c) => c.status === 'PENDING').length,
    verified: companies.filter((c) => c.status === 'VERIFIED').length,
    hrAccounts: users.filter((u) => u.role === 'HR').length,
    employeeAccounts: users.filter((u) => u.role === 'EMPLOYEE').length,
  }), [companies, users]);

  const pendingCompanies = companies.filter((c) => c.status === 'PENDING').slice(0, 5);

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Platform</p>
          <h2>Administration Overview</h2>
          <p className="text-soft">System-wide status across all companies on the platform.</p>
        </div>
      </div>

      <div className="ems-stat-grid">
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-warning"><FiClock size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.pending}</div><div className="ems-stat-label">Pending verification</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-success"><FiCheckCircle size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.verified}</div><div className="ems-stat-label">Verified companies</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-brand"><FiBriefcase size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.hrAccounts}</div><div className="ems-stat-label">HR accounts</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-info"><FiUsers size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.employeeAccounts}</div><div className="ems-stat-label">Employee accounts</div></div>
        </div>
      </div>

      <section className="ems-card ems-table-card">
        <div className="ems-card-header" style={{ padding: '18px 20px 8px' }}>
          <h3>Companies awaiting verification</h3>
        </div>
        {pendingCompanies.length === 0 ? (
          <p className="text-soft" style={{ padding: '0 20px 20px' }}>Nothing waiting for review right now.</p>
        ) : (
          <div className="ems-table-scroll">
            <table className="ems-table">
              <thead><tr><th>Company</th><th>Business email</th><th>Requested</th></tr></thead>
              <tbody>
                {pendingCompanies.map((c) => (
                  <tr key={c.id}><td><strong>{c.name}</strong></td><td>{c.businessEmail}</td><td className="text-mono">{c.code}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ padding: '12px 20px 20px' }}>
          <Link to="/companies" className="ems-btn ems-btn-outline">Review all companies <FiArrowRight size={14} /></Link>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardComponent;