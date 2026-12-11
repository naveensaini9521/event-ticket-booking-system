import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myBookings, cancelBooking } from "../api/bookings";

function EmptyState() {
    return (
        <div className="bg-white rounded-2xl shadow-sm p-16 text-center border border-slate-100">
            <div className="text-6xl mb-4">🎟️</div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No bookings yet</h3>
            <p className="text-slate-500 mb-6">Your tickets will appear here once you book an event.</p>
            <Link
                to="/"
                className="inline-block bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors shadow-md"
            >
                Browse Events
            </Link>
        </div>
    );
}

function BookingCard({ booking, onCancel }) {
    const isConfirmed = booking.status === "confirmed";
    const bookedDate = new Date(booking.booked_at);
    const eventDate = booking.event ? new Date(booking.event.event_datetime) : null;

    return (
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden border border-slate-100">
            <div className="flex flex-col md:flex-row">
                {/* Left strip: status + booking ID */}
                <div
                    className={`md:w-2 w-full h-2 md:h-auto ${isConfirmed
                            ? "bg-gradient-to-b from-emerald-400 to-cyan-500"
                            : "bg-gradient-to-b from-slate-300 to-slate-400"
                        }`}
                />

                {/* Main body */}
                <div className="flex-1 p-5 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                                    Booking #{booking.id}
                                </span>
                                <span
                                    className={`text-xs font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full ${isConfirmed
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-slate-100 text-slate-500"
                                        }`}
                                >
                                    {booking.status}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">
                                {booking.event?.name || `Event #${booking.event_id}`}
                            </h3>
                            {booking.event && (
                                <div className="text-sm text-slate-500 mt-1 space-y-0.5">
                                    <p>📍 {booking.event.venue}</p>
                                    {eventDate && (
                                        <p>
                                            📅 {eventDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} ·{" "}
                                            {eventDate.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="text-right">
                            <p className="text-xs text-slate-400 uppercase tracking-wide">Total Paid</p>
                            <p className="text-xl font-extrabold text-slate-800">
                                ₹{Number(booking.total_price).toLocaleString("en-IN")}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100 text-sm">
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Tickets</p>
                            <p className="font-semibold text-slate-700">{booking.tickets}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Booked</p>
                            <p className="font-semibold text-slate-700">
                                {bookedDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                            </p>
                        </div>
                        <div className="flex items-end justify-end">
                            {isConfirmed ? (
                                <button
                                    onClick={() => onCancel(booking.id)}
                                    className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-4 py-2 rounded-xl text-sm border border-red-200 transition-colors"
                                >
                                    Cancel
                                </button>
                            ) : (
                                <span className="text-sm text-slate-400 italic py-2">Cancelled</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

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

    const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;

    return (
        <div className="bg-slate-50 min-h-screen">
            {toast && (
                <div className="fixed top-20 right-4 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl z-50 animate-fadeIn font-medium">
                    {toast}
                </div>
            )}

            {/* Header banner */}
            <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                    <h1 className="text-4xl font-extrabold mb-2">My Bookings</h1>
                    <p className="text-slate-300">Every ticket you've ever reserved — past and present.</p>
                    <div className="flex gap-6 mt-6">
                        <div>
                            <div className="text-2xl font-extrabold">{bookings.length}</div>
                            <div className="text-xs uppercase tracking-wide text-slate-400">Total bookings</div>
                        </div>
                        <div>
                            <div className="text-2xl font-extrabold text-emerald-400">{confirmedCount}</div>
                            <div className="text-xs uppercase tracking-wide text-slate-400">Confirmed</div>
                        </div>
                        <div>
                            <div className="text-2xl font-extrabold text-slate-400">{bookings.length - confirmedCount}</div>
                            <div className="text-xs uppercase tracking-wide text-slate-400">Cancelled</div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl p-6 animate-pulse border border-slate-100">
                                <div className="h-4 bg-slate-200 rounded w-1/3 mb-3" />
                                <div className="h-3 bg-slate-200 rounded w-1/2 mb-2" />
                                <div className="h-3 bg-slate-200 rounded w-1/4" />
                            </div>
                        ))}
                    </div>
                ) : bookings.length === 0 ? (
                    <EmptyState />
                ) : (
                    <div className="space-y-4">
                        {bookings.map((b) => (
                            <BookingCard key={b.id} booking={b} onCancel={handleCancel} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}