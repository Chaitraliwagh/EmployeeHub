import { FiUserPlus, FiEdit2, FiTrash2, FiCheckCircle } from 'react-icons/fi';
import { DEMO_RECENT_ACTIVITY } from '../../data/dashboardDemoData';

const ICONS = { added: FiUserPlus, updated: FiEdit2, deleted: FiTrash2, leave: FiCheckCircle };

const RecentActivity = () => (
  <div className="ems-card ems-activity-card">
    <div className="ems-card-header">
      <h3>Recent Activity</h3>
      <span className="ems-demo-tag" title="Illustrative — wire this up to a real activity log endpoint">
        Demo data
      </span>
    </div>
    <ul className="ems-activity-list">
      {DEMO_RECENT_ACTIVITY.map((item) => {
        const Icon = ICONS[item.type] || FiCheckCircle;
        return (
          <li key={item.id}>
            <span className={`ems-activity-icon ems-activity-icon-${item.type}`}>
              <Icon size={14} />
            </span>
            <div className="ems-activity-info">
              <span>{item.text}</span>
              <span className="text-faint">{item.when}</span>
            </div>
          </li>
        );
      })}
    </ul>
  </div>
);

export default RecentActivity;
