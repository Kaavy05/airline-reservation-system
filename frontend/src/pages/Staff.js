// src/pages/Staff.js
import React, { useEffect, useState } from 'react';
import { getStaff, createStaff, deleteStaff } from '../api';

const EMPTY_FORM = { name: '', designation: '', contact_no: '' };

export default function Staff() {
  const [staff, setStaff]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getStaff()
      .then(setStaff)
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
      await createStaff(form);
      flash('Staff member added successfully!');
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
    if (!window.confirm('Delete this staff member?')) return;
    try {
      await deleteStaff(id);
      flash('Staff member deleted.');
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
          <div className="page-title">Airline Staff</div>
          <div className="page-subtitle">Booking agents and customer service staff</div>
        </div>
        <button className="btn btn-gold" onClick={() => setShowModal(true)}>+ Add Staff</button>
      </div>

      <div className="page-body">
        {error   && <div className="error-banner">⚠ {error}</div>}
        {success && <div className="success-banner">✓ {success}</div>}

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:18 }}>
          {loading ? (
            <div className="loading"><div className="spinner" /> Loading staff…</div>
          ) : staff.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎧</div>
              <p>No staff members added yet.</p>
            </div>
          ) : staff.map(s => {
            const id = s.STAFF_ID ?? s.staff_id;
            return (
              <div className="card" key={id} style={{ padding:20 }}>
                <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:14 }}>
                  <div style={{
                    width:48, height:48, borderRadius:'50%',
                    background:'linear-gradient(135deg,#0A1628,#1A3060)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:20, flexShrink:0
                  }}>🎧</div>
                  <div>
                    <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16 }}>
                      {s.NAME ?? s.name}
                    </div>
                    <div style={{ fontSize:13, color:'#5A6A7E' }}>
                      {s.DESIGNATION ?? s.designation}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize:13, color:'#5A6A7E', marginBottom:14 }}>
                  📞 {s.CONTACT_NO ?? s.contact_no}
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(id)}>
                  Remove Staff
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Add Staff Member</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid" style={{ gridTemplateColumns:'1fr' }}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" placeholder="Staff member's name" value={form.name} onChange={f('name')} required />
                  </div>
                  <div className="form-group">
                    <label>Designation</label>
                    <input type="text" placeholder="e.g. Booking Agent" value={form.designation} onChange={f('designation')} required />
                  </div>
                  <div className="form-group">
                    <label>Contact Number</label>
                    <input type="text" placeholder="Mobile number" value={form.contact_no} onChange={f('contact_no')} required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add Staff Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
