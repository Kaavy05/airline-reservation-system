// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';

import Dashboard    from './pages/Dashboard';
import Flights      from './pages/Flights';
import Reservations from './pages/Reservations';
import Passengers   from './pages/Passengers';
import Airports     from './pages/Airports';
import Planes       from './pages/Planes';
import Employees    from './pages/Employees';
import Staff        from './pages/Staff';

const NAV = [
  { to: '/',             icon: '◆', label: 'Dashboard' },
  { to: '/flights',      icon: '✈', label: 'Flights' },
  { to: '/reservations', icon: '🎫', label: 'Reservations' },
  { to: '/passengers',   icon: '👤', label: 'Passengers' },
  { to: '/airports',     icon: '🏢', label: 'Airports' },
  { to: '/planes',       icon: '🛩', label: 'Planes' },
  { to: '/employees',    icon: '👷', label: 'Employees' },
  { to: '/staff',        icon: '🎧', label: 'Airline Staff' },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        {/* Sidebar */}
        <nav className="sidebar">
          <div className="sidebar-logo">
            <div className="airline-name">ABC Airlines</div>
            <div className="airline-sub">Reservation System</div>
          </div>

          <div className="sidebar-nav">
            <div className="nav-section-label">Navigation</div>
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>

          <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.06em' }}>
              DBMS PROJECT — ABC AIRLINES
            </div>
          </div>
        </nav>

        {/* Main content */}
        <main className="main-content">
          <Routes>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/flights"      element={<Flights />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/passengers"   element={<Passengers />} />
            <Route path="/airports"     element={<Airports />} />
            <Route path="/planes"       element={<Planes />} />
            <Route path="/employees"    element={<Employees />} />
            <Route path="/staff"        element={<Staff />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
