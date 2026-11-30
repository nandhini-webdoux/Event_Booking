import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import api from './services/api';
import DashboardLayout from './layouts/dashboardlayout';

import Home from './pages/home';
import Login from './pages/login';
import Signup from './pages/signup';
import EventDetails from './pages/eventdetails';
import AdminPage from './pages/AdminPage';

import Overview from './pages/dashboard/overview';
import MyBooking from './pages/dashboard/mybooking';
import Profile from './pages/dashboard/profile';

import ProtectedRoute from './components/protectedroute';
import ApiTest from './ApiTest';
import './App.css';

function isAdminUser(user) {
  return String(user?.role || '').trim().toLowerCase() === 'admin';
}

function App() {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['Tech', 'Music', 'Sports', 'Food']);
  const [loadingData, setLoadingData] = useState(false);

  // Restore logged-in user from express-session on startup
  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      const user = res.data?.user || res.data || null;
      setCurrentUser(user && (user.id || user.email) ? { ...user, role: String(user.role || 'user').trim().toLowerCase() } : null);
    } catch {
      setCurrentUser(null);
    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  // Fetch categories managed by the admin
  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories');
      const list = res.data?.categories || [];
      if (Array.isArray(list) && list.length) setCategories(list);
    } catch (err) {
      console.error('Failed to fetch categories:', err.message);
    }
  }, []);

  // Fetch events from backend
 
// Fetch events from backend
const fetchEvents = useCallback(async () => {
  try {
    const res = await api.get('/events');

    console.log("Events API response:", res.data);

    const data = res.data;
    const eventList = Array.isArray(data)
      ? data
      : data.events || [];

    console.log("Events received:", eventList);

    setEvents(eventList);
  } catch (err) {
    console.error("Events API error:", err);
  }
}, []);


  // Fetch current user's bookings from backend
  const fetchUserBookings = useCallback(async () => {
    if (!currentUser || isAdminUser(currentUser)) {
      setBookings([]);
      return;
    }
    try {
      const res = await api.get('/bookings/my');
      const data = res.data;
      setBookings(Array.isArray(data) ? data : data.bookings || []);
    } catch (err) {
      console.error('Failed to fetch bookings:', err.message);
    }
  }, [currentUser]);

  useEffect(() => {
    setLoadingData(true);
    const tasks = [fetchEvents(), fetchCategories()];
    if (currentUser && !isAdminUser(currentUser)) {
      tasks.push(fetchUserBookings());
    } else {
      setBookings([]);
    }
    Promise.all(tasks).finally(() => setLoadingData(false));
  }, [currentUser, fetchEvents, fetchUserBookings, fetchCategories]);

  // Filter Events
  const filteredEvents = events.filter((event) => {
    const matchesSearch = (event.title || '')
      .toLowerCase()
      .includes(searchText.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' || event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Login via backend session
  const handleLogin = async (email, password) => {
    try {
      const res = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      const rawUser = res.data?.user || res.data;
      const loggedUser = { ...rawUser, role: String(rawUser?.role || 'user').trim().toLowerCase() };
      setCurrentUser(loggedUser);
      return { ok: true, user: loggedUser };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Login failed.';
      console.error('Login error:', message);
      return { ok: false, message };
    }
  };

  // Signup via backend
  const handleSignup = async (newUser) => {
  try {
    await api.post('/auth/signup', newUser);
    return true;
  } catch (err) {
    console.error('Signup error:', err);
    const message =
      err?.response?.data?.message ||
      (err?.message === 'Network Error'
        ? 'Network error: Unable to reach the server. Check if the backend is running.'
        : err?.message) ||
      'Could not create account. Please try again.';
    throw new Error(message);
  }
};

  // Simple 1-seat booking
  const handleBook = async (eventId) => {
    try {
      await api.post('/bookings', {
        eventId,
        seats: 1,
        specialNote: '',
      });
      await Promise.all([fetchEvents(), fetchUserBookings()]);
    } catch (err) {
      alert(err.message || 'Booking failed');
    }
  };

  // Event details booking
  const handleEventBooking = async (eventId, seats, specialNote = '') => {
    try {
      await api.post('/bookings', {
        eventId,
        seats: Number(seats),
        specialNote,
      });
      await Promise.all([fetchEvents(), fetchUserBookings()]);
      return true;
    } catch (err) {
      alert(err.message || 'Could not complete booking');
      return false;
    }
  };

  // Update Existing Booking
  const handleUpdateBooking = async (
    bookingId,
    eventId,
    newSeats,
    specialNote = ''
  ) => {
    try {
      await api.put(`/bookings/${bookingId}`, {
        seats: Number(newSeats),
        specialNote,
      });
      await Promise.all([fetchEvents(), fetchUserBookings()]);
      alert('Booking updated successfully!');
      return true;
    } catch (err) {
      alert(err.message || 'Failed to update booking');
      return false;
    }
  };

  // Cancel Booking
  const handleCancelBooking = async (bookingId) => {
    try {
      await api.delete(`/bookings/${bookingId}`);
      await Promise.all([fetchEvents(), fetchUserBookings()]);
    } catch (err) {
      alert(err.message || 'Failed to cancel booking');
    }
  };

  // Update Profile
  const handleUpdateProfile = async (updatedData) => {
    try {
      const res = await api.put('/users/profile', updatedData);
      const updatedUser = res.data.user || { ...currentUser, ...updatedData };
      setCurrentUser(updatedUser);
    } catch (err) {
      alert(err.message || 'Failed to update profile');
    }
  };

  // Change Password
  const handlePasswordChange = async (newPassword) => {
    try {
      await api.put('/users/password', { password: newPassword });
      alert('Password updated successfully!');
    } catch (err) {
      alert(err.message || 'Failed to update password');
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network/session errors on logout
    } finally {
      setCurrentUser(null);
      setBookings([]);
      navigate('/login');
    }
  };

  const totalBookings = bookings.filter((b) => b.status !== 'cancelled').length;

  if (checkingSession) {
    return <div className="p-4 text-muted">Checking session...</div>;
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          currentUser ? (
            <Navigate
              to={isAdminUser(currentUser) ? '/admin' : '/dashboard'}
              replace
            />
          ) : (
            <Login
              currentUser={currentUser}
              onLogin={handleLogin}
            />
          )
        }
      />

      <Route
        path="/signup"
        element={
          <Signup
            onSignup={handleSignup}
          />
        }
      />

      {/* First Page */}
      <Route
        path="/"
        element={
          currentUser ? (
            <Navigate
              to={isAdminUser(currentUser) ? '/admin' : '/dashboard'}
              replace
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Standalone Admin Route */}
      <Route
        path="/admin"
        element={
          isAdminUser(currentUser) ? (
            <AdminPage
              user={currentUser}
              onLogout={handleLogout}
              onEventsChange={fetchEvents}
              categories={categories}
              onCategoriesChange={fetchCategories}
            />
          ) : (
            <Navigate to={currentUser ? '/dashboard' : '/login'} replace />
          )
        }
      />

      {/* Protected User Routes */}
      <Route element={<ProtectedRoute currentUser={currentUser} />}>
        <Route
          path="/dashboard"
          element={
            isAdminUser(currentUser) ? (
              <Navigate to="/admin" replace />
            ) : (
              <DashboardLayout
                currentUser={currentUser}
                onLogout={handleLogout}
                searchText={searchText}
                onSearchChange={setSearchText}
                totalBookings={totalBookings}
              />
            )
          }
        >
          {/* Dashboard Overview */}
          <Route
            index
            element={
              <Overview
                currentUser={currentUser}
                bookings={bookings}
                loading={loadingData}
                onRefresh={fetchUserBookings}
              />
            }
          />

          {/* My Bookings */}
          <Route
            path="bookings"
            element={
              <MyBooking
                bookings={bookings}
                onCancel={handleCancelBooking}
                onRefresh={fetchUserBookings}
              />
            }
          />

          {/* My Profile */}
          <Route
            path="profile"
            element={
              <Profile
                currentUser={currentUser}
                onUpdateProfile={handleUpdateProfile}
                onPasswordChange={handlePasswordChange}
              />
            }
          />

          {/* EventHub */}
          <Route
            path="eventhub"
            element={
              <Home
                searchText={searchText}
                onSearchChange={setSearchText}
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                filteredEvents={filteredEvents}
                handleBook={handleBook}
                onRefresh={fetchEvents}
              />
            }
          />

          {/* Event Details and Edit Booking */}
          <Route
            path="events/:id"
            element={
              <EventDetails
                events={events}
                currentUser={currentUser}
                onBook={handleEventBooking}
                onUpdate={handleUpdateBooking}
                onRefresh={fetchEvents}
              />
            }
          />
        </Route>
      </Route>

      {/* Temporary API Testing */}
      <Route path="/api-test" element={<ApiTest />} />

      {/* Invalid URL */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;