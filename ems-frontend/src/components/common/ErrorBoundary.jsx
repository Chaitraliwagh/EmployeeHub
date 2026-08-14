import { Component } from 'react';
import { FiAlertTriangle } from 'react-icons/fi';
import './ErrorBoundary.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // In a real deployment you'd send this to a logging service
    // (Sentry, LogRocket, etc). For now, just console so it's visible in devtools.
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="ems-error-boundary">
          <FiAlertTriangle size={48} className="ems-error-boundary-icon" />
          <h2>Something went wrong</h2>
          <p className="text-faint">
            An unexpected error occurred. Try reloading the page — if this
            keeps happening, it's worth reporting.
          </p>
          <button className="ems-btn ems-btn-primary" onClick={this.handleReload}>
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;