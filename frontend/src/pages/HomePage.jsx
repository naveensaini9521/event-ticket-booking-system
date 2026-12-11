import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listEvents, searchEvents } from "../api/events";
import { useAuth } from "../context/AuthContext";
import BookModal from "../components/BookModal";

const CATEGORIES = [
    { key: "", label: "All Events", emoji: "✨" },
    { key: "concert", label: "Concerts", emoji: "🎵" },
    { key: "conference", label: "Conferences", emoji: "🎤" },
    { key: "sports", label: "Sports", emoji: "⚽" },
    { key: "theatre", label: "Theatre", emoji: "🎭" },
];

const CATEGORY_GRADIENTS = {
    concert: "from-fuchsia-500 to-rose-500",
    conference: "from-sky-500 to-indigo-600",
    sports: "from-orange-500 to-red-600",
    theatre: "from-violet-500 to-purple-700",
};

function EventCard({ event, onBook, user }) {
    const soldOut = event.available_seats === 0;
    const isPast = new Date(event.event_datetime) < new Date();
    const isDisabled = soldOut || isPast;

    const date = new Date(event.event_datetime);
    const gradient = CATEGORY_GRADIENTS[event.category] || "from-slate-600 to-slate-800";
    const seatPct = Math.round((event.available_seats / Math.max(event.total_seats, 1)) * 100);

    return (
        <div className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col border border-slate-200">
            {/* Reduced header height from h-36 to h-28 */}
            <div className={`relative h-28 bg-gradient-to-r ${gradient} p-4 flex flex-col justify-between text-white`}>
                <div className="flex items-start justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-black/20 backdrop-blur-md px-2.5 py-1 rounded-md">
                        {event.category}
                    </span>
                    <div className="text-center bg-white text-slate-900 rounded-lg px-2.5 py-1 shadow-sm">
                        <div className="text-[10px] font-bold uppercase leading-none text-slate-500">
                            {date.toLocaleString("en", { month: "short" })}
                        </div>
                        <div className="text-base font-extrabold leading-none mt-0.5">{date.getDate()}</div>
                    </div>
                </div>
                <h3 className="text-lg font-bold leading-tight line-clamp-1 mt-2">{event.name}</h3>
            </div>

            <div className="p-4 flex-1 flex flex-col">
                <div className="text-xs text-slate-600 space-y-1 mb-3">
                    <p className="flex items-center gap-1.5 truncate">
                        <span className="text-slate-400">📍</span> {event.venue}
                    </p>
                    <p className="flex items-center gap-1.5">
                        <span className="text-slate-400">🕐</span> {date.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                </div>

                <div className="mb-3">
                    <div className="flex justify-between text-[10px] uppercase font-semibold text-slate-500 mb-1">
                        <span>Availability</span>
                        <span className={soldOut ? "text-red-500" : "text-slate-700"}>{event.available_seats} left</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all ${soldOut ? "bg-red-400" : seatPct > 30 ? "bg-emerald-500" : "bg-amber-400"}`}
                            style={{ width: `${seatPct}%` }}
                        />
                    </div>
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Price</p>
                        <p className="text-lg font-extrabold text-slate-900">
                            ₹{Number(event.ticket_price).toLocaleString("en-IN")}
                        </p>
                    </div>
                    {user ? (
                        <button
                            onClick={() => onBook(event)}
                            disabled={isDisabled}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${isDisabled
                                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                    : "bg-slate-900 hover:bg-slate-800 text-white shadow-md active:scale-95"
                                }`}
                        >
                            {soldOut ? "Sold Out" : isPast ? "Started" : "Book"}
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="px-4 py-1.5 rounded-lg text-sm font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function HomePage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState("");
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [category, setCategory] = useState("");
    const [query, setQuery] = useState("");
    const { user } = useAuth();
    const navigate = useNavigate();

    const fetchEvents = (params = {}) => {
        setLoading(true);
        const req = Object.keys(params).length > 0 ? searchEvents(params) : listEvents();
        req
            .then((res) => setEvents(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleCategory = (key) => {
        setCategory(key);
        const params = {};
        if (key) params.category = key;
        if (query) params.name = query;
        fetchEvents(params);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const params = {};
        if (query) params.name = query;
        if (category) params.category = category;
        fetchEvents(params);
    };

    const handleBookingSuccess = () => {
        setSelectedEvent(null);
        setToast("🎉 Booking confirmed! Check My Bookings.");
        fetchEvents(category ? { category } : {});
        setTimeout(() => setToast(""), 4500);
    };

    const stats = useMemo(() => {
        const totalSeats = events.reduce((sum, e) => sum + e.available_seats, 0);
        return { count: events.length, seats: totalSeats };
    }, [events]);

    return (
        <div className="bg-slate-50 min-h-screen">
            {toast && (
                <div className="fixed top-20 right-4 bg-slate-900 text-white px-6 py-3 rounded-xl shadow-2xl z-50 animate-fadeIn font-medium flex items-center gap-2 border border-emerald-500/50">
                    <span className="text-emerald-400 text-lg">✓</span> {toast}
                </div>
            )}

            {/* PUBLIC HERO (Compact) */}
            {!user && (
                <section className="relative bg-slate-900 pt-10 pb-12 px-4 overflow-hidden">
                    <div className="absolute inset-0">
                        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500 rounded-full mix-blend-screen filter blur-[100px] opacity-30"></div>
                        <div className="absolute top-20 -left-40 w-96 h-96 bg-cyan-500 rounded-full mix-blend-screen filter blur-[100px] opacity-20"></div>
                    </div>

                    <div className="relative max-w-4xl mx-auto text-center z-10">
                        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
                            Find your next{" "}
                            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                                unforgettable
                            </span>{" "}
                            experience
                        </h1>
                        <p className="text-sm text-slate-300 mb-6 max-w-xl mx-auto">
                            Book tickets for the best concerts, conferences, and sports in your city. Fast, secure, and hassle-free.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
                            <Link
                                to="/register"
                                className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-105 w-full sm:w-auto text-sm"
                            >
                                Get Started for Free
                            </Link>
                            <Link
                                to="/login"
                                className="bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-2.5 rounded-xl backdrop-blur-md border border-white/10 transition-all w-full sm:w-auto text-sm"
                            >
                                Sign In
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* LOGGED IN HEADER */}
            {user && (
                <div className="bg-white border-b border-slate-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                                Explore Events
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                Browse and book the best events near you.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => navigate("/dashboard")} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                                Dashboard
                            </button>
                            <button onClick={() => navigate("/bookings")} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                                My Bookings
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MAIN LAYOUT (Sidebar + Grid) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">

                {/* SIDEBAR */}
                <div className="w-full lg:w-56 flex-shrink-0 space-y-5">
                    <div>
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Search</h3>
                        <form onSubmit={handleSearch} className="relative">
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search events..."
                                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
                        </form>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Categories</h3>
                        <ul className="space-y-0.5">
                            {CATEGORIES.map((c) => {
                                const active = category === c.key;
                                return (
                                    <li key={c.key}>
                                        <button
                                            onClick={() => handleCategory(c.key)}
                                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
                                                }`}
                                        >
                                            <span className="flex items-center gap-2">
                                                <span>{c.emoji}</span> {c.label}
                                            </span>
                                            {active && <span className="text-blue-600">✓</span>}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    <div className="bg-slate-100 rounded-xl p-3 border border-slate-200">
                        <h3 className="text-[10px] font-bold text-slate-900 uppercase tracking-wider mb-1.5">Live Stats</h3>
                        <div className="space-y-1">
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-500">Events</span>
                                <span className="font-bold text-slate-900">{stats.count}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-500">Seats open</span>
                                <span className="font-bold text-slate-900">{stats.seats.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* GRID */}
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-sm text-slate-500 font-medium">
                            Showing <strong className="text-slate-900">{events.length}</strong> {events.length === 1 ? 'result' : 'results'}
                        </p>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-pulse">
                                    <div className="h-28 bg-slate-200" />
                                    <div className="p-4 space-y-3">
                                        <div className="h-4 bg-slate-200 rounded w-3/4" />
                                        <div className="h-3 bg-slate-200 rounded w-1/2" />
                                        <div className="h-10 bg-slate-200 rounded" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : events.length === 0 ? (
                        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm mt-2">
                            <div className="text-4xl mb-3">🎭</div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">No events found</h3>
                            <p className="text-slate-500 text-sm mb-5">Try changing your filters or search term.</p>
                            <button
                                onClick={() => { setCategory(""); setQuery(""); fetchEvents(); }}
                                className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {events.map((event) => (
                                <EventCard key={event.id} event={event} onBook={setSelectedEvent} user={user} />
                            ))}
                        </div>
                    )}
                </div>
            </div>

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