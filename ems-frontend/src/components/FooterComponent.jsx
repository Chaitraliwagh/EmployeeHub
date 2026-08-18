import './FooterComponent.css';

const FooterComponent = () => {
  return (
    <footer className="ems-footer">
      <span>© {new Date().getFullYear()} EmployeeHub. All rights reserved.</span>
      <span className="text-faint">Built on Spring Boot &amp; React</span>
    </footer>
  );
};

export default FooterComponent;
