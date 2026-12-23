import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/admin';

const apiClient = axios.create({ baseURL: API_BASE_URL });

export function setAuthToken(token) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

let unauthorizedHandler = null;
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export default apiClient;

// Config
export const getConfig = () => apiClient.get('/config').then((res) => res.data);

// Auth
export const login = (username, password) =>
  apiClient.post('/auth/login', { username, password }).then((res) => res.data);
export const getMe = () => apiClient.get('/auth/me').then((res) => res.data);

// Trips
export const getTripOptions = () => apiClient.get('/trips/options').then((res) => res.data);
export const listTrips = () => apiClient.get('/trips').then((res) => res.data);
export const getTrip = (id) => apiClient.get(`/trips/${id}`).then((res) => res.data);
export const createTrip = (data) => apiClient.post('/trips', data).then((res) => res.data);
export const updateTrip = (id, data) => apiClient.put(`/trips/${id}`, data).then((res) => res.data);

// Customers (Bill to)
export const listCustomers = () => apiClient.get('/customers').then((res) => res.data);
export const getCustomer = (id) => apiClient.get(`/customers/${id}`).then((res) => res.data);
export const createCustomer = (data) => apiClient.post('/customers', data).then((res) => res.data);
export const updateCustomer = (id, data) => apiClient.put(`/customers/${id}`, data).then((res) => res.data);
export const deleteCustomer = (id) => apiClient.delete(`/customers/${id}`).then((res) => res.data);

// Drivers
export const listDrivers = () => apiClient.get('/drivers').then((res) => res.data);
export const getDriver = (id) => apiClient.get(`/drivers/${id}`).then((res) => res.data);
export const createDriver = (data) => apiClient.post('/drivers', data).then((res) => res.data);
export const updateDriver = (id, data) => apiClient.put(`/drivers/${id}`, data).then((res) => res.data);
export const deleteDriver = (id) => apiClient.delete(`/drivers/${id}`).then((res) => res.data);

// Settings (business profile)
export const getSettings = () => apiClient.get('/settings').then((res) => res.data);
export const updateSettings = (data) => apiClient.put('/settings', data).then((res) => res.data);

// Rate cards / vehicles
export const listVehicles = () => apiClient.get('/rate-cards/vehicles').then((res) => res.data);
export const createVehicle = (data) => apiClient.post('/rate-cards/vehicles', data).then((res) => res.data);
export const updateVehicle = (id, data) => apiClient.put(`/rate-cards/vehicles/${id}`, data).then((res) => res.data);
export const listRateCards = (vehicleId) =>
  apiClient.get('/rate-cards', { params: vehicleId ? { vehicleId } : {} }).then((res) => res.data);
export const createRateCard = (data) => apiClient.post('/rate-cards', data).then((res) => res.data);
export const updateRateCard = (id, data) => apiClient.put(`/rate-cards/${id}`, data).then((res) => res.data);
export const deleteRateCard = (id) => apiClient.delete(`/rate-cards/${id}`).then((res) => res.data);

// Invoices
export const listInvoices = () => apiClient.get('/invoices').then((res) => res.data);
export const getInvoice = (id) => apiClient.get(`/invoices/${id}`).then((res) => res.data);
export const createInvoice = (data) => apiClient.post('/invoices', data).then((res) => res.data);
export const updateInvoice = (id, data) => apiClient.put(`/invoices/${id}`, data).then((res) => res.data);
export const updateInvoiceStatus = (id, status) =>
  apiClient.put(`/invoices/${id}/status`, { status }).then((res) => res.data);
export const deleteInvoice = (id) => apiClient.delete(`/invoices/${id}`).then((res) => res.data);
export const fetchInvoicePdf = (id) =>
  apiClient.get(`/invoices/${id}/pdf`, { responseType: 'blob' }).then((res) => res.data);

// AI
export const getTripSummary = (trip) => apiClient.post('/ai/trip-summary', trip).then((res) => res.data);
export const getAnomalyCheck = (trip) => apiClient.post('/ai/anomaly-check', trip).then((res) => res.data);
export const getExtraChargeSuggestions = (trip) => apiClient.post('/ai/extra-charges', trip).then((res) => res.data);

// Invoice payment
export const updatePaymentStatus = (id, data) =>
  apiClient.put(`/invoices/${id}/payment`, data).then((res) => res.data);

// Dashboard
export const getDashboardSummary = () => apiClient.get('/dashboard/summary').then((res) => res.data);
export const getPnl = (year) => apiClient.get('/dashboard/pnl', { params: { year } }).then((res) => res.data);

// Expenses
export const listExpenses = (params) => apiClient.get('/expenses', { params }).then((res) => res.data);
export const createExpense = (data) => apiClient.post('/expenses', data).then((res) => res.data);
export const updateExpense = (id, data) => apiClient.put(`/expenses/${id}`, data).then((res) => res.data);
export const deleteExpense = (id) => apiClient.delete(`/expenses/${id}`).then((res) => res.data);

// Driver car rent bills
export const listRentBills = (params) => apiClient.get('/driver-rent', { params }).then((res) => res.data);
export const getRentBill = (id) => apiClient.get(`/driver-rent/${id}`).then((res) => res.data);
export const createRentBill = (data) => apiClient.post('/driver-rent', data).then((res) => res.data);
export const updateRentBill = (id, data) => apiClient.put(`/driver-rent/${id}`, data).then((res) => res.data);
export const updateRentPayment = (id, data) =>
  apiClient.put(`/driver-rent/${id}/payment`, data).then((res) => res.data);
export const deleteRentBill = (id) => apiClient.delete(`/driver-rent/${id}`).then((res) => res.data);
export const fetchRentBillPdf = (id) =>
  apiClient.get(`/driver-rent/${id}/pdf`, { responseType: 'blob' }).then((res) => res.data);
export const getRentBillUpiQr = (id) => apiClient.get(`/driver-rent/${id}/upi-qr`).then((res) => res.data);

// Website pre-bookings (customers book at /book)
export const listBookings = () => apiClient.get('/bookings').then((res) => res.data);
export const updateBooking = (id, data) => apiClient.patch(`/bookings/${id}`, data).then((res) => res.data);
export const deleteBooking = (id) => apiClient.delete(`/bookings/${id}`).then((res) => res.data);
export const markAdvanceReceived = (id) => apiClient.post(`/bookings/${id}/advance-received`).then((res) => res.data);
export const refundAdvance = (id, note) => apiClient.post(`/bookings/${id}/refund`, { note }).then((res) => res.data);
