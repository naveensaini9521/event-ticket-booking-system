import client from "./client";

export const bookTickets = (eventId, tickets) =>
    client.post(`/api/events/${eventId}/book`, { tickets });
export const myBookings = () => client.get("/api/bookings/me");
export const cancelBooking = (id) => client.post(`/api/bookings/${id}/cancel`);