import { useAuth } from '../context/AuthContext';
import AdminDashboardComponent from './AdminDashboardComponent';
import DashboardComponent from './DashboardComponent';

const HomeComponent = () => {
  const { role } = useAuth();
  return role === 'ADMIN' ? <AdminDashboardComponent /> : <DashboardComponent />;
};

export default HomeComponent;