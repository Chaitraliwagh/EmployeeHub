import { getStatusMeta } from '../../constants/employeeOptions';

const StatusBadge = ({ status }) => {
  const meta = getStatusMeta(status);
  return (
    <span className={`ems-badge ems-badge-${meta.tone}`}>
      <span className="ems-badge-dot" />
      {meta.label}
    </span>
  );
};

export default StatusBadge;
