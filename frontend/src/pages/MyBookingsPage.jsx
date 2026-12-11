import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myBookings, cancelBooking } from "../api/bookings";

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    const fetchBookings = () => {
        setLoading(true);
        myBookings()
            .then((res) => setBookings(res.data))
            .catch((err) => setError(err.response?.data?.detail || "Failed to load bookings"))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancel = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;
        try {
            await cancelBooking(bookingId);
            setToast("Booking cancelled. Seats restored.");
            fetchBookings();
            setTimeout(() => setToast(""), 4000);
        } catch (err) {
            setError(err.response?.data?.detail || "Cancellation failed");
        }
    };

    const canCancel = (booking) => booking.status === "confirmed";

    return (
        <div className="max-w-5xl mx-auto px-4 py-12">
            {toast && (
                <div className="fixed top-20 right-4 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg z-50">
                    {toast}
                </div>
            )}

            <h1 className="text-3xl font-bold text-slate-800 mb-2">My Bookings</h1>
            <p className="text-slate-500 mb-8">All the tickets you've reserved, past and present.</p>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="text-center py-10 text-slate-500">Loading bookings...</div>
            ) : bookings.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                    <p className="text-slate-500 mb-4">You haven't booked any tickets yet.</p>
                    <Link
                        to="/"
                        className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
                    >
                        Browse Events
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <div
                            key={booking.id}
                            className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col sm:flex-row justify-between gap-4"
                        >
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-bold text-slate-800">
                                        Booking #{booking.id}
                                    </h3>
                                    <span
                                        className={`text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full ${booking.status === "confirmed"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-red-100 text-red-700"
                                            }`}
                                    >
                                        {booking.status}
                                    </span>
                                </div>

                                {/* Event Summary (from eager-loaded backend response) */}
                                <div className="text-sm text-slate-500 space-y-1">
                                    {booking.event && (
                                        <p className="text-base font-semibold text-slate-700">
                                            {booking.event.name}
                                        </p>
                                    )}
                                    {booking.event && <p>📍 {booking.event.venue}</p>}
                                    {booking.event && (
                                        <p>
                                            📅 {new Date(booking.event.event_datetime).toLocaleDateString()} at{" "}
                                            {new Date(booking.event.event_datetime).toLocaleTimeString()}
                                        </p>
                                    )}
                                    <p>
                                        🎟️ {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                                    </p>
                                    <p>💵 Total paid: ₹{booking.total_price}</p>
                                    <p>
                                        🧾 Booked on {new Date(booking.booked_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center">
                                {canCancel(booking) ? (
                                    <button
                                        onClick={() => handleCancel(booking.id)}
                                        className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-5 py-2 rounded-lg transition-colors border border-red-200"
                                    >
                                        Cancel Booking
                                    </button>
                                ) : (
                                    <span className="text-sm text-slate-400 italic">
                                        {booking.status === "cancelled" ? "Cancelled" : "Cannot cancel"}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}