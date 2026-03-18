import './Support.css';

const Support = () => {
  return (
    <div className="support-page-wrapper">
      <div className="support-shell">
        <h1>Help and Support</h1>
        <p className="support-subtitle">Need help with reservations or account access? Start here.</p>

        <section className="support-grid">
          <article className="support-card">
            <h3>Quick FAQ</h3>
            <p><strong>How long is a slot held?</strong> A slot stays active for your reservation time window.</p>
            <p><strong>Can I cancel anytime?</strong> Yes, active reservations can be cancelled from My Bookings.</p>
            <p><strong>Where do I track alerts?</strong> Open the Notifications page from the top navigation.</p>
          </article>

          <article className="support-card">
            <h3>Contact Team</h3>
            <p>Email: support@parknow.local</p>
            <p>Hours: 9:00 AM - 8:00 PM</p>
            <p>Response SLA: within 24 hours</p>
          </article>
        </section>
      </div>
    </div>
  );
};

export default Support;
