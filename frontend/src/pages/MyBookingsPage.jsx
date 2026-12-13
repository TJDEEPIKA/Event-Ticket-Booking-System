import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { downloadTicketPdf } from '../utils/downloadTicketPdf.js';
import { formatInr } from '../utils/formatCurrency.js';

export function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  async function download(booking, event) {
    setError('');
    try { await downloadTicketPdf({ booking, event, user }); }
    catch (reason) { setError(reason.message); }
  }
  async function load() {
    setLoading(true);
    try { setBookings(await getMyBookings()); }
    catch (reason) { setError(reason.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function cancel(id) {
    setBusyId(id); setError(''); setNotice('');
    try { await cancelBooking(id); setNotice('Your booking has been cancelled.'); await load(); }
    catch (reason) { setError(reason.message); }
    finally { setBusyId(''); }
  }

  return <main className="page-main tickets-page"><section className="page-intro tickets-page-intro"><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> YOUR PLANS</div><h1>My <em>tickets.</em></h1><p>Everything you’ve got coming up, all in one place.</p></section><section className="section-wrap booking-list-wrap tickets-list-wrap">{error && <div className="notice notice-error" role="alert">{error}</div>}{notice && <div className="notice notice-success" role="status">{notice}</div>}{loading ? <div className="loading-state"><span className="loader" /> Pulling up your tickets…</div> : bookings.length ? <div className="booking-list">{bookings.map((booking) => {
    const event = booking.event;
    const canCancel = booking.status === 'CONFIRMED' && event && new Date(event.startsAt) > new Date();
    return <article className={`booking-card ${booking.status === 'CONFIRMED' ? 'is-confirmed' : 'is-cancelled'}`} key={booking._id}><div className={`booking-date-tile ${booking.status === 'CANCELLED' ? 'muted-tile' : ''}`}><b>{event ? new Date(event.startsAt).toLocaleDateString('en', { day: '2-digit' }) : '—'}</b><span>{event ? new Date(event.startsAt).toLocaleDateString('en', { month: 'short' }) : '—'}</span></div><div className="booking-info"><div className="booking-status-line"><span className={`status-pill ${booking.status === 'CONFIRMED' ? 'status-confirmed' : 'status-cancelled'}`}>{booking.status}</span><span>Booked {new Date(booking.createdAt).toLocaleDateString()}</span></div><h2>{event?.name || 'Event no longer available'}</h2><p>{event?.venue || '—'} · {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}</p></div><div className="booking-total"><span>TOTAL PAID</span><b>{formatInr(booking.totalPrice)}</b><button className="button button-outline button-small" onClick={() => download(booking, event)} disabled={!event}>Download PDF</button>{canCancel && <button className="cancel-link" onClick={() => cancel(booking._id)} disabled={busyId === booking._id}>{busyId === booking._id ? 'Cancelling…' : 'Cancel booking'}</button>}</div></article>;
  })}</div> : <div className="empty-state"><span className="empty-icon">✳</span><h3>Your next story is waiting</h3><p>You haven’t booked anything yet. Let’s change that.</p><Link to="/events" className="button button-primary">Explore events ↗</Link></div>}</section></main>;
}
