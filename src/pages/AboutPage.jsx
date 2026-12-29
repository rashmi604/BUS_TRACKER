import React from 'react';

const STACK_ITEMS = [
  {
    num: '01',
    title: 'React 18 + Vite Frontend',
    desc: 'Modular components, context state, responsive dark/light UI, and fast builds.',
  },
  {
    num: '02',
    title: 'Leaflet & OpenStreetMap',
    desc: 'Interactive live maps, route polylines, directional bus markers, and stop tooltips.',
  },
  {
    num: '03',
    title: 'Service Layer + Offline Fallback',
    desc: 'REST API client with AbortController timeouts and seamless local fleet simulation.',
  },
  {
    num: '04',
    title: 'GPS & Journey Routing',
    desc: 'Haversine geo helpers, polyline interpolation, ETA estimates, and alternate routing.',
  },
];

const ROADMAP = [
  { phase: 'Phase 1', title: 'Modular Dashboard & Live Sim', status: 'Completed' },
  { phase: 'Phase 2', title: 'Accessibility, Dark Mode & Tests', status: 'Completed' },
  { phase: 'Phase 3', title: 'Firebase / WebSocket Live Backend', status: 'Planned' },
  { phase: 'Phase 4', title: 'ML Predictive ETA & SMS Alerts', status: 'Planned' },
];

const AboutPage = () => (
  <main>
    <section className="page-title">
      <span className="eyebrow">PROJECT • 04</span>
      <h1>
        From a college prototype
        <br />
        <em>to a smart-city solution.</em>
      </h1>
      <p>
        A clean, modular transit platform built with React and Leaflet, ready to plug into Firebase
        Realtime Database or any REST/WebSocket GPS backend.
      </p>
    </section>

    <section className="about-grid">
      <div className="panel">
        <span className="section-tag">TECHNOLOGY STACK &amp; ARCHITECTURE</span>
        <h2>How the system works</h2>
        <div className="stack">
          {STACK_ITEMS.map((item) => (
            <div key={item.num}>
              <span>{item.num}</span>
              <b>{item.title}</b>
              <small>{item.desc}</small>
            </div>
          ))}
        </div>
        <div className="flow">
          <b>Driver GPS</b>
          <i aria-hidden="true">→</i>
          <b>API / Simulator</b>
          <i aria-hidden="true">→</i>
          <b>Passenger + Admin</b>
        </div>
      </div>

      <div className="panel">
        <span className="section-tag">FEASIBILITY &amp; ROADMAP</span>
        <h2>Why it can work</h2>
        <ol className="numbered">
          <li>Runs on existing smartphones and browsers — zero expensive hardware lock-in.</li>
          <li>Pilots cleanly with 5–20 buses and scales to city-wide corridors.</li>
          <li>Graceful offline fallback keeps demos and low-connectivity regions usable.</li>
        </ol>

        <h3>Delivery milestones</h3>
        <div className="roadmap-list">
          {ROADMAP.map((item) => (
            <div key={item.phase} className="roadmap-item">
              <div>
                <strong>{item.phase}</strong>
                <span>{item.title}</span>
              </div>
              <span className={`status ${item.status === 'Completed' ? 'active' : 'warn'}`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="challenge">
      <div>
        <span className="section-tag">CHALLENGES</span>
        <h2>What can go wrong?</h2>
        <div className="chips">
          <span>Poor internet connectivity</span>
          <span>Varying digital literacy</span>
          <span>GPS drift in dense areas</span>
          <span>Dynamic route detours</span>
        </div>
      </div>
      <div>
        <span className="section-tag">INNOVATION</span>
        <h2>How BusKr responds</h2>
        <div className="chips blue">
          <span>Offline cache + simulation fallback</span>
          <span>Large, low-friction driver UI</span>
          <span>Nearest-stop snapping</span>
          <span>Real-time route reassignment</span>
        </div>
      </div>
    </section>

    <section className="impact">
      <span className="section-tag">IMPACT &amp; BENEFITS</span>
      <h2>Built for small and mid-sized cities with lean infrastructure.</h2>
      <div className="impact-grid">
        {[
          'No expensive IoT hardware required',
          'Live ETAs instead of static timetables',
          'Accessible dark and light themes',
          'CSV exports for transport administrators',
          'Saved stops for faster daily trip planning',
          'Unit-tested routing and geo engine',
        ].map((item) => (
          <div key={item}>✓ {item}</div>
        ))}
      </div>
    </section>

    <section className="refs panel">
      <span className="section-tag">RESOURCES &amp; REFERENCES</span>
      <h2>Research direction</h2>
      <p>NITI Aayog — Transforming Mobility in Tier-2 Cities (2022)</p>
      <p>Ministry of Housing and Urban Affairs — Urban Mobility Report</p>
      <p>World Bank — Urban Transport / Real-time Transit Data</p>
    </section>
  </main>
);

export default AboutPage;
