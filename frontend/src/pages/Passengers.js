// src/pages/Passengers.js
import React, { useEffect, useState } from 'react';
import { getPassengers, createPassenger, deletePassenger } from '../api';

const EMPTY_FORM = { name: '', address: '', contact_no: '' };

export default function Passengers() {
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch]         = useState('');

  const load = () => {
    setLoading(true);
    getPassengers()
      .then(setPassengers)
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
      await createPassenger(form);
      flash('Passenger registered successfully!');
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
    if (!window.confirm('Delete this passenger and all their reservations?')) return;
    try {
      await deletePassenger(id);
      flash('Passenger deleted.');
      load();
    } catch (e) {
      flash(e.response?.data?.error || e.message, true);
    }
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const filtered = passengers.filter(p => {
    const q = search.toLowerCase();
    return (
      (p.NAME ?? p.name ?? '').toLowerCase().includes(q) ||
      (p.CONTACT_NO ?? p.contact_no ?? '').includes(q)
    );
  });

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Passengers</div>
          <div className="page-subtitle">Register and manage passenger records</div>
        </div>
        <button className="btn btn-gold" onClick={() => setShowModal(true)}>+ Add Passenger</button>
      </div>

      <div className="page-body">
        {error   && <div className="error-banner">⚠ {error}</div>}
        {success && <div className="success-banner">✓ {success}</div>}

        <div style={{ marginBottom: 18 }}>
          <input
            type="text"
            placeholder="Search by name or contact…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 340, padding:'10px 14px', border:'1.5px solid #E8ECF2', borderRadius:10, fontSize:14, width:'100%' }}
          />
        </div>

        <div className="card">
          {loading ? (
            <div className="loading"><div className="spinner" /> Loading passengers…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Contact No</th>
                    <th>Address</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign:'center', color:'#8A97A8', padding:32 }}>No passengers found</td></tr>
                  ) : filtered.map(p => {
                    const id = p.PASSENGER_ID ?? p.passenger_id;
                    return (
                      <tr key={id}>
                        <td style={{ fontWeight:600 }}>#{id}</td>
                        <td style={{ fontWeight:500 }}>{p.NAME ?? p.name}</td>
                        <td>{p.CONTACT_NO ?? p.contact_no}</td>
                        <td style={{ color:'#5A6A7E', fontSize:13 }}>{p.ADDRESS ?? p.address}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(id)}>
                            Delete
                          </button>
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

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Register New Passenger</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid" style={{ gridTemplateColumns:'1fr' }}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" placeholder="e.g. Arjun Sharma" value={form.name} onChange={f('name')} required />
                  </div>
                  <div className="form-group">
                    <label>Contact Number</label>
                    <input type="text" placeholder="10-digit mobile number" value={form.contact_no} onChange={f('contact_no')} required />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <input type="text" placeholder="Full address" value={form.address} onChange={f('address')} required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Register Passenger'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
