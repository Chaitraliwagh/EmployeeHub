import { motion } from 'framer-motion';

/**
 * Placeholder for sections that are on the roadmap but not built yet.
 * Keeps routing/nav complete and honest instead of a broken link or a
 * page that pretends to be wired up to data that doesn't exist.
 */
const ComingSoon = ({ icon: Icon, title, description, features = [] }) => {
  return (
    <div className="ems-page">
      <motion.div
        className="ems-card ems-coming-soon"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div className="ems-coming-soon-icon">
          <Icon size={34} />
        </div>
        <h2>{title}</h2>
        <p className="text-soft">{description}</p>
        {features.length > 0 && (
          <div className="ems-coming-soon-list">
            {features.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ComingSoon;
