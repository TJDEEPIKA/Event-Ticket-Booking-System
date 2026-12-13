import { useEffect, useState } from 'react';
import { addSeats, createEvent, deleteEvent, getAdminBookings, getEvents, updateEvent } from '../services/api.js';
import { getEventArtwork } from '../utils/eventArtwork.js';
import { formatInr } from '../utils/formatCurrency.js';

const emptyEvent = { code: '', name: '', venue: '', category: 'Music', startsAt: '', ticketPrice: '', availableSeats: '', description: '' };

export function AdminPage() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyEvent);
  const [editingId, setEditingId] = useState('');
  const [seatAmounts, setSeatAmounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function refresh() {
    setLoading(true);
    try { const [nextEvents, nextBookings] = await Promise.all([getEvents(), getAdminBookings()]); setEvents(nextEvents); setBookings(nextBookings); }
    catch (reason) { setError(reason.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);
  function change(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  function startEdit(event) {
    setEditingId(event._id);
    setForm({ code: event.code, name: event.name, venue: event.venue, category: event.category, startsAt: new Date(event.startsAt).toISOString().slice(0, 16), ticketPrice: event.ticketPrice, availableSeats: event.availableSeats, description: event.description });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function resetForm() { setEditingId(''); setForm(emptyEvent); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const payload = { ...form, startsAt: new Date(form.startsAt).toISOString(), ticketPrice: Number(form.ticketPrice), availableSeats: Number(form.availableSeats) };
    try {
      if (editingId) await updateEvent(editingId, payload); else await createEvent(payload);
      setNotice(editingId ? 'Event updated.' : 'Event created.'); resetForm(); await refresh();
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  async function remove(event) {
    if (!window.confirm(`Delete “${event.name}”?`)) return;
    try { await deleteEvent(event._id); setNotice('Event deleted.'); await refresh(); } catch (reason) { setError(reason.message); }
  }
  async function seats(event) {
    const amount = Number(seatAmounts[event._id]);
    if (!Number.isInteger(amount) || amount < 1) return setError('Enter a positive whole number of seats to add.');
    try { await addSeats(event._id, amount); setNotice(`${amount} seats added to ${event.name}.`); setSeatAmounts((current) => ({ ...current, [event._id]: '' })); await refresh(); } catch (reason) { setError(reason.message); }
  }

  const availableSeatCount = events.reduce((total, event) => total + Number(event.availableSeats || 0), 0);

  return <main className="page-main admin-main"><section className="page-intro"><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> THE CONTROL ROOM</div><h1>Make it <em>happen.</em></h1><p>Create events, keep the details fresh, and see who’s coming.</p></section><section className="section-wrap admin-content">{error && <div className="notice notice-error" role="alert">{error}</div>}{notice && <div className="notice notice-success" role="status">{notice}</div>}
    <section className="admin-overview-stats" aria-label="Event overview">
      <article><span>UPCOMING EVENTS</span><b>{loading ? '—' : events.length}</b><small>Your current lineup</small></article>
      <article><span>BOOKINGS</span><b>{loading ? '—' : bookings.length}</b><small>Across all events</small></article>
      <article><span>AVAILABLE SEATS</span><b>{loading ? '—' : availableSeatCount.toLocaleString()}</b><small>Ready to be booked</small></article>
    </section>
    <form className="admin-form" onSubmit={submit}><div className="admin-section-title"><div><span className="eyebrow eyebrow-dark">EVENT SETUP</span><h2>{editingId ? 'Edit event' : 'Create an event'}</h2></div>{editingId && <button type="button" className="text-link" onClick={resetForm}>Cancel edit</button>}</div><div className="admin-form-grid"><label>Event code<input required value={form.code} onChange={(e) => change('code', e.target.value)} placeholder="NIGHT-2027" /></label><label>Event name<input required value={form.name} onChange={(e) => change('name', e.target.value)} placeholder="A night to remember" /></label><label>Venue<input required value={form.venue} onChange={(e) => change('venue', e.target.value)} placeholder="Venue name" /></label><label>Category<select value={form.category} onChange={(e) => change('category', e.target.value)}><option>Music</option><option>Food</option><option>Art</option><option>Sports</option><option>Education</option><option>Culturals</option><option>Entertainment</option><option>Other</option></select></label><label>Date and time<input type="datetime-local" required value={form.startsAt} onChange={(e) => change('startsAt', e.target.value)} /></label><label>Ticket price (₹)<input type="number" min="0" step="0.01" required value={form.ticketPrice} onChange={(e) => change('ticketPrice', e.target.value)} /></label><label>Available seats<input type="number" min="0" step="1" required value={form.availableSeats} onChange={(e) => change('availableSeats', e.target.value)} /></label><label className="admin-description">Description<textarea required rows="3" value={form.description} onChange={(e) => change('description', e.target.value)} placeholder="What makes this one special?" /></label></div><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save event changes' : 'Publish event'} <span>↗</span></button></form>
    <section className="admin-list-section"><div className="admin-section-title"><div><span className="eyebrow eyebrow-dark">YOUR LINEUP</span><h2>Events</h2></div><span className="result-count">{events.length} upcoming</span></div>{loading ? <div className="loading-state"><span className="loader" /> Loading events…</div> : <div className="admin-event-list">{events.map((event) => {
      const artwork = getEventArtwork(event);
      return <article className="admin-event-row" key={event._id}>
        <div className="admin-event-main">
          <div className="admin-event-art" aria-hidden="true">{artwork ? <img src={artwork} alt="" loading="lazy" /> : <span>{event.name.slice(0, 1)}</span>}</div>
          <div className="admin-event-copy"><span className="status-pill status-confirmed">{event.category}</span><h3>{event.name}</h3><p>{new Date(event.startsAt).toLocaleString()} · {event.venue} · {formatInr(event.ticketPrice)} / ticket</p></div>
        </div>
        <div className="admin-seat-control"><span><b>{event.availableSeats}</b> seats left</span><input type="number" min="1" aria-label={`Seats to add for ${event.name}`} value={seatAmounts[event._id] || ''} onChange={(e) => setSeatAmounts((current) => ({ ...current, [event._id]: e.target.value }))} placeholder="Add seats" /><button className="button button-outline button-small" onClick={() => seats(event)}>Add</button></div>
        <div className="admin-row-actions"><button className="text-link" onClick={() => startEdit(event)}>Edit</button><button className="cancel-link" onClick={() => remove(event)}>Delete</button></div>
      </article>;
    })}</div>}</section>
    <section className="admin-list-section"><div className="admin-section-title"><div><span className="eyebrow eyebrow-dark">WHO’S COMING</span><h2>Bookings</h2></div><span className="result-count">{bookings.length} total</span></div>{loading ? <div className="loading-state"><span className="loader" /> Loading bookings…</div> : bookings.length ? <div className="admin-booking-list">{bookings.map((booking) => <article className="admin-booking-row" key={booking._id}><div><b>{booking.user?.name || 'Account unavailable'}</b><span>{booking.user?.email || '—'}</span></div><div><b>{booking.event?.name || 'Event unavailable'}</b><span>{booking.tickets} tickets · {new Date(booking.createdAt).toLocaleDateString()}</span></div><span className={`status-pill ${booking.status === 'CONFIRMED' ? 'status-confirmed' : 'status-cancelled'}`}>{booking.status}</span><b>{formatInr(booking.totalPrice)}</b></article>)}</div> : <div className="empty-state compact-empty"><p>No bookings yet. They’ll show up here.</p></div>}</section>
  </section></main>;
}
