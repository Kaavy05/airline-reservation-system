// src/pages/Flights.js
import React, { useEffect, useState } from 'react';
import { getFlights, searchFlights, createFlight, deleteFlight, getAirports, getPlanes } from '../api';

const EMPTY_FORM = {
  source_airport_id: '', destination_airport_id: '',
  plane_id: '', departure_time: '', arrival_time: '',
  flight_date: '', fare: '',
};

export default function Flights() {
  const [flights, setFlights]   = useState([]);
  const [airports, setAirports] = useState([]);
  const [planes, setPlanes]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Search state
  const [search, setSearch] = useState({ from: '', to: '', date: '' });

  const load = () => {
    setLoading(true);
    getFlights()
      .then(setFlights)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getAirports().then(setAirports).catch(() => {});
    getPlanes().then(setPlanes).catch(() => {});
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.from && !search.to) return load();
    setLoading(true);
    setError('');
    try {
      const results = await searchFlights(search);
      setFlights(results);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createFlight(form);
      setSuccess('Flight added successfully!');
      setShowModal(false);
      setForm(EMPTY_FORM);
      load();
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this flight? All related reservations will be lost.')) return;
    try {
      await deleteFlight(id);
      setSuccess('Flight deleted.');
      load();
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    }
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Flights</div>
          <div className="page-subtitle">Manage and search all scheduled flights</div>
        </div>
        <button className="btn btn-gold" onClick={() => setShowModal(true)}>+ Add Flight</button>
      </div>

      <div className="page-body">
        {error   && <div className="error-banner">⚠ {error}</div>}
        {success && <div className="success-banner">✓ {success}</div>}

        {/* Search bar */}
        <form className="search-bar" onSubmit={handleSearch}>
          <div className="form-group">
            <label>From City</label>
            <input type="text" placeholder="e.g. New Delhi" value={search.from}
              onChange={e => setSearch(p => ({ ...p, from: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>To City</label>
            <input type="text" placeholder="e.g. Mumbai" value={search.to}
              onChange={e => setSearch(p => ({ ...p, to: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" value={search.date}
              onChange={e => setSearch(p => ({ ...p, date: e.target.value }))} />
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
          <button type="button" className="btn btn-ghost" onClick={() => { setSearch({ from:'',to:'',date:'' }); load(); }}>
            Clear
          </button>
        </form>

        {loading ? (
          <div className="loading"><div className="spinner" /> Loading flights…</div>
        ) : flights.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✈</div>
            <p>No flights found. Try a different search or add a new flight.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {flights.map(fl => {
              const seats = fl.AVAILABLE_SEATS ?? fl.available_seats ?? 0;
              const cap   = fl.CAPACITY ?? fl.capacity ?? 0;
              const seatsClass = seats === 0 ? 'full' : seats < 20 ? 'low' : '';
              return (
                <div className="flight-card" key={fl.FLIGHT_ID ?? fl.flight_id}>
                  <div className="flight-route">
                    <div>
                      <div className="flight-city">{fl.FROM_CITY ?? fl.from_city}</div>
                      <div className="flight-time">{fl.DEPARTURE_TIME ?? fl.departure_time}</div>
                    </div>
                    <div className="flight-arrow">
                      <div className="flight-arrow-line">──── ✈ ────</div>
                      <div style={{ fontSize: 11, color: '#8A97A8' }}>{fl.FLIGHT_DATE ?? fl.flight_date}</div>
                    </div>
                    <div>
                      <div className="flight-city">{fl.TO_CITY ?? fl.to_city}</div>
                      <div className="flight-time">{fl.ARRIVAL_TIME ?? fl.arrival_time}</div>
                    </div>
                  </div>

                  <div style={{ display:'flex', flexDirection:'column', gap:4, color:'#5A6A7E', fontSize:13, minWidth:140 }}>
                    <span>✈ {fl.MODEL_TYPE ?? fl.model_type}</span>
                    <span>🛩 {fl.LICENSE_NO ?? fl.license_no}</span>
                    <span className={`flight-seats ${seatsClass}`}>
                      {seats === 0 ? '🔴 Full' : `${seats} / ${cap} seats`}
                    </span>
                  </div>

                  <div className="flight-meta">
                    <div className="flight-fare">₹{Number(fl.FARE ?? fl.fare).toLocaleString('en-IN')}</div>
                    <div style={{ fontSize:11, color:'#8A97A8' }}>per seat</div>
                    <button
                      className="btn btn-danger btn-sm"
                      style={{ marginTop: 8 }}
                      onClick={() => handleDelete(fl.FLIGHT_ID ?? fl.flight_id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Flight Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Add New Flight</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Source Airport</label>
                    <select value={form.source_airport_id} onChange={f('source_airport_id')} required>
                      <option value="">Select airport…</option>
                      {airports.map(a => (
                        <option key={a.AIRPORT_ID} value={a.AIRPORT_ID}>
                          {a.NAME} ({a.CITY})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Destination Airport</label>
                    <select value={form.destination_airport_id} onChange={f('destination_airport_id')} required>
                      <option value="">Select airport…</option>
                      {airports.map(a => (
                        <option key={a.AIRPORT_ID} value={a.AIRPORT_ID}>
                          {a.NAME} ({a.CITY})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Aircraft</label>
                    <select value={form.plane_id} onChange={f('plane_id')} required>
                      <option value="">Select plane…</option>
                      {planes.map(p => (
                        <option key={p.PLANE_ID} value={p.PLANE_ID}>
                          {p.LICENSE_NO} — {p.MODEL_TYPE} ({p.CAPACITY} seats)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Flight Date</label>
                    <input type="date" value={form.flight_date} onChange={f('flight_date')} required />
                  </div>
                  <div className="form-group">
                    <label>Departure Time (HH:MM)</label>
                    <input type="time" value={form.departure_time} onChange={f('departure_time')} required />
                  </div>
                  <div className="form-group">
                    <label>Arrival Time (HH:MM)</label>
                    <input type="time" value={form.arrival_time} onChange={f('arrival_time')} required />
                  </div>
                  <div className="form-group">
                    <label>Fare (₹)</label>
                    <input type="number" placeholder="e.g. 4500" value={form.fare} onChange={f('fare')} min="1" required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add Flight'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
