import { useEffect, useState, useCallback } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  Alert,
  Badge,
  Modal,
  Nav,
} from 'react-bootstrap';
import api from '../services/api';
import styles from './AdminPage.module.css';

const DEFAULT_CATEGORIES = ['Tech', 'Music', 'Sports', 'Food'];

const CATEGORY_BADGE_COLORS = {
  Tech: 'primary',
  Music: 'info',
  Sports: 'success',
  Food: 'warning',
};

function isUserActive(u) {
  if (!u || typeof u !== 'object') return true;
  if (typeof u.isActive === 'boolean') return u.isActive;
  return String(u.status || 'active').toLowerCase() !== 'deactivated';
}

export default function AdminPage({ user, onLogout, onEventsChange, categories = DEFAULT_CATEGORIES, onCategoriesChange }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  // Add Event form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Tech');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [seatsLeft, setSeatsLeft] = useState('');

  // Update Event modal state
  const [editModal, setEditModal] = useState({
    show: false,
    id: null,
    title: '',
    category: 'Tech',
    date: '',
    location: '',
    price: '',
    seatsLeft: '',
  });

  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Event / Cancel Booking confirmation modal state
  const [confirmModal, setConfirmModal] = useState({
    show: false,
    type: null,
    id: null,
    label: '',
  });

  const [confirming, setConfirming] = useState(false);

  // Automatically hide success message after 2 seconds
  useEffect(() => {
    if (!statusMessage) return;

    const timer = setTimeout(() => {
      setStatusMessage('');
    }, 2000);

    return () => clearTimeout(timer);
  }, [statusMessage]);

  // Load admin dashboard data
  const loadAdminDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [eventsRes, bookingsRes, usersRes] = await Promise.all([
        api.get('/events'),
        api.get('/bookings'),
        api.get('/users'),
      ]);

      const eventsData = eventsRes.data;
      const bookingsData = bookingsRes.data;
      const usersData = usersRes.data;

      const nextEvents = Array.isArray(eventsData)
        ? eventsData
        : eventsData?.events || eventsData?.data || [];

      const nextBookings = Array.isArray(bookingsData)
        ? bookingsData
        : bookingsData?.bookings || bookingsData?.data || [];

      const apiUsers = Array.isArray(usersData)
        ? usersData
        : usersData?.users || usersData?.data || [];

      setEvents(nextEvents);
      setBookings(nextBookings);

      // Display every account, including the administrator account and its ID.
      const allUsers = apiUsers
        .filter((item) => item && typeof item === 'object' && item.email)
        .map((item) => {
          const active = typeof item.isActive === 'boolean'
            ? item.isActive
            : String(item.status || 'active').toLowerCase() !== 'deactivated';
          return {
            ...item,
            id: item.id ?? item._id ?? item.userId,
            name: item.name || item.fullName || item.userName || String(item.email).split('@')[0],
            role: item.role || 'user',
            status: active ? 'active' : 'deactivated',
            isActive: active,
          };
        });
      setUsers(allUsers);

      if (typeof onEventsChange === 'function') {
        onEventsChange();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to load admin data.'
      );
    } finally {
      setLoading(false);
    }
  }, [onEventsChange, user]);

  useEffect(() => {
    loadAdminDashboard();
  }, [loadAdminDashboard]);

  // Activate or deactivate a regular user. Admin accounts cannot be changed here.
  async function handleToggleUserStatus(targetUser) {
    if (!targetUser?.id || String(targetUser.role || '').toLowerCase() === 'admin') {
      return;
    }

    const nextIsActive = !isUserActive(targetUser);

    try {
      setError('');
      setStatusMessage('');
      const response = await api.patch(`/users/${targetUser.id}/status`, {
        isActive: nextIsActive,
      });
      const updatedUser = response.data?.user;

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          String(item.id) === String(targetUser.id)
            ? {
                ...item,
                ...(updatedUser || {}),
                isActive: nextIsActive,
                status: nextIsActive ? 'active' : 'deactivated',
              }
            : item
        )
      );

      setStatusMessage(
        `${targetUser.name || 'User'} ${nextIsActive ? 'activated' : 'deactivated'} successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Unable to update user status.'
      );
    }
  }

  // Create Event
  async function handleCreateEvent(e) {
    e.preventDefault();

    if (submitting) return;

    try {
      setSubmitting(true);
      setError('');
      setStatusMessage('');

      await api.post('/events', {
        title: title.trim(),
        category,
        date,
        location: location.trim() || 'Venue TBA',
        price: Number(price),
        seatsLeft: Number(seatsLeft),
      });

      setTitle('');
      setCategory('Tech');
      setDate('');
      setLocation('');
      setPrice('');
      setSeatsLeft('');

      setStatusMessage('Event added successfully.');

      await loadAdminDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to add event.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Open Update Event Modal
  function openEditModal(ev) {
    setEditModal({
      show: true,
      id: ev.id,
      title: ev.title || '',
      category: categories.includes(ev.category)
        ? ev.category
        : 'Tech',
      date: ev.date ? String(ev.date).slice(0, 10) : '',
      location: ev.location || '',
      price: ev.price ?? '',
      seatsLeft: ev.seatsLeft ?? '',
    });
  }

  // Close Update Event Modal
  function closeEditModal() {
    if (savingEdit) return;

    setEditModal({
      show: false,
      id: null,
      title: '',
      category: 'Tech',
      date: '',
      location: '',
      price: '',
      seatsLeft: '',
    });
  }

  // Update Event
  async function handleUpdateEvent(e) {
    e.preventDefault();

    if (!editModal.id || savingEdit) return;

    try {
      setSavingEdit(true);
      setError('');
      setStatusMessage('');

      await api.put(`/events/${editModal.id}`, {
        title: editModal.title.trim(),
        category: editModal.category,
        date: editModal.date,
        location: editModal.location.trim() || 'Venue TBA',
        price: Number(editModal.price),
        seatsLeft: Number(editModal.seatsLeft),
      });

      setStatusMessage('Event updated successfully.');

      setEditModal({
        show: false,
        id: null,
        title: '',
        category: 'Tech',
        date: '',
        location: '',
        price: '',
        seatsLeft: '',
      });

      await loadAdminDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to update event.'
      );
    } finally {
      setSavingEdit(false);
    }
  }

  // Open Delete Event Confirmation
  function openDeleteConfirm(ev) {
    setConfirmModal({
      show: true,
      type: 'delete',
      id: ev.id,
      label: ev.title || `Event #${ev.id}`,
    });
  }

  // Open Cancel Booking Confirmation
  function openCancelConfirm(booking) {
    setConfirmModal({
      show: true,
      type: 'cancel',
      id: booking.id,
      label: booking.eventTitle
        ? `${booking.eventTitle} (${booking.userEmail || 'booking'})`
        : `Booking #${booking.id}`,
    });
  }

  // Close Confirmation Modal
  function closeConfirmModal() {
    if (confirming) return;

    setConfirmModal({
      show: false,
      type: null,
      id: null,
      label: '',
    });
  }

  // Delete Event / Cancel Booking
  async function handleConfirmAction() {
    if (!confirmModal.id || !confirmModal.type || confirming) return;

    try {
      setConfirming(true);
      setError('');
      setStatusMessage('');

      if (confirmModal.type === 'delete') {
        await api.delete(`/events/${confirmModal.id}`);
        setStatusMessage('Event deleted successfully.');
      } else if (confirmModal.type === 'cancel') {
        await api.delete(`/bookings/admin/${confirmModal.id}`);
        setStatusMessage('Booking cancelled and seats restored.');
      }

      setConfirmModal({
        show: false,
        type: null,
        id: null,
        label: '',
      });

      await loadAdminDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          (confirmModal.type === 'delete'
            ? 'Failed to delete event.'
            : 'Failed to cancel booking.')
      );
    } finally {
      setConfirming(false);
    }
  }

  if (loading) {
    return (
      <Container fluid className={`${styles.adminShell} p-4`}>
        <p className="text-muted">Loading admin dashboard...</p>
      </Container>
    );
  }

  const activeBookings = bookings.filter(
    (b) => b.status !== 'cancelled'
  );

  const totalSeatsBooked = activeBookings.reduce(
    (sum, b) => sum + Number(b.seats || 0),
    0
  );

  const totalRevenue = activeBookings.reduce(
    (sum, b) => sum + Number(b.amount || 0),
    0
  );

  const isDelete = confirmModal.type === 'delete';

  const navClass = (tabName) =>
    `${styles.adminNavLink} ${
      activeTab === tabName ? styles.adminNavLinkActive : ''
    }`;

  return (
    <Container fluid className={`${styles.adminShell} p-0`}>
      <Row className="g-0">
        {/* Left Sidebar */}
        <Col md={3} lg={2} className={styles.adminSidebar}>
          <div className={styles.adminBrand}>EventHub Admin</div>

          <Nav className={`flex-column ${styles.adminNav}`}>
            <Nav.Link
              as="button"
              type="button"
              active={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={navClass('overview')}
            >
              Overview
            </Nav.Link>

            <Nav.Link
              as="button"
              type="button"
              active={activeTab === 'events'}
              onClick={() => setActiveTab('events')}
              className={navClass('events')}
            >
              Events
            </Nav.Link>

            <Nav.Link
              as="button"
              type="button"
              active={activeTab === 'bookings'}
              onClick={() => setActiveTab('bookings')}
              className={navClass('bookings')}
            >
              Bookings
            </Nav.Link>

            <Nav.Link
              as="button"
              type="button"
              active={activeTab === 'users'}
              onClick={() => setActiveTab('users')}
              className={navClass('users')}
            >
              Users
            </Nav.Link>

            <Nav.Link
              as="button"
              type="button"
              active={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
              className={navClass('settings')}
            >
              Settings
            </Nav.Link>
          </Nav>
        </Col>

        {/* Main Content */}
        <Col md={9} lg={10} className={styles.adminContent}>
          <div
            className={`${styles.adminTopbar} d-flex flex-wrap justify-content-between align-items-center gap-2`}
          >
            <div>
              <h5 className="mb-0 text-capitalize fw-bold">
                {activeTab}
              </h5>
              <small className="text-muted">
                Signed in as {String(user?.role || '').toLowerCase() === 'admin' ? 'Admin' : (user?.name || user?.email || 'User')}
              </small>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={loadAdminDashboard}
              >
                Refresh
              </Button>

              {typeof onLogout === 'function' && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={onLogout}
                >
                  Logout
                </Button>
              )}
            </div>
          </div>

          <div className={styles.adminMain}>
            {error && (
              <Alert
                variant="danger"
                dismissible
                onClose={() => setError('')}
              >
                {error}
              </Alert>
            )}

            {statusMessage && (
              <Alert
                variant="success"
                dismissible
                onClose={() => setStatusMessage('')}
              >
                {statusMessage}
              </Alert>
            )}

            {/* Overview View */}
            {activeTab === 'overview' && (
              <>
                <Row className="g-3 mb-4">
                  <Col sm={6} xl={3}>
                    <Card className={`${styles.adminCard} p-3`}>
                      <div className="text-muted small fw-semibold">
                        Total Events
                      </div>
                      <h3 className={styles.kpiValue}>
                        {events.length}
                      </h3>
                    </Card>
                  </Col>

                  <Col sm={6} xl={3}>
                    <Card className={`${styles.adminCard} p-3`}>
                      <div className="text-muted small fw-semibold">
                        Active Bookings
                      </div>
                      <h3 className={styles.kpiValue}>
                        {activeBookings.length}
                      </h3>
                    </Card>
                  </Col>

                  <Col sm={6} xl={3}>
                    <Card className={`${styles.adminCard} p-3`}>
                      <div className="text-muted small fw-semibold">
                        Registered Users
                      </div>
                      <h3 className={styles.kpiValue}>
                        {users.length}
                      </h3>
                    </Card>
                  </Col>

                  <Col sm={6} xl={3}>
                    <Card className={`${styles.adminCard} p-3`}>
                      <div className="text-muted small fw-semibold">
                        Active Revenue
                      </div>
                      <h3 className={styles.kpiValue}>
                        ₹{totalRevenue.toLocaleString('en-IN')}
                      </h3>
                    </Card>
                  </Col>
                </Row>

                <Row className="g-4">
                  <Col xl={6}>
                    <Card className={`${styles.adminCard} p-4 h-100`}>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0 fw-bold">
                          Events Snapshot
                        </h5>

                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setActiveTab('events')}
                        >
                          Manage Events
                        </Button>
                      </div>

                      {events.length === 0 ? (
                        <p className="text-muted mb-0">
                          No events available.
                        </p>
                      ) : (
                        <Table
                          responsive
                          hover
                          className="align-middle mb-0"
                        >
                          <thead className={styles.tableHead}>
                            <tr>
                              <th>Title</th>
                              <th>Date</th>
                              <th>Seats Left</th>
                            </tr>
                          </thead>

                          <tbody>
                            {events.slice(0, 5).map((ev) => (
                              <tr key={ev.id}>
                                <td className="fw-medium">
                                  {ev.title}
                                </td>
                                <td>{ev.date}</td>
                                <td>{ev.seatsLeft}</td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Card>
                  </Col>

                  <Col xl={6}>
                    <Card className={`${styles.adminCard} p-4 h-100`}>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0 fw-bold">
                          Recent Bookings
                        </h5>

                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setActiveTab('bookings')}
                        >
                          View Bookings
                        </Button>
                      </div>

                      {bookings.length === 0 ? (
                        <p className="text-muted mb-0">
                          No bookings yet.
                        </p>
                      ) : (
                        <Table
                          responsive
                          hover
                          className="align-middle mb-0"
                        >
                          <thead className={styles.tableHead}>
                            <tr>
                              <th>Event</th>
                              <th>User</th>
                              <th>Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            {bookings.slice(0, 5).map((b) => (
                              <tr key={b.id}>
                                <td className="fw-medium">
                                  {b.eventTitle}
                                </td>
                                <td>{b.userEmail}</td>
                                <td>
                                  <Badge
                                    bg={
                                      b.status === 'cancelled'
                                        ? 'secondary'
                                        : 'success'
                                    }
                                  >
                                    {b.status || 'confirmed'}
                                  </Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Card>
                  </Col>
                </Row>
              </>
            )}

            {/* Events View */}
            {activeTab === 'events' && (
              <>
                <Card className={`${styles.adminCard} p-4 mb-4`}>
                  <div className="mb-3">
                    <h5 className="mb-1 fw-bold">Add New Event</h5>
                    <small className="text-muted">
                      Publish a new event directly to the EventHub catalog.
                    </small>
                  </div>

                  <Form onSubmit={handleCreateEvent}>
                    <Row className="g-3">
                      <Col md={5}>
                        <Form.Group>
                          <Form.Label>Event Title</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="e.g., React Conf 2026"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>

                      <Col md={3}>
                        <Form.Group>
                          <Form.Label>Category</Form.Label>
                          <Form.Select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            required
                          >
                            {categories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>

                      <Col md={4}>
                        <Form.Group>
                          <Form.Label>Date</Form.Label>
                          <Form.Control
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>

                      <Col md={4}>
                        <Form.Group>
                          <Form.Label>Location</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="e.g., Chennai"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                          />
                        </Form.Group>
                      </Col>

                      <Col md={3}>
                        <Form.Group>
                          <Form.Label>Price (₹)</Form.Label>
                          <Form.Control
                            type="number"
                            min="0"
                            placeholder="500"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>

                      <Col md={3}>
                        <Form.Group>
                          <Form.Label>Available Seats</Form.Label>
                          <Form.Control
                            type="number"
                            min="1"
                            placeholder="50"
                            value={seatsLeft}
                            onChange={(e) => setSeatsLeft(e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>

                      <Col md={2} className="d-flex align-items-end">
                        <Button
                          type="submit"
                          variant="primary"
                          className="w-100"
                          disabled={submitting}
                        >
                          {submitting ? 'Adding...' : 'Add Event'}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card>

                <Card className={`${styles.adminCard} p-4`}>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div>
                      <h5 className="mb-1 fw-bold">
                        All Events ({events.length})
                      </h5>
                      <small className="text-muted">
                        Update event details or remove events that are no longer
                        needed.
                      </small>
                    </div>
                  </div>

                  {events.length === 0 ? (
                    <div className="text-center py-4 text-muted">
                      No events created yet. Use the form above to add an event.
                    </div>
                  ) : (
                    <Table
                      responsive
                      hover
                      className="align-middle mb-0"
                    >
                      <thead className={styles.tableHead}>
                        <tr>
                          <th>Event</th>
                          <th>Category</th>
                          <th>Date</th>
                          <th>Location</th>
                          <th>Price</th>
                          <th>Seats Left</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {events.map((ev) => {
                          const seatCount = Number(ev.seatsLeft ?? 0);
                          const badgeBg =
                            CATEGORY_BADGE_COLORS[ev.category] ||
                            'secondary';

                          return (
                            <tr key={ev.id}>
                              <td>
                                <div className="fw-semibold">
                                  {ev.title}
                                </div>
                                <small className="text-muted">
                                  ID: #{ev.id}
                                </small>
                              </td>

                              <td>
                                <Badge bg={badgeBg}>
                                  {ev.category || 'General'}
                                </Badge>
                              </td>

                              <td>{ev.date}</td>
                              <td>{ev.location || 'Venue TBA'}</td>

                              <td className="fw-medium">
                                ₹{Number(ev.price || 0).toLocaleString('en-IN')}
                              </td>

                              <td>
                                {seatCount === 0 ? (
                                  <Badge bg="danger">
                                    Sold Out (0)
                                  </Badge>
                                ) : seatCount <= 5 ? (
                                  <Badge bg="warning" text="dark">
                                    {seatCount} left
                                  </Badge>
                                ) : (
                                  <span className="fw-medium">
                                    {seatCount}
                                  </span>
                                )}
                              </td>

                              <td className="text-end">
                                <div className="d-inline-flex gap-2">
                                  <Button
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={() => openEditModal(ev)}
                                  >
                                    Update
                                  </Button>

                                  <Button
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={() => openDeleteConfirm(ev)}
                                  >
                                    Delete
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  )}
                </Card>
              </>
            )}

            {/* Bookings View */}
            {activeTab === 'bookings' && (
              <Card className={`${styles.adminCard} p-4`}>
                <div className="mb-3">
                  <h5 className="mb-1 fw-bold">
                    All Bookings ({bookings.length})
                  </h5>
                  <small className="text-muted">
                    Review customer reservations and cancel bookings when needed.
                  </small>
                </div>

                {bookings.length === 0 ? (
                  <p className="text-muted mb-0">No bookings yet.</p>
                ) : (
                  <Table
                    responsive
                    hover
                    className="align-middle mb-0"
                  >
                    <thead className={styles.tableHead}>
                      <tr>
                        <th>ID</th>
                        <th>User Email</th>
                        <th>Event</th>
                        <th>Seats</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Note</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {bookings.map((b) => {
                        const isCancelled = b.status === 'cancelled';

                        return (
                          <tr key={b.id}>
                            <td>#{b.id}</td>
                            <td>{b.userEmail}</td>
                            <td className="fw-medium">
                              {b.eventTitle}
                            </td>
                            <td>{b.seats}</td>
                            <td>
                              ₹{Number(b.amount || 0).toLocaleString('en-IN')}
                            </td>
                            <td>
                              <Badge
                                bg={isCancelled ? 'secondary' : 'success'}
                              >
                                {b.status || 'confirmed'}
                              </Badge>
                            </td>
                            <td>{b.specialNote || '-'}</td>
                            <td className="text-end">
                              {!isCancelled && (
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => openCancelConfirm(b)}
                                >
                                  Cancel Booking
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                )}
              </Card>
            )}

            {/* Category Settings */}
            {activeTab === 'settings' && (
              <Card className={`${styles.adminCard} p-4`}>
                <h5 className="fw-bold mb-1">Event Categories</h5>
                <p className="text-muted">Add categories here. They will be available in the event form and the home page category filter.</p>
                <Form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newCategory.trim() || addingCategory) return;
                  try {
                    setAddingCategory(true);
                    setError('');
                    const response = await api.post('/categories', { name: newCategory.trim() });
                    setStatusMessage(response.data?.message || 'Category added successfully.');
                    setNewCategory('');
                    if (onCategoriesChange) await onCategoriesChange();
                  } catch (err) {
                    setError(err.response?.data?.message || err.message || 'Unable to add category.');
                  } finally {
                    setAddingCategory(false);
                  }
                }}>
                  <Row className="g-2 align-items-end">
                    <Col md={8}>
                      <Form.Group>
                        <Form.Label>New Category</Form.Label>
                        <Form.Control value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="e.g. Education" required />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Button type="submit" disabled={addingCategory || !newCategory.trim()}>{addingCategory ? 'Adding...' : 'Add Category'}</Button>
                    </Col>
                  </Row>
                </Form>
                <hr />
                <h6 className="fw-semibold">Available Categories</h6>
                <div className="d-flex flex-wrap gap-2">
                  {categories.map((item) => <Badge bg="primary" key={item} className="p-2">{item}</Badge>)}
                </div>
              </Card>
            )}

            {/* Users View */}
            {activeTab === 'users' && (
              <Card className={`${styles.adminCard} p-4`}>
                <div className="mb-3">
                  <h5 className="mb-1 fw-bold">
                    Users ({users.length})
                  </h5>
                  <small className="text-muted">
                    Registered accounts in EventHub ({totalSeatsBooked} active
                    seats booked across platform).
                  </small>
                </div>

                {users.length === 0 ? (
                  <p className="text-muted mb-0">
                    No user records available yet.
                  </p>
                ) : (
                  <Table
                    responsive
                    hover
                    className="align-middle mb-0"
                  >
                    <thead className={styles.tableHead}>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {users.map((u) => {
                        const active = isUserActive(u);
                        const userKey = u.id ?? u.email;

                        return (
                          <tr key={userKey}>
                            <td>#{u.id ?? '-'}</td>
                            <td className="fw-medium">
                              {u.name || 'User'}
                            </td>
                            <td>{u.email}</td>

                            <td>
                              <Badge
                                bg={
                                  String(u.role || '').toLowerCase() === 'admin'
                                    ? 'primary'
                                    : 'secondary'
                                }
                              >
                                {u.role || 'user'}
                              </Badge>
                            </td>

                            <td>
                              <Badge bg={active ? 'success' : 'secondary'}>
                                {active ? 'Active' : 'Deactivated'}
                              </Badge>
                            </td>

                            <td>
                              {String(u.role || '').toLowerCase() !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant={active ? 'outline-danger' : 'outline-success'}
                                  onClick={() => handleToggleUserStatus(u)}
                                >
                                  {active ? 'Deactivate' : 'Activate'}
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                )}
              </Card>
            )}
          </div>
        </Col>
      </Row>

      {/* Update Event Modal */}
      <Modal show={editModal.show} onHide={closeEditModal} centered>
        <Modal.Header closeButton={!savingEdit}>
          <Modal.Title>Update Event</Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleUpdateEvent}>
          <Modal.Body>
            <Row className="g-3">
              <Col xs={12}>
                <Form.Group>
                  <Form.Label>Event Title</Form.Label>
                  <Form.Control
                    type="text"
                    value={editModal.title}
                    onChange={(e) =>
                      setEditModal((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    required
                  />
                </Form.Group>
              </Col>

              <Col sm={6}>
                <Form.Group>
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={editModal.category}
                    onChange={(e) =>
                      setEditModal((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col sm={6}>
                <Form.Group>
                  <Form.Label>Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={editModal.date}
                    onChange={(e) =>
                      setEditModal((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                    required
                  />
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Group>
                  <Form.Label>Location</Form.Label>
                  <Form.Control
                    type="text"
                    value={editModal.location}
                    onChange={(e) =>
                      setEditModal((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                  />
                </Form.Group>
              </Col>

              <Col sm={6}>
                <Form.Group>
                  <Form.Label>Price (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    value={editModal.price}
                    onChange={(e) =>
                      setEditModal((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    required
                  />
                </Form.Group>
              </Col>

              <Col sm={6}>
                <Form.Group>
                  <Form.Label>Available Seats</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    value={editModal.seatsLeft}
                    onChange={(e) =>
                      setEditModal((prev) => ({
                        ...prev,
                        seatsLeft: e.target.value,
                      }))
                    }
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={closeEditModal}
              disabled={savingEdit}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="primary"
              disabled={savingEdit}
            >
              {savingEdit ? 'Updating...' : 'Update Event'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Confirmation Popup for Delete Event & Cancel Booking */}
      <Modal show={confirmModal.show} onHide={closeConfirmModal} centered>
        <Modal.Header closeButton={!confirming}>
          <Modal.Title>
            {isDelete
              ? 'Confirm Event Deletion'
              : 'Confirm Booking Cancellation'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {isDelete ? (
            <>
              Are you sure you want to delete{' '}
              <strong>{confirmModal.label}</strong>? This action cannot be
              undone.
            </>
          ) : (
            <>
              Are you sure you want to cancel the booking for{' '}
              <strong>{confirmModal.label}</strong>? Booked seats will be
              restored.
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={closeConfirmModal}
            disabled={confirming}
          >
            No, Keep It
          </Button>

          <Button
            variant="danger"
            onClick={handleConfirmAction}
            disabled={confirming}
          >
            {confirming
              ? isDelete
                ? 'Deleting...'
                : 'Cancelling...'
              : isDelete
                ? 'Yes, Delete Event'
                : 'Yes, Cancel Booking'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}