import { FiUsers, FiSearch } from 'react-icons/fi';

const EmptyState = ({
  variant = 'no-data',
  title,
  message,
  actionLabel,
  onAction,
}) => {
  const Icon = variant === 'search' ? FiSearch : FiUsers;
  const defaultTitle = variant === 'search' ? 'No matches found' : 'No employees yet';
  const defaultMessage =
    variant === 'search'
      ? 'Try a different name, email or department, or clear your filters.'
      : 'Add your first employee to see them listed here.';

  return (
    <div className="ems-empty-state ems-animate-in">
      <div className="ems-empty-state-icon">
        <Icon size={32} />
      </div>
      <h3>{title || defaultTitle}</h3>
      <p className="text-soft">{message || defaultMessage}</p>
      {actionLabel && onAction && (
        <button className="ems-btn ems-btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
