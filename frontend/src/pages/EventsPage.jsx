import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EventCard } from '../components/EventCard.jsx';
import { getEvents, searchEvents } from '../services/api.js';

const datePresets = [
  'All', 'Today', 'Tomorrow', 'This Week', 'This Weekend', 'Next Week',
  'Next Weekend', 'This Month', 'Next Month', 'This Year', 'Next Year'
];

function localDay(date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

function periodRange(preset) {
  if (preset === 'All') return {};
  const now = new Date();
  const today = localDay(now);
  const mondayOffset = (today.getDay() + 6) % 7;
  const thisWeek = localDay(today, -mondayOffset);
  let start;
  let end;

  switch (preset) {
    case 'Today': start = today; end = today; break;
    case 'Tomorrow': start = localDay(today, 1); end = start; break;
    case 'This Week': start = today; end = localDay(today, 6); break;
    case 'This Weekend': {
      start = localDay(thisWeek, 5);
      end = localDay(thisWeek, 6);
      break;
    }
    case 'Next Week': start = localDay(today, 7); end = localDay(today, 13); break;
    case 'Next Weekend': start = localDay(thisWeek, 12); end = localDay(thisWeek, 13); break;
    case 'This Month':
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      break;
    case 'Next Month':
      start = new Date(today.getFullYear(), today.getMonth() + 1, 1);
      end = new Date(today.getFullYear(), today.getMonth() + 2, 0);
      break;
    case 'This Year':
      start = new Date(today.getFullYear(), 0, 1);
      end = new Date(today.getFullYear(), 11, 31);
      break;
    case 'Next Year':
      start = new Date(today.getFullYear() + 1, 0, 1);
      end = new Date(today.getFullYear() + 1, 11, 31);
      break;
    default: return {};
  }

  start = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, 0, 0, 0);
  end = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999);
  return { startDate: start.toISOString(), endDate: end.toISOString() };
}

export function EventsPage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({ name: searchParams.get('search') || '', category: searchParams.get('category') || '' });
  const [datePreset, setDatePreset] = useState('All');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latestRequest = useRef(0);

  async function loadEvents(nextFilters = filters, nextDatePreset = datePreset) {
    const requestId = ++latestRequest.current;
    setLoading(true); setError('');
    try {
      const params = { ...Object.fromEntries(Object.entries(nextFilters).filter(([, value]) => value !== '')), ...periodRange(nextDatePreset) };
      const results = Object.keys(params).length ? await searchEvents(params) : await getEvents();
      if (requestId === latestRequest.current) setEvents(results);
    } catch (reason) {
      if (requestId === latestRequest.current) setError(reason.message);
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => loadEvents(filters, datePreset), 300);
    return () => window.clearTimeout(timeout);
  }, [filters, datePreset]);
  function reset() {
    setFilters({ name: '', category: '' });
    setDatePreset('All');
  }

  return (
    <main className="page-main">
      <section className="section-wrap browse-wrap">
      <section className="page-intro browse-page-intro"><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> YOUR NEXT YES</div><h1>Find your <em>thing.</em></h1><p>Good music, good food, good people. Your city has plans.</p></section>
        <div className="date-filter-bar" role="group" aria-label="Filter events by date">
          {datePresets.map((preset) => <button key={preset} type="button" className={datePreset === preset ? 'active' : ''} aria-pressed={datePreset === preset} onClick={() => setDatePreset(preset)}>{preset}</button>)}
        </div>
        <div className="browse-results"><div className="results-head"><div><span className="eyebrow eyebrow-dark">OUT IN THE WORLD</span><h2>Upcoming events</h2></div><span className="result-count">{events.length} {events.length === 1 ? 'event' : 'events'}</span></div>
          {loading && <div className="loading-state"><span className="loader" /> Finding your next thing…</div>}
          {error && <div className="notice notice-error" role="alert">{error}</div>}
          {!loading && !error && events.length > 0 && <div className="event-grid browse-grid">{events.map((event) => <EventCard key={event._id} event={event} />)}</div>}
          {!loading && !error && events.length === 0 && <div className="empty-state"><span className="empty-icon">⌕</span><h3>Nothing on that list just yet</h3><p>Try a different search or clear your filters.</p><button className="text-link" onClick={reset}>Show all events ↗</button></div>}
        </div>
      </section>
    </main>
  );
}
