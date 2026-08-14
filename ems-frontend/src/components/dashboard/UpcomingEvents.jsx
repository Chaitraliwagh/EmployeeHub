import { FiGift, FiAward, FiUserPlus } from 'react-icons/fi';
import { DEMO_UPCOMING_EVENTS } from '../../data/dashboardDemoData';

const ICONS = { birthday: FiGift, anniversary: FiAward, joining: FiUserPlus };

const UpcomingEvents = () => (
  <div className="ems-card ems-events-card">
    <div className="ems-card-header">
      <h3>Upcoming Events</h3>
      <span className="ems-demo-tag" title="Illustrative — add a dateOfBirth field on the backend for real data">
        Demo data
      </span>
    </div>
    <ul className="ems-events-list">
      {DEMO_UPCOMING_EVENTS.map((evt) => {
        const Icon = ICONS[evt.type] || FiGift;
        return (
          <li key={evt.id}>
            <span className={`ems-event-icon ems-event-icon-${evt.type}`}>
              <Icon size={15} />
            </span>
            <div className="ems-event-info">
              <strong>{evt.name}</strong>
              <span className="text-faint">{evt.detail}</span>
            </div>
            <span className="ems-event-date">{evt.date}</span>
          </li>
        );
      })}
    </ul>
  </div>
);

export default UpcomingEvents;
