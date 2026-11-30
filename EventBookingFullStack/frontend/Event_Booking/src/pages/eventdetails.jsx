import { useState, useRef, useEffect } from 'react';
import {
  useParams,
  useNavigate,
  Link,
  useLocation
} from 'react-router-dom';
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaTag,
  FaTicketAlt,
  FaArrowLeft
} from 'react-icons/fa';
import styles from './eventdetails.module.css';

function EventDetails({ events = [], currentUser, onBook, onUpdate, onRefresh }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const booking = location.state?.booking;
  const isEdit = location.state?.isEdit === true;

  const [seats, setSeats] = useState(
    isEdit ? Number(booking?.seats || 1) : 1
  );
  const [submitting, setSubmitting] = useState(false);

  const noteRef = useRef(null);

  useEffect(() => {
    if (typeof onRefresh === 'function') {
      onRefresh();
    }
  }, [onRefresh]);

  const selectedEvent = events.find(
    (event) => String(event.id) === String(id)
  );

  const availableSeats = selectedEvent
    ? Number(selectedEvent.seatsLeft || 0) +
      (isEdit ? Number(booking?.seats || 0) : 0)
    : 0;

  if (isEdit && (!booking || String(booking.eventId) !== String(id))) {
    return (
      <div className={styles.eventPage}>
        <div className={styles.detailsCard}>
          <h3>Booking Details Not Found</h3>
          <p className="text-muted">Please select your booking again.</p>
          <button
            type="button"
            className={styles.bookButton}
            onClick={() => navigate('/dashboard/bookings')}
          >
            Back to My Bookings
          </button>
        </div>
      </div>
    );
  }

  if (!selectedEvent) {
    return (
      <div className={styles.eventPage}>
        <Link to="/dashboard/eventhub" className={styles.backButton}>
          <FaArrowLeft /> Back to Events
        </Link>

        <div className={styles.detailsCard}>
          <h3>Event Not Found</h3>
          <p className="text-muted mb-0">
            This event is unavailable or has been removed by an admin.
          </p>
        </div>
      </div>
    );
  }

  const handleBooking = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!currentUser) {
      navigate('/login');
      return;
    }

    const specialNote = noteRef.current?.value || '';

    try {
      setSubmitting(true);
      let ok = false;

      if (isEdit) {
        ok = await onUpdate(
          booking.id,
          selectedEvent.id,
          Number(seats),
          specialNote
        );
      } else {
        ok = await onBook(
          selectedEvent.id,
          Number(seats),
          specialNote
        );
      }

      if (ok !== false) {
        navigate('/dashboard/bookings');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.eventPage}>
      <Link to="/dashboard/eventhub" className={styles.backButton}>
        <FaArrowLeft /> Back to Events
      </Link>

      <div className={styles.pageHeading}>
        <span className={styles.eyebrow}>
          {isEdit ? 'MANAGE RESERVATION' : 'EVENT RESERVATION'}
        </span>
        <h2>{isEdit ? 'Edit Your Booking' : 'Event Details'}</h2>
        <p>
          {isEdit
            ? 'Update your event booking and seat selection.'
            : 'Explore the event and reserve your seats.'}
        </p>
      </div>

      <div className={styles.detailsGrid}>
        <div className={styles.detailsCard}>
          <div className={styles.cardHeader}>
            <div>
              {selectedEvent.category && (
                <span className={styles.categoryBadge}>
                  {selectedEvent.category}
                </span>
              )}
              <h3>{selectedEvent.title}</h3>
            </div>
          </div>

          <div className={styles.infoList}>
            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <FaCalendarAlt />
              </div>
              <div>
                <small>Event Date</small>
                <p>{selectedEvent.date}</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <FaMapMarkerAlt />
              </div>
              <div>
                <small>Location</small>
                <p>{selectedEvent.location || 'Venue TBA'}</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <FaTag />
              </div>
              <div>
                <small>Ticket Price</small>
                <p>₹{Number(selectedEvent.price || 0).toLocaleString('en-IN')} / seat</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <FaTicketAlt />
              </div>
              <div>
                <small>Available Seats</small>
                <p>{availableSeats}</p>
              </div>
            </div>
          </div>

          {availableSeats === 0 && (
            <div className={styles.soldOutMessage}>
              Sorry! This event is sold out.
            </div>
          )}
        </div>

        <div className={styles.bookingCard}>
          <div className={styles.bookingHeader}>
            <h4>{isEdit ? 'Update Your Tickets' : 'Book Your Tickets'}</h4>
            <p>
              {isEdit
                ? 'Change your seat selection.'
                : 'Complete the form to reserve your seats.'}
            </p>
          </div>

          {availableSeats > 0 ? (
            <form onSubmit={handleBooking}>
              <div className={styles.formGroup}>
                <label htmlFor="seats">Number of Seats</label>
                <input
                  id="seats"
                  type="number"
                  min="1"
                  max={availableSeats}
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                  required
                  className={styles.formInput}
                />
                <small>Up to {availableSeats} available seats can be booked.</small>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="specialNote">Special Note</label>
                <textarea
                  id="specialNote"
                  className={styles.formInput}
                  ref={noteRef}
                  defaultValue={booking?.specialNote || ''}
                  placeholder="Enter your special note..."
                  rows="4"
                />
              </div>

              <div className={styles.totalBox}>
                <span>Total Amount</span>
                <strong>
                  ₹{(Number(selectedEvent.price || 0) * Number(seats || 0)).toLocaleString('en-IN')}
                </strong>
              </div>

              <button
                type="submit"
                className={styles.bookButton}
                disabled={
                  submitting ||
                  !Number.isInteger(Number(seats)) ||
                  Number(seats) < 1 ||
                  Number(seats) > availableSeats
                }
              >
                {submitting
                  ? isEdit
                    ? 'Updating...'
                    : 'Confirming...'
                  : isEdit
                  ? 'Update Booking'
                  : 'Confirm Booking'}
              </button>
            </form>
          ) : (
            <p className={styles.unavailableText}>
              Booking is currently unavailable for this event.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventDetails;