import './Features.css';

const features = [
  {
    title: 'Instant Slot Sync',
    description: 'WebSocket updates keep parking maps accurate across all active users.',
  },
  {
    title: 'Reservation Lifecycle',
    description: 'Book, monitor, and cancel tickets with reliable state transitions.',
  },
  {
    title: 'Admin Insights',
    description: 'Visual analytics show occupancy, cancellation ratios, and lot utilization.',
  },
  {
    title: 'Vehicle Profiles',
    description: 'Drivers can save frequent vehicles for faster booking workflows.',
  },
  {
    title: 'Notification Feed',
    description: 'In-app alerts keep users informed of reservation events in real time.',
  },
  {
    title: 'Audit and Governance',
    description: 'Critical admin actions are tracked through dedicated audit logs.',
  },
];

const Features = () => {
  return (
    <div className="features-page-wrapper">
      <section className="features-shell">
        <h1>Platform Features</h1>
        <p className="features-intro">
          Built for reliability, observability, and a smooth day-to-day parking experience.
        </p>

        <div className="features-grid">
          {features.map((feature) => (
            <article key={feature.title} className="feature-card">
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Features;
