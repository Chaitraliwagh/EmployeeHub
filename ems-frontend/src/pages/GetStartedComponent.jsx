import { Link } from 'react-router-dom';
import { FiUser, FiBriefcase, FiGrid, FiArrowRight } from 'react-icons/fi';
import './GetStartedComponent.css';

const GetStartedComponent = () => (
  <div className="ems-getstarted-page">
    <div className="ems-getstarted-header">
      <div className="ems-auth-logo"><FiGrid size={20} /></div>
      <h1>Nimbus HR</h1>
      <p className="text-soft">Choose how you'd like to continue</p>
    </div>

    <div className="ems-getstarted-cards">
      <Link to="/login?as=employee" className="ems-getstarted-card">
        <div className="ems-getstarted-icon"><FiUser size={22} /></div>
        <h3>I'm an Employee</h3>
        <p className="text-soft">Sign in to view your attendance, leave, and profile.</p>
        <span className="ems-getstarted-link">Continue <FiArrowRight size={14} /></span>
      </Link>

      <Link to="/login?as=hr" className="ems-getstarted-card">
        <div className="ems-getstarted-icon"><FiBriefcase size={22} /></div>
        <h3>I'm HR / a Company</h3>
        <p className="text-soft">Sign in or register your company to manage your team.</p>
        <span className="ems-getstarted-link">Continue <FiArrowRight size={14} /></span>
      </Link>
    </div>
  </div>
);

export default GetStartedComponent;