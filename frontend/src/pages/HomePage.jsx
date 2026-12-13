import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard.jsx';
import { getEvents } from '../services/api.js';
import { formatInr } from '../utils/formatCurrency.js';

const features = [
  { icon: '01', tone: 'feature-blue', title: 'Find your kind of event', copy: 'Search local music, food, art, and sports events by category, date, or venue.' },
  { icon: '02', tone: 'feature-coral', title: 'Book in a few clicks', copy: 'Choose your tickets and reserve available seats with a clear total before you book.' },
  { icon: '03', tone: 'feature-green', title: 'Get booking updates', copy: 'Receive a confirmation email with your event details and booking reference.' },
  { icon: '04', tone: 'feature-lilac', title: 'Keep plans together', copy: 'Find your bookings, manage eligible cancellations, and download ticket proofs.' }
];

export function HomePage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [surpriseEvent, setSurpriseEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getEvents().then(setEvents).catch((reason) => setError(reason.message)).finally(() => setLoading(false));
  }, []);

  const featuredEvent = events[0];
  const featuredDate = featuredEvent ? new Date(featuredEvent.startsAt) : null;

  function pickSurpriseEvent() {
    const available = events.filter((event) => event.availableSeats > 0 && new Date(event.startsAt) > new Date());
    if (!available.length) return;
    const choices = available.filter((event) => event._id !== surpriseEvent?._id);
    const pool = choices.length ? choices : available;
    setSurpriseEvent(pool[Math.floor(Math.random() * pool.length)]);
  }

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-noise" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT GOOD NIGHT STARTS HERE</div>
          <h1>Your next plan<br /><em>starts here.</em></h1>
          <p>Find live music, food markets, art, and more happening around you. Pick a plan and make it yours.</p>
          <form className="hero-search" onSubmit={(event) => { event.preventDefault(); navigate(`/events?search=${encodeURIComponent(search)}`); }}>
            <span className="hero-search-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4 4" /></svg></span>
            <input aria-label="Search events" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try live music, art, and food" />
            <button aria-label="Search" type="submit"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></button>
          </form>
          <Link to="/events" className="button button-primary button-large">Find your next thing</Link>
          {featuredEvent && <article className="hero-ticket-preview">
            <div className="ticket-preview-kicker"><span /> UP NEXT</div>
            <h2>{featuredEvent.name}</h2>
            <p>{featuredEvent.venue} <span aria-hidden="true">/</span> {featuredDate.toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
            <div className="ticket-preview-bottom"><span>From {formatInr(featuredEvent.ticketPrice)}</span><Link to={`/events/${featuredEvent._id}`} aria-label="Open featured event"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></Link></div>
          </article>}
          <div className="hero-proof"><span className="hero-proof-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg></span><span><b>Discover, book, and manage</b><br />every plan in one place.</span></div>
        </div>
        <div className="hero-art">
          <img className="hero-art-image" src="/images/home-hero-graduation-tickets.jpg" alt="Graduates choosing tickets together with ticket options displayed beside them" fetchPriority="high" />
        </div>
        <div className="hero-bottom"><span>SCROLL TO FIND YOUR PEOPLE</span><span className="scroll-line" /></div>
      </section>

      <section className="features-section" id="features" aria-labelledby="features-heading">
        <div className="section-wrap features-wrap">
          <div className="features-heading">
            <div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> MADE FOR YOUR NEXT PLAN</div>
            <h2 id="features-heading">Everything you need<br />for a night <em>to remember.</em></h2>
          </div>
          <div className="features-grid">
            {features.map((feature) => <article className="feature-item" key={feature.title}>
              <span className={`feature-icon ${feature.tone}`} aria-hidden="true">{feature.icon}</span>
              <div><h3>{feature.title}</h3><p>{feature.copy}</p></div>
            </article>)}
          </div>
        </div>
      </section>

      <section className="section-wrap plan-picker-section" aria-labelledby="plan-picker-heading">
        <div className="plan-picker-copy">
          <div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> CAN’T PICK? WE’VE GOT YOU</div>
          <h2 id="plan-picker-heading">Let the next<br /><em>good thing find you.</em></h2>
          <p>Get a little nudge toward an event worth going out for.</p>
          <button className="button button-primary plan-picker-button" type="button" onClick={pickSurpriseEvent} disabled={loading || !events.some((event) => event.availableSeats > 0 && new Date(event.startsAt) > new Date())}>
            {surpriseEvent ? 'Pick another plan' : 'Surprise me'} <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className={`plan-picker-result${surpriseEvent ? ' has-result' : ''}`} aria-live="polite">
          {surpriseEvent ? <>
            <span className="plan-picker-label">YOUR RANDOM GOOD PLAN</span>
            <span className="plan-picker-category">{surpriseEvent.category}</span>
            <h3>{surpriseEvent.name}</h3>
            <p>{surpriseEvent.venue} · {new Date(surpriseEvent.startsAt).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
            <div className="plan-picker-result-bottom"><b>From {formatInr(surpriseEvent.ticketPrice)}</b><Link to={`/events/${surpriseEvent._id}`}>See event <span aria-hidden="true">↗</span></Link></div>
          </> : <>
            <span className="plan-picker-sparkle" aria-hidden="true">✳</span>
            <div><b>A little spontaneity?</b><span>Tap the button and we’ll find a plan for you.</span></div>
          </>}
        </div>
      </section>

      <section className="section-wrap events-section" id="upcoming">
        <div className="section-heading"><div><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> THE GOOD STUFF</div><h2>Coming up <em>soon.</em></h2></div><Link className="text-link" to="/events">See all events</Link></div>
        {loading && <div className="loading-state"><span className="loader" /> Finding your next thing...</div>}
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {!loading && !error && events.length > 0 && <div className="event-grid">{events.slice(0, 3).map((event) => <EventCard key={event._id} event={event} />)}</div>}
        {!loading && !error && events.length === 0 && <div className="empty-state"><h3>New dates are on the way</h3><p>Check back soon. The next good thing is just around the corner.</p></div>}
      </section>

      <section className="category-band"><div className="section-wrap category-inner"><span>WHAT ARE YOU IN THE MOOD FOR?</span><div className="category-links"><Link to="/events?category=Music">Music</Link><Link to="/events?category=Food">Food &amp; drink</Link><Link to="/events?category=Art">Art &amp; culture</Link><Link to="/events?category=Sports">Sports</Link></div></div></section>
    </main>
  );
}
