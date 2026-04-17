// src/pages/Dashboard.js
import React, { useEffect, useState } from 'react';
import { getDashboardStats, getRecentBookings } from '../api';

export default function Dashboard() {
  const [stats, setStats]     = useState(null);
  const [recent, setRecent]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    Promise.all([getDashboardStats(), getRecentBookings()])
      .then(([s, r]) => { setStats(s); setRecent(r); })
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading"><div className="spinner" /> Loading dashboard…</div>
  );

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Welcome to ABC Airlines Reservation System</div>
        </div>
      </div>

      <div className="page-body">
        {error && <div className="error-banner">⚠ {error}</div>}

        {stats && (
          <div className="stats-grid">
            <div className="stat-card gold">
              <div className="stat-icon">✈</div>
              <div className="stat-value">{stats.upcomingFlights}</div>
              <div className="stat-label">Upcoming Flights</div>
            </div>
            <div className="stat-card sky">
              <div className="stat-icon">🎫</div>
              <div className="stat-value">{stats.reservations.confirmed}</div>
              <div className="stat-label">Confirmed Bookings</div>
            </div>
            <div className="stat-card green">
              <div className="stat-icon">👤</div>
              <div className="stat-value">{stats.passengers}</div>
              <div className="stat-label">Passengers</div>
            </div>
            <div className="stat-card navy">
              <div className="stat-icon">🏢</div>
              <div className="stat-value">{stats.airports}</div>
              <div className="stat-label">Airports</div>
            </div>
            <div className="stat-card gold">
              <div className="stat-icon">🛩</div>
              <div className="stat-value">{stats.planes}</div>
              <div className="stat-label">Aircraft</div>
            </div>
            <div className="stat-card sky">
              <div className="stat-icon">₹</div>
              <div className="stat-value">
                {Number(stats.totalRevenue).toLocaleString('en-IN')}
              </div>
              <div className="stat-label">Total Revenue (₹)</div>
            </div>
          </div>
        )}

        {/* Reservation breakdown */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            <div className="card">
              <div className="card-header">
                <span className="card-title">Booking Breakdown</span>
              </div>
              <div className="card-body">
                {[
                  { label: 'Confirmed',  val: stats.reservations.confirmed,  color: '#22C55E' },
                  { label: 'Waitlisted', val: stats.reservations.waitlisted, color: '#F59E0B' },
                  { label: 'Cancelled',  val: stats.reservations.cancelled,  color: '#EF4444' },
                ].map(item => {
                  const pct = stats.reservations.total
                    ? Math.round((item.val / stats.reservations.total) * 100)
                    : 0;
                  return (
                    <div key={item.label} style={{ marginBottom: 16 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{item.label}</span>
                        <span style={{ fontSize: 13, color: '#5A6A7E' }}>{item.val} ({pct}%)</span>
                      </div>
                      <div style={{ background: '#E8ECF2', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: item.color, borderRadius: 99, transition: 'width 0.6s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <span className="card-title">Fleet & Network</span>
              </div>
              <div className="card-body">
                {[
                  { icon: '🛩', label: 'Total Aircraft',  val: stats.planes },
                  { icon: '🏢', label: 'Airports Served', val: stats.airports },
                  { icon: '👷', label: 'Total Passengers', val: stats.passengers },
                  { icon: '📋', label: 'Total Reservations', val: stats.reservations.total },
                ].map(item => (
                  <div key={item.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #E8ECF2' }}>
                    <span style={{ fontSize:14 }}>{item.icon} {item.label}</span>
                    <span style={{ fontFamily:'Syne, sans-serif', fontWeight:700, fontSize:18 }}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent reservations */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Reservations</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Passenger</th>
                  <th>Route</th>
                  <th>Flight Date</th>
                  <th>Fare (₹)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign:'center', color:'#8A97A8', padding: 32 }}>No reservations yet</td></tr>
                ) : recent.map(r => (
                  <tr key={r.RESERVATION_ID}>
                    <td style={{ fontWeight: 600 }}>#{r.RESERVATION_ID}</td>
                    <td>{r.PASSENGER_NAME}</td>
                    <td>{r.FROM_CITY} → {r.TO_CITY}</td>
                    <td>{r.FLIGHT_DATE}</td>
                    <td>₹{Number(r.FARE).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge badge-${r.STATUS?.toLowerCase()}`}>
                        {r.STATUS}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
