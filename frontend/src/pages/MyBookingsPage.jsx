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
            setToast("Ticket cancelled successfully. Seats restored.");
            fetchBookings();
            setTimeout(() => setToast(""), 4000);
        } catch (err) {
            setError(err.response?.data?.detail || "Cancellation failed");
        }
    };

    return (
        <div className="bg-slate-50 min-h-screen pb-12">
            {toast && (
                <div className="fixed top-20 right-4 bg-slate-900 text-white px-6 py-3 rounded-lg shadow-2xl z-50 animate-fadeIn font-medium flex items-center gap-2">
                    <span className="text-emerald-400">✓</span> {toast}
                </div>
            )}

            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Bookings</h1>
                        <p className="text-sm text-slate-500 mt-1">Your ticket wallet and order history.</p>
                    </div>
                    <Link to="/dashboard" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                        &larr; Back to Dashboard
                    </Link>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2].map((i) => (
                            <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm animate-pulse h-40"></div>
                        ))}
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="bg-white rounded-xl p-16 text-center border border-slate-200 shadow-sm">
                        <div className="text-5xl mb-4">🎫</div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">No tickets yet</h3>
                        <p className="text-slate-500 mb-6">You haven't booked any events.</p>
                        <Link to="/" className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors">
                            Find Events
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map((booking) => {
                            const isConfirmed = booking.status === "confirmed";
                            return (
                                <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex">
                                    {/* Left Color Strip */}
                                    <div className={`w-2 sm:w-3 shrink-0 ${isConfirmed ? "bg-emerald-500" : "bg-slate-300"}`} />

                                    <div className="p-5 sm:p-6 flex-1 flex flex-col sm:flex-row justify-between gap-6">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-1.5">
                                                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Order #{booking.id}</span>
                                                <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${isConfirmed ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                                                    {booking.status}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-900 mb-2">{booking.event?.name}</h3>

                                            <div className="text-sm text-slate-500 space-y-1">
                                                <p>📍 {booking.event?.venue}</p>
                                                {booking.event && (
                                                    <p>📅 {new Date(booking.event.event_datetime).toLocaleDateString("en-IN", { weekday: 'short', day: "numeric", month: "short", year: "numeric" })}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-6 gap-4">
                                            <div className="text-left sm:text-right">
                                                <p className="text-xs text-slate-500 mb-0.5">{booking.tickets} Ticket(s)</p>
                                                <p className="text-xl font-extrabold text-slate-900">₹{Number(booking.total_price).toLocaleString("en-IN")}</p>
                                            </div>

                                            {isConfirmed ? (
                                                <button
                                                    onClick={() => handleCancel(booking.id)}
                                                    className="text-sm font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors"
                                                >
                                                    Cancel Order
                                                </button>
                                            ) : (
                                                <span className="text-sm font-medium text-slate-400 italic py-2">Cancelled</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}