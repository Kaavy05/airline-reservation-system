// src/pages/Planes.js
import React, { useEffect, useState } from 'react';
import { getPlanes, createPlane, deletePlane } from '../api';

const EMPTY_FORM = { license_no: '', model_type: '', manufacturer: '', capacity: '' };

export default function Planes() {
  const [planes, setPlanes]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getPlanes()
      .then(setPlanes)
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
      await createPlane(form);
      flash('Aircraft added successfully!');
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
    if (!window.confirm('Delete this aircraft?')) return;
    try {
      await deletePlane(id);
      flash('Aircraft deleted.');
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
          <div className="page-title">Aircraft Fleet</div>
          <div className="page-subtitle">Manage planes owned by ABC Airlines</div>
        </div>
        <button className="btn btn-gold" onClick={() => setShowModal(true)}>+ Add Aircraft</button>
      </div>

      <div className="page-body">
        {error   && <div className="error-banner">⚠ {error}</div>}
        {success && <div className="success-banner">✓ {success}</div>}

        <div className="card">
          {loading ? (
            <div className="loading"><div className="spinner" /> Loading fleet…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>License No</th>
                    <th>Model</th>
                    <th>Manufacturer</th>
                    <th>Capacity</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {planes.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign:'center', color:'#8A97A8', padding:32 }}>No aircraft registered</td></tr>
                  ) : planes.map(p => {
                    const id = p.PLANE_ID ?? p.plane_id;
                    return (
                      <tr key={id}>
                        <td style={{ fontWeight:600 }}>#{id}</td>
                        <td>
                          <span style={{ fontFamily:'monospace', background:'#F0F4FA', padding:'3px 8px', borderRadius:6, fontWeight:600 }}>
                            {p.LICENSE_NO ?? p.license_no}
                          </span>
                        </td>
                        <td style={{ fontWeight:500 }}>{p.MODEL_TYPE ?? p.model_type}</td>
                        <td>{p.MANUFACTURER ?? p.manufacturer}</td>
                        <td>
                          <span style={{ background:'#EFF6FF', color:'#1D4ED8', padding:'3px 10px', borderRadius:99, fontSize:12, fontWeight:600 }}>
                            {p.CAPACITY ?? p.capacity} seats
                          </span>
                        </td>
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
              <span className="modal-title">Add New Aircraft</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>License Number</label>
                    <input type="text" placeholder="e.g. VT-ABC5" value={form.license_no} onChange={f('license_no')} required />
                  </div>
                  <div className="form-group">
                    <label>Model Type</label>
                    <input type="text" placeholder="e.g. Boeing 737-800" value={form.model_type} onChange={f('model_type')} required />
                  </div>
                  <div className="form-group">
                    <label>Manufacturer</label>
                    <input type="text" placeholder="e.g. Boeing / Airbus" value={form.manufacturer} onChange={f('manufacturer')} required />
                  </div>
                  <div className="form-group">
                    <label>Seating Capacity</label>
                    <input type="number" placeholder="e.g. 180" value={form.capacity} onChange={f('capacity')} min="1" required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add Aircraft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
