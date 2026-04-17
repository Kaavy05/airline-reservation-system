// src/pages/Employees.js
import React, { useEffect, useState } from 'react';
import { getEmployees, createEmployee, deleteEmployee, getAirports } from '../api';

const EMPTY_FORM = { name: '', designation: '', address: '', contact_no: '', airport_id: '' };

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [airports, setAirports]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getEmployees(), getAirports()])
      .then(([e, a]) => { setEmployees(e); setAirports(a); })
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
      await createEmployee(form);
      flash('Employee added successfully!');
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
    if (!window.confirm('Delete this employee?')) return;
    try {
      await deleteEmployee(id);
      flash('Employee deleted.');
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
          <div className="page-title">Employees</div>
          <div className="page-subtitle">Airport management staff</div>
        </div>
        <button className="btn btn-gold" onClick={() => setShowModal(true)}>+ Add Employee</button>
      </div>

      <div className="page-body">
        {error   && <div className="error-banner">⚠ {error}</div>}
        {success && <div className="success-banner">✓ {success}</div>}

        <div className="card">
          {loading ? (
            <div className="loading"><div className="spinner" /> Loading employees…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Name</th><th>Designation</th>
                    <th>Airport</th><th>City</th><th>Contact</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign:'center', color:'#8A97A8', padding:32 }}>No employees found</td></tr>
                  ) : employees.map(e => {
                    const id = e.EMPLOYEE_ID ?? e.employee_id;
                    return (
                      <tr key={id}>
                        <td style={{ fontWeight:600 }}>#{id}</td>
                        <td style={{ fontWeight:500 }}>{e.NAME ?? e.name}</td>
                        <td>{e.DESIGNATION ?? e.designation}</td>
                        <td style={{ fontSize:13 }}>{e.AIRPORT_NAME ?? e.airport_name}</td>
                        <td style={{ fontSize:13, color:'#5A6A7E' }}>{e.CITY ?? e.city}</td>
                        <td style={{ fontSize:13, color:'#5A6A7E' }}>{e.CONTACT_NO ?? e.contact_no}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(id)}>Delete</button>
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
              <span className="modal-title">Add New Employee</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" placeholder="Employee name" value={form.name} onChange={f('name')} required />
                  </div>
                  <div className="form-group">
                    <label>Designation</label>
                    <input type="text" placeholder="e.g. Airport Director" value={form.designation} onChange={f('designation')} required />
                  </div>
                  <div className="form-group">
                    <label>Contact Number</label>
                    <input type="text" placeholder="Mobile number" value={form.contact_no} onChange={f('contact_no')} required />
                  </div>
                  <div className="form-group">
                    <label>Manages Airport</label>
                    <select value={form.airport_id} onChange={f('airport_id')} required>
                      <option value="">Select airport…</option>
                      {airports.map(a => (
                        <option key={a.AIRPORT_ID ?? a.airport_id} value={a.AIRPORT_ID ?? a.airport_id}>
                          {a.NAME ?? a.name} ({a.CITY ?? a.city})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label>Address</label>
                    <input type="text" placeholder="Residential address" value={form.address} onChange={f('address')} required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
