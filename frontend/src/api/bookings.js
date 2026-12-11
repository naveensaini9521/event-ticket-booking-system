import client from "./client";

export const bookTickets = (eventId, tickets) => client.post(`/events/${eventId}/book`, { tickets });
export const myBookings = () => client.get("/bookings/me");
export const cancelBooking = (id) => client.post(`/bookings/${id}/cancel`);