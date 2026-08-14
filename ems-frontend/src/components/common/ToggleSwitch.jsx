import './ToggleSwitch.css';

const ToggleSwitch = ({ checked, onChange, label, id }) => (
  <label className="ems-toggle" htmlFor={id}>
    <input
      id={id}
      type="checkbox"
      role="switch"
      aria-checked={checked}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span className="ems-toggle-track" aria-hidden="true">
      <span className="ems-toggle-thumb" />
    </span>
    {label && <span className="ems-toggle-label">{label}</span>}
  </label>
);

export default ToggleSwitch;
