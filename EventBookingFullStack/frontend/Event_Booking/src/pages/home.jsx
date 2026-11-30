import { useEffect } from 'react';
import { Container, Spinner, Button } from 'react-bootstrap';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import EventList from '../components/EventList';

function Home({
  searchText = '',
  onSearchChange,
  categories = [],
  selectedCategory = 'All',
  onSelectCategory,
  filteredEvents = [],
  handleBook,
  loading = false,
  onRefresh,
}) {
  useEffect(() => {
    if (typeof onRefresh === 'function') {
      onRefresh();
    }
  }, [onRefresh]);

  const handleResetFilters = () => {
    if (typeof onSelectCategory === 'function') onSelectCategory('All');
    if (typeof onSearchChange === 'function') onSearchChange('');
  };

  return (
    <Container fluid className="px-0 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <span className="profile-eyebrow">DISCOVER</span>
          <h3 className="mb-1 fw-bold" style={{ color: 'var(--text-primary)' }}>
            Upcoming Events
          </h3>
          <p className="mb-0 text-muted" style={{ fontSize: '0.9rem' }}>
            Browse by category or search to reserve seats for your next event.
          </p>
        </div>

        {!loading && (
          <span
            className="text-muted fw-medium"
            style={{ fontSize: '0.85rem' }}
          >
            {filteredEvents.length}{' '}
            {filteredEvents.length === 1 ? 'event' : 'events'} available
          </span>
        )}
      </div>

      {typeof onSearchChange === 'function' && (
        <SearchBar
          searchText={searchText}
          onSearchChange={onSearchChange}
        />
      )}

      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
      />

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
          <p className="mt-2 text-muted">Loading events...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div
          className="text-center py-5 px-4 bg-white border rounded-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h4 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            No matching events
          </h4>
          <p className="text-muted mb-3">
            No events match the current filter or search term.
          </p>
          <Button variant="outline-primary" onClick={handleResetFilters}>
            Reset Filters
          </Button>
        </div>
      ) : (
        <EventList
          events={filteredEvents}
          onBook={handleBook}
        />
      )}
    </Container>
  );
}

export default Home;