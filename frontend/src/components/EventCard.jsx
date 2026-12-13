import { Link } from 'react-router-dom';
import { getEventArtwork } from '../utils/eventArtwork.js';
import { formatInr } from '../utils/formatCurrency.js';

const palettes = { Music: 'poster-music', Art: 'poster-art', Food: 'poster-food', Sports: 'poster-sports', Education: 'poster-default', default: 'poster-default' };

export function EventCard({ event }) {
  const date = new Date(event.startsAt);
  const poster = palettes[event.category] || palettes.default;
  const artwork = getEventArtwork(event);
  return (
    <article className="event-card">
      <div className={`event-poster ${poster}${artwork ? ' event-poster-with-image' : ''}`} role="img" aria-label={`${event.category} event artwork`}>
        {artwork && <img className="event-poster-image" src={artwork} alt="" />}
        <span className="poster-orbit" />
        <span className="poster-label">{event.category}</span>
        <span className="poster-word">{event.name.split(' ').slice(0, 2).join(' ')}</span>
        <span className="poster-date"><b>{date.toLocaleDateString('en', { day: '2-digit' })}</b>{date.toLocaleDateString('en', { month: 'short' })}</span>
      </div>
      <div className="event-card-body">
        <div className="event-meta"><span>{date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</span><span className="meta-dot">·</span><span>{date.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}</span></div>
        <h3>{event.name}</h3>
        <p className="event-venue"><span>⌖</span> {event.venue}</p>
        <div className="event-card-bottom"><span className="event-price">{formatInr(event.ticketPrice)} <small>/ ticket</small></span><Link to={`/events/${event._id}`} className="icon-link" aria-label={`View event ${event.name}`}>↗</Link></div>
      </div>
    </article>
  );
}
