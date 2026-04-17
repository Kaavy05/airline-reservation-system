// src/pages/Airports.js
import React, { useEffect, useState } from 'react';
import { getAirports, createAirport, deleteAirport } from '../api';

const EMPTY_FORM = { name: '', city: '', address: '', contact_no: '' };

export default function Airports() {
  const [airports, setAirports]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getAirports()
      .then(setAirports)
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const flash = (msg, isErr = false) => {
    if (isErr) { setError(msg); setSuccess(''); }
    else { setSuccess(msg); setError(''); }
    setTimeout(() => { setError(''); setSuccess(''); }, 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createAirport(form);
      flash('Airport added successfully!');
      setShowModal(false);
      setForm(EMPTY_FORM);
      load();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this airport? This will also delete all its flights.')) return;
    try {
      await deleteAirport(id);
      flash('Airport deleted.');
      load();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    }
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Airports</div>
          <div className="page-subtitle">Manage airport information in the network</div>
        </div>
        <button className="btn btn-gold" onClick={() => setShowModal(true)}>+ Add Airport</button>
      </div>

      <div className="page-body">
        {error   && <div className="error-banner">⚠ {error}</div>}
        {success && <div className="success-banner">✓ {success}</div>}

        {loading ? (
          <div className="loading"><div className="spinner" /> Loading airports…</div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:18 }}>
            {airports.map(a => {
              const id = a.AIRPORT_ID ?? a.airport_id;
              return (
                <div className="card" key={id} style={{ padding:0 }}>
                  <div style={{ background:'linear-gradient(135deg,#0A1628 0%,#1A3060 100%)', padding:'20px 24px', borderRadius:'16px 16px 0 0' }}>
                    <div style={{ fontFamily:'Syne,sans-serif', fontSize:18, fontWeight:700, color:'#E8B84B' }}>
                      🏢 {a.NAME ?? a.name}
                    </div>
                    <div style={{ fontSize:14, color:'rgba(255,255,255,0.6)', marginTop:4 }}>
                      {a.CITY ?? a.city}
                    </div>
                  </div>
                  <div style={{ padding:'16px 24px' }}>
                    <div style={{ fontSize:13, color:'#5A6A7E', marginBottom:8 }}>
                      📍 {a.ADDRESS ?? a.address}
                    </div>
                    <div style={{ fontSize:13, color:'#5A6A7E', marginBottom:16 }}>
                      📞 {a.CONTACT_NO ?? a.contact_no}
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(id)}>
                      Delete Airport
                    </button>
                  </div>
                </div>
              );
            })}
            {airports.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">🏢</div>
                <p>No airports added yet.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Add New Airport</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid" style={{ gridTemplateColumns:'1fr' }}>
                  <div className="form-group">
                    <label>Airport Name</label>
                    <input type="text" placeholder="e.g. Indira Gandhi International" value={form.name} onChange={f('name')} required />
                  </div>
                  <div className="form-group">
                    <label>City</label>
                    <input type="text" placeholder="e.g. New Delhi" value={form.city} onChange={f('city')} required />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <input type="text" placeholder="Full address" value={form.address} onChange={f('address')} required />
                  </div>
                  <div className="form-group">
                    <label>Contact Number</label>
                    <input type="text" placeholder="Landline or mobile" value={form.contact_no} onChange={f('contact_no')} required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add Airport'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
