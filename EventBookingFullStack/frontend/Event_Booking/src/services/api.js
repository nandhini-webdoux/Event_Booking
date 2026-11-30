import axios from 'axios';

const api = axios.create({
    baseURL: 'https://event-booking-fullstack-5l45.onrender.com/api',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});
// Optional: normalize error messages from backend responses
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.message ||
            error.message ||
            'Something went wrong';
        return Promise.reject(new Error(message));
    }
);

export default api;