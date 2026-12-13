import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

const eventCategories = [
  { name: 'Music', icon: '♫' },
  { name: 'Food', icon: '✳' },
  { name: 'Art', icon: '▧' },
  { name: 'Sports', icon: '↗' },
  { name: 'Education', icon: '▤' },
  { name: 'Culturals', icon: '✦' },
  { name: 'Entertainment', icon: '▶' }
];

export function SiteLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const showSidebar = Boolean(user) && !['/login', '/register', '/admin/login'].includes(location.pathname);
  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }
  function closeEventMenu(event) {
    event.currentTarget.closest('details').open = false;
  }

  return (
    <div className="site-shell">
      <header className={`site-header${showSidebar ? ' dashboard-site-header' : location.pathname === '/' ? ' home-site-header' : ''}`}>
        <div className={`nav-wrap${showSidebar ? ' dashboard-nav-wrap' : ''}`}>
          <Link className="brand" to="/" aria-label="Evently home"><span className="brand-mark">e</span> evently<span className="brand-dot">.</span></Link>
          {!showSidebar && location.pathname === '/' && <nav className="main-nav public-home-nav" aria-label="Main navigation">
            <a href="#features">Features</a>
            <details className="event-nav-dropdown">
              <summary>Categories <span className="event-nav-chevron" aria-hidden="true">⌄</span></summary>
              <div className="event-nav-menu">
                {eventCategories.map((category) => <Link key={category.name} to={`/events?category=${category.name}`} onClick={closeEventMenu}>
                  <span className={`event-category-icon category-icon-${category.name.toLowerCase()}`} aria-hidden="true">{category.icon}</span>{category.name}
                </Link>)}
              </div>
            </details>
            <Link to="/events">Explore events</Link>
          </nav>}
          {showSidebar && <nav className="dashboard-header-nav" aria-label="Dashboard navigation">
            <details className="event-nav-dropdown">
              <summary className={location.pathname.startsWith('/events') ? 'active' : ''}>Events <span className="event-nav-chevron" aria-hidden="true">⌄</span></summary>
              <div className="event-nav-menu">
                <Link to="/events" onClick={closeEventMenu}>All events</Link>
                {eventCategories.map((category) => <Link key={category.name} to={`/events?category=${category.name}`} onClick={closeEventMenu}>
                  <span className={`event-category-icon category-icon-${category.name.toLowerCase()}`} aria-hidden="true">{category.icon}</span>{category.name}
                </Link>)}
              </div>
            </details>
            {user.role === 'ADMIN'
              ? <NavLink to="/admin/dashboard"><span className="sidebar-icon" aria-hidden="true">⌂</span>Dashboard</NavLink>
              : <NavLink to="/dashboard" end><span className="sidebar-icon" aria-hidden="true">⌂</span>Dashboard</NavLink>}
            <NavLink to="/my-bookings"><span className="sidebar-icon" aria-hidden="true">▣</span>Tickets</NavLink>
          </nav>}
          <div className="nav-actions">
            {user ? <><span className="nav-greeting">Hi, {user.name.split(' ')[0]}</span><button className="button button-outline button-small" onClick={handleLogout}>Log out</button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="button button-primary button-small" to="/register">Join Evently <span>↗</span></Link></>}
          </div>
        </div>
      </header>
      {showSidebar ? <div className="dashboard-layout">
        <div className="dashboard-main"><Outlet /></div>
      </div> : <Outlet />}
      <footer className="site-footer"><Link className="brand" to="/"><span className="brand-mark">e</span> evently<span className="brand-dot">.</span></Link><span>Find your people. Find your next thing.</span><span>© {new Date().getFullYear()} Evently</span></footer>
    </div>
  );
}
