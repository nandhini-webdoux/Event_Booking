import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FaTicketAlt,
  FaUsers,
  FaRupeeSign,
  FaArrowRight,
  FaCalendarAlt
} from 'react-icons/fa';

import './overview.css';

function Overview({ currentUser, bookings = [], onRefresh }) {
  useEffect(() => {
    if (typeof onRefresh === 'function') {
      onRefresh();
    }
  }, [onRefresh]);

  const activeBookings = bookings.filter(
    (booking) => booking.status !== 'cancelled'
  );

  const totalBookings = activeBookings.length;

  const totalSeats = activeBookings.reduce(
    (total, booking) => total + Number(booking.seats || 0),
    0
  );

  const totalAmount = activeBookings.reduce(
    (total, booking) => total + Number(booking.amount || 0),
    0
  );

  const upcomingBooking = activeBookings[0];

  return (
    <div className="overview-page">
      <section className="welcome-banner">
        <div className="welcome-content">
          <span className="welcome-label">USER DASHBOARD</span>
          <h1>
            Welcome back, {currentUser?.name || 'User'}!
          </h1>
          <p>
            Everything you need to manage your event bookings,
            all in one place.
          </p>
          <Link to="/dashboard/eventhub" className="welcome-btn">
            Explore Events <FaArrowRight />
          </Link>
        </div>

        <div className="welcome-decoration" aria-hidden="true">
          <FaTicketAlt />
          <span>EVENTHUB</span>
        </div>
      </section>

      <section className="overview-stats">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon purple-icon">
              <FaTicketAlt />
            </span>
            <span className="stat-label">ACTIVE</span>
          </div>
          <h2>{totalBookings}</h2>
          <p>Active Bookings</p>
          <Link to="/dashboard/bookings">
            View Bookings <FaArrowRight />
          </Link>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon blue-icon">
              <FaUsers />
            </span>
            <span className="stat-label">SEATS</span>
          </div>
          <h2>{totalSeats}</h2>
          <p>Total Seats Booked</p>
          <Link to="/dashboard/bookings">
            View Details <FaArrowRight />
          </Link>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon orange-icon">
              <FaRupeeSign />
            </span>
            <span className="stat-label">SPENT</span>
          </div>
          <h2>₹{totalAmount.toLocaleString('en-IN')}</h2>
          <p>Total Amount Spent</p>
          <Link to="/dashboard/bookings">
            View Details <FaArrowRight />
          </Link>
        </div>
      </section>

      <section className="overview-bottom">
        <div className="overview-panel upcoming-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-subtitle">NEXT UP</span>
              <h3>Upcoming Events</h3>
            </div>

            <Link to="/dashboard/bookings" className="view-all-link">
              View All <FaArrowRight />
            </Link>
          </div>

          {upcomingBooking ? (
            <div className="upcoming-event">
              <div className="event-icon-box">
                <FaCalendarAlt />
              </div>

              <div className="event-info">
                <span className="confirmed-badge">CONFIRMED</span>
                <h4>{upcomingBooking.eventTitle}</h4>

                <div className="event-details">
                  <span>
                    <FaCalendarAlt />
                    {upcomingBooking.date || upcomingBooking.eventDate || '-'}
                  </span>

                  <span>
                    <FaUsers />
                    {upcomingBooking.seats} Seats
                  </span>

                  <span>
                    <FaRupeeSign />
                    {Number(upcomingBooking.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-bookings">
              <div className="empty-icon">
                <FaTicketAlt />
              </div>

              <h4>No active bookings yet!</h4>
              <p>
                You haven&apos;t reserved any events.
                Start exploring and make your first booking.
              </p>

              <Link to="/dashboard/eventhub" className="simple-btn">
                Explore Events <FaArrowRight />
              </Link>
            </div>
          )}
        </div>

        <div className="overview-panel actions-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-subtitle">SHORTCUTS</span>
              <h3>Quick Actions</h3>
            </div>
          </div>

          <div className="quick-actions">
            <Link to="/dashboard/eventhub" className="action-card">
              <span className="action-icon explore-icon">
                <FaTicketAlt />
              </span>
              <div className="action-info">
                <h4>Explore Events</h4>
                <p>Browse upcoming events and reserve seats.</p>
              </div>
              <FaArrowRight className="action-arrow" />
            </Link>

            <Link to="/dashboard/bookings" className="action-card">
              <span className="action-icon booking-icon">
                <FaCalendarAlt />
              </span>
              <div className="action-info">
                <h4>My Bookings</h4>
                <p>Manage, update, or cancel your reservations.</p>
              </div>
              <FaArrowRight className="action-arrow" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Overview;