// src/pages/Reservations.js
import React, { useEffect, useState } from 'react';
import {
  getReservations, createReservation, cancelReservation,
  deleteReservation, getPassengers, getFlights, getStaff,
} from '../api';

const EMPTY_FORM = { passenger_id: '', flight_id: '', staff_id: '', travel_date: '' };

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [passengers, setPassengers]     = useState([]);
  const [flights, setFlights]           = useState([]);
  const [staff, setStaff]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [success, setSuccess]           = useState('');
  const [showModal, setShowModal]       = useState(false);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [submitting, setSubmitting]     = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const load = () => {
    setLoading(true);
    getReservations()
      .then(setReservations)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getPassengers().then(setPassengers).catch(() => {});
    getFlights().then(setFlights).catch(() => {});
    getStaff().then(setStaff).catch(() => {});
  }, []);

  const flash = (msg, isErr = false) => {
    if (isErr) { setError(msg); setSuccess(''); }
    else { setSuccess(msg); setError(''); }
    setTimeout(() => { setError(''); setSuccess(''); }, 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createReservation(form);
      flash(`Reservation created! Status: ${res.status}`);
      setShowModal(false);
      setForm(EMPTY_FORM);
      load();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await cancelReservation(id);
      flash('Reservation cancelled.');
      load();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this reservation?')) return;
    try {
      await deleteReservation(id);
      flash('Reservation deleted.');
      load();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    }
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const filtered = filterStatus === 'ALL'
    ? reservations
    : reservations.filter(r => (r.STATUS ?? r.status) === filterStatus);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Reservations</div>
          <div className="page-subtitle">Book, view and manage all flight reservations</div>
        </div>
        <button className="btn btn-gold" onClick={() => setShowModal(true)}>+ Book Flight</button>
      </div>

      <div className="page-body">
        {error   && <div className="error-banner">⚠ {error}</div>}
        {success && <div className="success-banner">✓ {success}</div>}

        {/* Filter tabs */}
        <div style={{ display:'flex', gap:8, marginBottom:20 }}>
          {['ALL','CONFIRMED','WAITLISTED','CANCELLED'].map(s => (
            <button
              key={s}
              className={`btn ${filterStatus === s ? 'btn-primary' : 'btn-ghost'} btn-sm`}
              onClick={() => setFilterStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="card">
          {loading ? (
            <div className="loading"><div className="spinner" /> Loading…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Passenger</th>
                    <th>Contact</th>
                    <th>Route</th>
                    <th>Flight Date</th>
                    <th>Travel Date</th>
                    <th>Fare (₹)</th>
                    <th>Booked By</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={10} style={{ textAlign:'center', color:'#8A97A8', padding:32 }}>No reservations found</td></tr>
                  ) : filtered.map(r => {
                    const id     = r.RESERVATION_ID ?? r.reservation_id;
                    const status = r.STATUS ?? r.status;
                    return (
                      <tr key={id}>
                        <td style={{ fontWeight:600 }}>#{id}</td>
                        <td>{r.PASSENGER_NAME ?? r.passenger_name}</td>
                        <td style={{ color:'#5A6A7E', fontSize:13 }}>{r.CONTACT_NO ?? r.contact_no}</td>
                        <td>
                          <span style={{ fontWeight:500 }}>{r.FROM_CITY ?? r.from_city}</span>
                          {' → '}
                          <span style={{ fontWeight:500 }}>{r.TO_CITY ?? r.to_city}</span>
                        </td>
                        <td>{r.FLIGHT_DATE ?? r.flight_date}</td>
                        <td>{r.TRAVEL_DATE ?? r.travel_date}</td>
                        <td>₹{Number(r.FARE ?? r.fare).toLocaleString('en-IN')}</td>
                        <td style={{ color:'#5A6A7E', fontSize:13 }}>{r.STAFF_NAME ?? r.staff_name ?? '—'}</td>
                        <td>
                          <span className={`badge badge-${status?.toLowerCase()}`}>{status}</span>
                        </td>
                        <td>
                          <div style={{ display:'flex', gap:6 }}>
                            {status !== 'CANCELLED' && (
                              <button className="btn btn-danger btn-sm" onClick={() => handleCancel(id)}>
                                Cancel
                              </button>
                            )}
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Book Flight Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Book a Flight</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
                  <div className="form-group">
                    <label>Passenger</label>
                    <select value={form.passenger_id} onChange={f('passenger_id')} required>
                      <option value="">Select passenger…</option>
                      {passengers.map(p => (
                        <option key={p.PASSENGER_ID ?? p.passenger_id} value={p.PASSENGER_ID ?? p.passenger_id}>
                          {p.NAME ?? p.name} — {p.CONTACT_NO ?? p.contact_no}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Flight</label>
                    <select value={form.flight_id} onChange={f('flight_id')} required>
                      <option value="">Select flight…</option>
                      {flights.map(fl => {
                        const id    = fl.FLIGHT_ID ?? fl.flight_id;
                        const from  = fl.FROM_CITY ?? fl.from_city;
                        const to    = fl.TO_CITY   ?? fl.to_city;
                        const date  = fl.FLIGHT_DATE ?? fl.flight_date;
                        const fare  = fl.FARE ?? fl.fare;
                        const seats = fl.AVAILABLE_SEATS ?? fl.available_seats ?? 0;
                        return (
                          <option key={id} value={id} disabled={seats === 0}>
                            {from} → {to} | {date} | ₹{fare} | {seats > 0 ? `${seats} seats left` : 'Full'}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Handled By (Staff) — optional</label>
                    <select value={form.staff_id} onChange={f('staff_id')}>
                      <option value="">Auto assign / walk-in</option>
                      {staff.map(s => (
                        <option key={s.STAFF_ID ?? s.staff_id} value={s.STAFF_ID ?? s.staff_id}>
                          {s.NAME ?? s.name} — {s.DESIGNATION ?? s.designation}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Travel Date</label>
                    <input type="date" value={form.travel_date} onChange={f('travel_date')} required />
                  </div>
                </div>
                <div style={{ marginTop:14, padding:'12px 14px', background:'#F0F4FA', borderRadius:8, fontSize:13, color:'#5A6A7E' }}>
                  ℹ If all seats are taken, the reservation will be automatically marked as <strong>WAITLISTED</strong>.
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Booking…' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
