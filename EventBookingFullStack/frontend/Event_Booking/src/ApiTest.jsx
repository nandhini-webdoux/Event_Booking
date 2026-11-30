import { useEffect, useState } from 'react';
import api from './services/api';

function ApiTest() {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await api.get('/events');

                console.log(response.data);
                setEvents(response.data);
            } catch (error) {
                console.log('Error:', error.message);
            }
        };

        fetchEvents();
    }, []);

    return (
        <div>
            <h2>Events from Backend</h2>

            {events.map((event) => (
                <p key={event.id}>{event.title}</p>
            ))}
        </div>
    );
}

export default ApiTest;