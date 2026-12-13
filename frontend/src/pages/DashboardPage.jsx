import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getMyBookings } from '../services/api.js';
import { downloadTicketPdf } from '../utils/downloadTicketPdf.js';
import { formatInr } from '../utils/formatCurrency.js';

export function DashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function download(booking, event) {
    setError('');
    try { await downloadTicketPdf({ booking, event, user }); }
    catch (reason) { setError(reason.message); }
  }

  useEffect(() => {
    getMyBookings()
      .then(setBookings)
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  const confirmed = bookings.filter((booking) => booking.status === 'CONFIRMED');
  const upcoming = confirmed.filter((booking) => booking.event && new Date(booking.event.startsAt) > new Date());
  const ticketCount = confirmed.reduce((total, booking) => total + booking.tickets, 0);

  return (
    <main className="page-main dashboard-overview">
      <section className="dashboard-welcome">
        <div>
          <div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> MEMBER DASHBOARD</div>
          <h1>Welcome back, <em>{user.name.split(' ')[0]}.</em></h1>
          <p>Your plans, tickets, and next good night—all in one place.</p>
        </div>
        <Link to="/events" className="button button-primary">Explore events <span>↗</span></Link>
      </section>

      {error && <div className="notice notice-error" role="alert">{error}</div>}

      <section className="dashboard-stats" aria-label="Booking summary">
        <article className="dashboard-stat"><span>UPCOMING PLANS</span><b>{loading ? '—' : upcoming.length}</b><small>confirmed events ahead</small></article>
        <article className="dashboard-stat"><span>CONFIRMED BOOKINGS</span><b>{loading ? '—' : confirmed.length}</b><small>ready when you are</small></article>
        <article className="dashboard-stat"><span>TICKETS RESERVED</span><b>{loading ? '—' : ticketCount}</b><small>across your bookings</small></article>
      </section>

      <section className="dashboard-recent-section">
        <div className="dashboard-section-heading">
          <div><span className="eyebrow eyebrow-dark">YOUR PLANS</span><h2>Recent bookings</h2></div>
          <Link to="/my-bookings" className="text-link">View all tickets ↗</Link>
        </div>
        {loading ? <div className="loading-state"><span className="loader" /> Loading your plans…</div> : bookings.length ? (
          <div className="dashboard-recent-list">
            {bookings.slice(0, 4).map((booking) => {
              const event = booking.event;
              return <article className={`dashboard-booking ${booking.status === 'CONFIRMED' ? 'is-confirmed' : 'is-cancelled'}`} key={booking._id}>
                <div className="dashboard-booking-icon" aria-hidden="true">✳</div>
                <div className="dashboard-booking-info">
                  <span className={`status-pill ${booking.status === 'CONFIRMED' ? 'status-confirmed' : 'status-cancelled'}`}>{booking.status}</span>
                  <h3>{event?.name || 'Event no longer available'}</h3>
                  <p>{event ? `${new Date(event.startsAt).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })} · ${event.venue}` : 'Event details unavailable'} · {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}</p>
                </div>
                <div className="dashboard-booking-actions">
                  <b>{formatInr(booking.totalPrice)}</b>
                  <button className="button button-outline button-small" disabled={!event} onClick={() => download(booking, event)}>Download PDF</button>
                </div>
              </article>;
            })}
          </div>
        ) : <div className="empty-state dashboard-empty"><span className="empty-icon">✳</span><h3>Your next story is waiting</h3><p>Book an event and your ticket proof will be ready here.</p><Link to="/events" className="button button-primary">Find an event ↗</Link></div>}
      </section>
    </main>
  );
}
