import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import TripForm from './pages/TripForm.jsx';
import RateCards from './pages/RateCards.jsx';
import Customers from './pages/Customers.jsx';
import Settings from './pages/Settings.jsx';
import InvoicePreview from './pages/InvoicePreview.jsx';
import InvoiceHistory from './pages/InvoiceHistory.jsx';
import EditInvoice from './pages/EditInvoice.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProfitLoss from './pages/ProfitLoss.jsx';
import Expenses from './pages/Expenses.jsx';
import Trips from './pages/Trips.jsx';
import Drivers from './pages/Drivers.jsx';
import CustomerDetail from './pages/CustomerDetail.jsx';
import DriverRentBills from './pages/DriverRentBills.jsx';
import DriverRentForm from './pages/DriverRentForm.jsx';
import DriverRentView from './pages/DriverRentView.jsx';
import Bookings from './pages/Bookings.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="new-trip" element={<TripForm />} />
        <Route path="rate-cards" element={<RateCards />} />
        <Route path="customers" element={<Customers />} />
        <Route path="settings" element={<Settings />} />
        <Route path="invoices" element={<InvoiceHistory />} />
        <Route path="invoices/:id" element={<InvoicePreview />} />
        <Route path="invoices/:id/edit" element={<EditInvoice />} />
        <Route path="pnl" element={<ProfitLoss />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="trips" element={<Trips />} />
        <Route path="drivers" element={<Drivers />} />
        <Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="driver-rent" element={<DriverRentBills />} />
        <Route path="driver-rent/new" element={<DriverRentForm />} />
        <Route path="driver-rent/:id" element={<DriverRentView />} />
        <Route path="driver-rent/:id/edit" element={<DriverRentForm />} />
        <Route path="bookings" element={<Bookings />} />
      </Route>
    </Routes>
  );
}
