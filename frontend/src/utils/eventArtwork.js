export function getEventArtwork(event) {
  if (event?.code === 'DEMO-EXTRA-01' || /coffee.*dessert crawl/i.test(event?.name || '')) return '/images/coffee-crawl.png';
  if (event?.code === 'DEMO-EXTRA-02') return '/images/home-hero-event.jpg';

  if (event?.code === 'DEMO-ART-01' || /demo art after dark/i.test(event?.name || '')) return '/images/art.jpg';

  if (event?.code === 'DEMO-QUICK-TODAY-01' || /pop.?up/i.test(event?.name || '')) return '/images/popup.jpg';
  if (event?.code === 'DEMO-QUICK-TOMORROW-01' || /lantern trail|after dark/i.test(event?.name || '')) return '/images/darkimage.jpg';
  if (event?.code === 'DEMO-QUICK-WEEK-01') return '/images/cricket.jpg';
  if (event?.code === 'DEMO-QUICK-WEEKEND-01' || /tamil folk/i.test(event?.name || '')) return '/images/tamil%20folk.webp';

  if (event?.code === 'DEMO-SPORTS-02' || /basketball/i.test(event?.name || '')) {
    return '/images/basket.avif';
  }

  if (event?.code === 'DEMO-CULT-01' || /campus cultural fest/i.test(event?.name || '')) {
    return '/images/cam.jpeg';
  }

  if (event?.code === 'DEMO-EDU-04' || /cybersecurity|cyber security/i.test(event?.name || '')) {
    return '/images/cyber%20security.jpg';
  }

  if (event?.code === 'DEMO-CULT-02' || /folk dance/i.test(event?.name || '')) {
    return '/images/folk.jpg';
  }

  if (event?.code === 'DEMO-EDU-06' || /student research/i.test(event?.name || '')) {
    return '/images/students.jpg';
  }

  if (event?.code === 'DEMO-ENT-02' || /campus talent/i.test(event?.name || '')) {
    return '/images/talent.jpg';
  }

  if (event?.code === 'DEMO-ENT-01' || /stand.?up comedy/i.test(event?.name || '')) {
    return '/images/standup.jpg';
  }

  if (event?.code === 'DEMO-EDU-05' || /robotics/i.test(event?.name || '')) {
    return '/images/robotics.jpg';
  }

  if (event?.code === 'DEMO-SPORTS-04' || /city\s*5k/i.test(event?.name || '')) {
    return '/images/city%205k.jpg';
  }

  if (event?.code === 'DEMO-SPORTS-03' || /cricket/i.test(event?.name || '')) {
    return '/images/cricket.jpg';
  }

  if (event?.code === 'DEMO-EDU-03' || /career.*higher studies|higher studies.*career/i.test(event?.name || '')) {
    return '/images/higher%20studies.jpg';
  }

  if (event?.code === 'DEMO-EDU-01' || /\bAI\b/i.test(event?.name || '')) {
    return '/images/AI.jpg';
  }

  if (event?.code === 'DEMO-EDU-02' || /full stack/i.test(event?.name || '')) {
    return '/images/full.jpg';
  }

  if (/winter.*football|football.*winter/i.test(event?.name || '')) {
    return '/images/Demo%20winter.jpg';
  }

  if (/jazz in the garden/i.test(event?.name || '')) {
    return '/images/jazz-in-the-garden-1400x700.jpg';
  }

  if (event?.code === 'BLACK-NIGHT-2027') {
    return '/images/black-night.jpg';
  }

  if (event?.code === 'DEMO-ART-01' || /demo art after dark/i.test(event?.name || '')) {
    return '/images/art.jpg';
  }

  if (event?.category === 'Food' && /street food/i.test(event.name || '')) {
    return '/images/street.jpg';
  }

  return null;
}
