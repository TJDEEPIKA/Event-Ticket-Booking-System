import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { bookEvent, getEvent } from '../services/api.js';
import { getEventArtwork } from '../utils/eventArtwork.js';
import { formatInr } from '../utils/formatCurrency.js';
import { downloadTicketPdf } from '../utils/downloadTicketPdf.js';

export function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bookingReceipt, setBookingReceipt] = useState(null);

  useEffect(() => {
    getEvent(id).then(setEvent).catch((reason) => setError(reason.message)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main className="page-main"><div className="loading-state"><span className="loader" /> Loading event…</div></main>;
  if (!event) return <main className="page-main"><div className="empty-state"><h2>Event not found</h2><Link to="/events" className="text-link">Back to events ↗</Link></div></main>;

  const startsAt = new Date(event.startsAt);
  const started = startsAt <= new Date();
  const soldOut = event.availableSeats < 1;
  const unavailable = started || soldOut;
  const total = formatInr(Number(event.ticketPrice) * Number(tickets));
  const artwork = getEventArtwork(event);

  async function confirmBooking() {
    if (!user) return navigate('/login', { state: { from: `/events/${id}` } });
    setBusy(true); setError(''); setSuccess('');
    const ticketCount = Number(tickets);
    try {
      const result = await bookEvent(id, ticketCount);
      setBookingReceipt(result.booking);
      const notificationMessage = result.notification?.sent
        ? ` A confirmation email was sent to ${user.email}.`
        : result.notification?.reason === 'not_configured'
          ? ' Email notification is not configured yet; your booking is available under My tickets.'
          : ' We could not send the confirmation email; your booking is available under My tickets.';
      setSuccess(`Booking confirmed! ${ticketCount} ${ticketCount === 1 ? 'ticket' : 'tickets'} for ${event.name}.${notificationMessage}`);
      setEvent((current) => ({ ...current, availableSeats: current.availableSeats - ticketCount }));
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }

  async function downloadProof() {
    setError('');
    try { await downloadTicketPdf({ booking: bookingReceipt, event, user }); }
    catch (reason) { setError(reason.message); }
  }

  return (
    <main className="page-main detail-main">
      <div className={`detail-poster event-poster ${event.category === 'Music' ? 'poster-music' : event.category === 'Art' ? 'poster-art' : event.category === 'Food' ? 'poster-food' : 'poster-default'}${artwork ? ' event-poster-with-image' : ''}`} role="img" aria-label={`${event.category} event artwork`}>{artwork && <img className="event-poster-image" src={artwork} alt="" />}<span className="poster-orbit" /><span className="poster-label">{event.category}</span><span className="detail-poster-title">{event.name}</span><span className="poster-date"><b>{startsAt.toLocaleDateString('en', { day: '2-digit' })}</b>{startsAt.toLocaleDateString('en', { month: 'short' })}</span></div>
      <div className="detail-layout"><section className="detail-copy"><Link to="/events" className="back-link">← All events</Link><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> {event.category.toUpperCase()}</div><h1>{event.name}</h1><p className="detail-description">{event.description}</p><div className="detail-facts"><div><span>WHEN</span><b>{startsAt.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</b><small>{startsAt.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}</small></div><div><span>WHERE</span><b>{event.venue}</b><small>Your city</small></div><div><span>AVAILABILITY</span><b>{soldOut ? 'Sold out' : `${event.availableSeats} spots left`}</b><small>Good things go fast</small></div></div></section>
        <aside className="booking-panel"><span className="booking-kicker">MAKE IT A PLAN</span><h2>{formatInr(event.ticketPrice)}<small> / ticket</small></h2><label htmlFor="ticket-count">Number of tickets</label><div className="quantity-control"><button aria-label="Decrease tickets" onClick={() => setTickets(Math.max(1, Number(tickets) - 1))} disabled={Number(tickets) <= 1}>−</button><input id="ticket-count" type="number" min="1" max={event.availableSeats} value={tickets} onChange={(e) => setTickets(e.target.value)} disabled={unavailable} /><button aria-label="Increase tickets" onClick={() => setTickets(Math.min(event.availableSeats, Number(tickets) + 1))} disabled={Number(tickets) >= event.availableSeats || unavailable}>+</button></div><div className="total-line"><span>Total</span><b>{total}</b></div><button className="button button-primary button-large booking-submit" onClick={confirmBooking} disabled={unavailable || busy || Number(tickets) < 1 || Number(tickets) > event.availableSeats}>{busy ? 'Confirming…' : soldOut ? 'Sold out' : started ? 'Event has started' : user ? 'Confirm booking' : 'Log in to book'} <span>↗</span></button>{!user && !unavailable && <small className="login-hint">You’ll need an account to reserve tickets.</small>}{error && <div className="notice notice-error" role="alert">{error}</div>}{success && <div className="notice notice-success" role="status" aria-live="polite">{success} <Link to="/my-bookings">View bookings</Link></div>}{bookingReceipt && <button className="button button-outline button-small download-proof" onClick={downloadProof}>Download booking proof PDF</button>}</aside>
      </div>
    </main>
  );
}
