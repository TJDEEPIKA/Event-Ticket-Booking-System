import axios from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('evently_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function messageFor(error) {
  if (!error.response && (error.code === 'ERR_NETWORK' || error.request)) {
    return 'Cannot reach the server. Make sure the backend is running and connected to MongoDB.';
  }
  return error.response?.data?.error || error.response?.data?.errors?.[0]?.message || 'Something went wrong. Please try again.';
}

async function call(request) {
  try {
    const response = await request;
    return response.data;
  } catch (error) {
    error.message = messageFor(error);
    throw error;
  }
}

export async function getEvents(params) { return (await call(http.get('/events', { params }))).events; }
export async function getEvent(id) { return (await call(http.get(`/events/${id}`))).event; }
export async function searchEvents(params) { return (await call(http.get('/events/search', { params }))).events; }
export async function registerAccount(data) { return call(http.post('/auth/register', data)); }
export async function loginAccount(data) { return call(http.post('/auth/login', data)); }
export async function adminLoginAccount(data) { return call(http.post('/auth/admin/login', data)); }
export async function getMyBookings() { return (await call(http.get('/bookings/me'))).bookings; }
export async function bookEvent(id, tickets) { return call(http.post(`/events/${id}/book`, { tickets })); }
export async function cancelBooking(id) { return call(http.post(`/bookings/${id}/cancel`)); }
export async function createEvent(data) { return call(http.post('/events', data)); }
export async function updateEvent(id, data) { return call(http.put(`/events/${id}`, data)); }
export async function deleteEvent(id) { return call(http.delete(`/events/${id}`)); }
export async function addSeats(id, seats) { return call(http.post(`/events/${id}/add-seats`, { seats })); }
export async function getAdminBookings() { return (await call(http.get('/admin/bookings'))).bookings; }
