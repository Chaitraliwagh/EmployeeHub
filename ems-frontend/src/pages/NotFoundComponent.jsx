import { useNavigate } from 'react-router-dom';
import { FiHome, FiAlertOctagon } from 'react-icons/fi';
import './NotFoundComponent.css';

const NotFoundComponent = () => {
  const navigate = useNavigate();
  return (
    <div className="ems-notfound">
      <div className="ems-notfound-icon">
        <FiAlertOctagon size={30} />
      </div>
      <h1>404</h1>
      <h2>Page not found</h2>
      <p className="text-soft">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <button className="ems-btn ems-btn-primary" onClick={() => navigate('/')}>
        <FiHome /> Back to Dashboard
      </button>
    </div>
  );
};

export default NotFoundComponent;
