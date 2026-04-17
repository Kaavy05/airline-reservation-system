// src/api/index.js
// All backend API calls are here. This keeps components clean.

import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // proxied to http://localhost:5000/api in dev
  timeout: 10000,
});

// ── Dashboard ───────────────────────────────────────────────
export const getDashboardStats  = () => api.get('/dashboard/stats').then(r => r.data);
export const getRecentBookings  = () => api.get('/dashboard/recent').then(r => r.data);

// ── Airports ─────────────────────────────────────────────────
export const getAirports    = () => api.get('/airports').then(r => r.data);
export const createAirport  = (data) => api.post('/airports', data).then(r => r.data);
export const deleteAirport  = (id) => api.delete(`/airports/${id}`).then(r => r.data);

// ── Planes ───────────────────────────────────────────────────
export const getPlanes      = () => api.get('/planes').then(r => r.data);
export const createPlane    = (data) => api.post('/planes', data).then(r => r.data);
export const deletePlane    = (id) => api.delete(`/planes/${id}`).then(r => r.data);

// ── Passengers ───────────────────────────────────────────────
export const getPassengers  = () => api.get('/passengers').then(r => r.data);
export const getPassenger   = (id) => api.get(`/passengers/${id}`).then(r => r.data);
export const createPassenger = (data) => api.post('/passengers', data).then(r => r.data);
export const deletePassenger = (id) => api.delete(`/passengers/${id}`).then(r => r.data);

// ── Flights ──────────────────────────────────────────────────
export const getFlights     = () => api.get('/flights').then(r => r.data);
export const searchFlights  = (params) => api.get('/flights/search', { params }).then(r => r.data);
export const getFlight      = (id) => api.get(`/flights/${id}`).then(r => r.data);
export const createFlight   = (data) => api.post('/flights', data).then(r => r.data);
export const deleteFlight   = (id) => api.delete(`/flights/${id}`).then(r => r.data);

// ── Reservations ─────────────────────────────────────────────
export const getReservations  = () => api.get('/reservations').then(r => r.data);
export const getReservation   = (id) => api.get(`/reservations/${id}`).then(r => r.data);
export const createReservation = (data) => api.post('/reservations', data).then(r => r.data);
export const cancelReservation = (id) => api.patch(`/reservations/${id}/cancel`).then(r => r.data);
export const updateResStatus  = (id, status) => api.patch(`/reservations/${id}/status`, { status }).then(r => r.data);
export const deleteReservation = (id) => api.delete(`/reservations/${id}`).then(r => r.data);

// ── Employees ────────────────────────────────────────────────
export const getEmployees   = () => api.get('/employees').then(r => r.data);
export const createEmployee = (data) => api.post('/employees', data).then(r => r.data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`).then(r => r.data);

// ── Staff ─────────────────────────────────────────────────────
export const getStaff       = () => api.get('/staff').then(r => r.data);
export const createStaff    = (data) => api.post('/staff', data).then(r => r.data);
export const deleteStaff    = (id) => api.delete(`/staff/${id}`).then(r => r.data);
