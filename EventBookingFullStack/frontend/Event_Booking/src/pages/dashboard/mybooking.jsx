import { useState, useEffect } from 'react';
import { Table, Button, Modal, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import styles from './mybooking.module.css';

function MyBooking({ bookings = [], onCancel, onRefresh }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (typeof onRefresh === 'function') {
      onRefresh();
    }
  }, [onRefresh]);

  const handleCancelClick = (bookingId) => {
    setSelectedBookingId(bookingId);
    setShowConfirm(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBookingId || cancelling) return;
    try {
      setCancelling(true);
      await onCancel(selectedBookingId);
    } finally {
      setCancelling(false);
      setShowConfirm(false);
      setSelectedBookingId(null);
    }
  };

  const handleClose = () => {
    setShowConfirm(false);
    setSelectedBookingId(null);
  };

  const handleEditClick = (booking) => {
    navigate(`/dashboard/events/${booking.eventId}`, {
      state: {
        booking,
        isEdit: true
      }
    });
  };

  const formatBookedTime = (bookedAt) => {
    if (!bookedAt) return '-';
    const parsed = new Date(bookedAt);
    return Number.isNaN(parsed.getTime()) ? bookedAt : parsed.toLocaleString();
  };

  return (
    <div className={styles.bookingPage}>
      <div className={styles.pageHeading}>
        <div>
          <span className={styles.eyebrow}>RESERVATIONS</span>
          <h2>My Bookings</h2>
          <p>View, update seat counts, or cancel your event reservations.</p>
        </div>
      </div>

      <div className={styles.bookingCard}>
        {bookings.length === 0 ? (
          <div className={styles.emptyState}>
            <h4>No Bookings Yet!</h4>
            <p>
              You haven&apos;t booked any events yet.
              Explore events and book your favourite one.
            </p>
            <Link
              to="/dashboard/eventhub"
              className={styles.browseButton}
            >
              Browse Events <FaArrowRight />
            </Link>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <Table responsive hover className={styles.bookingTable}>
              <thead>
                <tr>
                  <th>EVENT</th>
                  <th>DATE</th>
                  <th>SEATS</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                  <th>BOOKED TIME</th>
                  <th className="text-end">ACTION</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => {
                  const isCancelled = booking.status === 'cancelled';

                  return (
                    <tr key={booking.id}>
                      <td className={styles.eventName}>
                        <span>{booking.eventTitle}</span>
                      </td>

                      <td>{booking.date || booking.eventDate || '-'}</td>

                      <td>
                        <span className={styles.seatBadge}>
                          {booking.seats}
                        </span>
                      </td>

                      <td className={styles.amount}>
                        ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
                      </td>

                      <td>
                        <Badge bg={isCancelled ? 'secondary' : 'success'}>
                          {booking.status || 'confirmed'}
                        </Badge>
                      </td>

                      <td>{formatBookedTime(booking.bookedAt)}</td>

                      <td className="text-end">
                        {isCancelled ? (
                          <span className="text-muted">Cancelled</span>
                        ) : (
                          <div className={styles.actionButtons}>
                            <Button
                              className={styles.editButton}
                              onClick={() => handleEditClick(booking)}
                            >
                              Edit
                            </Button>

                            <Button
                              variant="outline-danger"
                              size="sm"
                              className={styles.cancelButton}
                              onClick={() => handleCancelClick(booking.id)}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        )}
      </div>

      <Modal show={showConfirm} onHide={handleClose} centered>
        <Modal.Header closeButton className={styles.modalHeader}>
          <Modal.Title>Cancel Booking</Modal.Title>
        </Modal.Header>

        <Modal.Body className={styles.modalBody}>
          <p className="mb-1 fw-medium">
            Are you sure you want to cancel this booking?
          </p>
          <small className="text-muted">This action cannot be undone.</small>
        </Modal.Body>

        <Modal.Footer className={styles.modalFooter}>
          <Button variant="outline-secondary" onClick={handleClose} disabled={cancelling}>
            Keep Booking
          </Button>

          <Button
            variant="danger"
            onClick={handleConfirmCancel}
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default MyBooking;