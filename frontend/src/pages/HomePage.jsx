import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listEvents } from "../api/events";
import { useAuth } from "../context/AuthContext";
import BookModal from "../components/BookModal";

export default function HomePage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState("");
    const [selectedEvent, setSelectedEvent] = useState(null);
    const { user } = useAuth();

    const fetchEvents = () => {
        setLoading(true);
        listEvents()
            .then((res) => setEvents(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleBookingSuccess = () => {
        setSelectedEvent(null);
        setToast("Booking confirmed! Check My Bookings.");
        fetchEvents();
        setTimeout(() => setToast(""), 4000);
    };

    return (
        <div className="bg-slate-50 min-h-screen relative">
            {/* Toast */}
            {toast && (
                <div className="fixed top-20 right-4 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fadeIn">
                    {toast}
                </div>
            )}

            {/* Hero */}
            <div className="bg-slate-800 text-white py-20 text-center px-4">
                <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
                    Discover Unforgettable Events
                </h1>
                <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
                    Book tickets for the best concerts, conferences, and sports events happening around you.
                </p>
                {!user && (
                    <Link
                        to="/register"
                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold py-3 px-8 rounded-full text-lg transition-transform hover:scale-105 inline-block"
                    >
                        Get Started for Free
                    </Link>
                )}
            </div>

            {/* Grid */}
            <div className="max-w-7xl mx-auto px-4 py-16">
                <h2 className="text-2xl font-bold text-slate-800 mb-8 border-l-4 border-emerald-500 pl-4">
                    Upcoming Events
                </h2>

                {loading ? (
                    <div className="text-center py-10 text-slate-500">Loading events...</div>
                ) : events.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 bg-white rounded-lg shadow">
                        No upcoming events found. Check back later!
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {events.map((event) => {
                            const soldOut = event.available_seats === 0;
                            return (
                                <div
                                    key={event.id}
                                    className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden flex flex-col"
                                >
                                    <div className="h-48 bg-gradient-to-r from-emerald-400 to-cyan-500 p-6 flex flex-col justify-end text-white">
                                        <p className="text-xs font-bold uppercase tracking-widest opacity-80">
                                            {event.category}
                                        </p>
                                        <h3 className="text-xl font-bold leading-tight">{event.name}</h3>
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col">
                                        <div className="text-sm text-slate-500 mb-4 space-y-1">
                                            <p>📍 {event.venue}</p>
                                            <p>
                                                📅 {new Date(event.event_datetime).toLocaleDateString()} at{" "}
                                                {new Date(event.event_datetime).toLocaleTimeString()}
                                            </p>
                                        </div>

                                        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                                            <div>
                                                <p className="text-xs text-slate-400 uppercase">Price</p>
                                                <p className="text-lg font-bold text-slate-800">₹{event.ticket_price}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-slate-400 uppercase">Available</p>
                                                <p
                                                    className={`text-sm font-bold ${soldOut ? "text-red-500" : "text-emerald-600"
                                                        }`}
                                                >
                                                    {event.available_seats} / {event.total_seats}
                                                </p>
                                            </div>
                                        </div>

                                        {user ? (
                                            <button
                                                onClick={() => setSelectedEvent(event)}
                                                disabled={soldOut}
                                                className={`mt-6 w-full py-2 rounded-lg font-medium transition-colors ${soldOut
                                                        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                                        : "bg-slate-900 hover:bg-slate-800 text-white"
                                                    }`}
                                            >
                                                {soldOut ? "Sold Out" : "Book Tickets"}
                                            </button>
                                        ) : (
                                            <Link
                                                to="/login"
                                                className="mt-6 block text-center w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg font-medium transition-colors"
                                            >
                                                Login to Book
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Book Modal */}
            {selectedEvent && (
                <BookModal
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                    onSuccess={handleBookingSuccess}
                />
            )}
        </div>
    );
}