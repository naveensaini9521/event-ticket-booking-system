import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myBookings } from "../api/bookings";
import { listEvents } from "../api/events";
import { useAuth } from "../context/AuthContext";

export default function UserDashboard() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([myBookings(), listEvents()])
            .then(([bookingsRes, eventsRes]) => {
                setBookings(bookingsRes.data);
                setEvents(eventsRes.data);
            })
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
    const upcomingEvents = events.slice(0, 3); // just show 3 featured events

    return (
        <div className="bg-slate-50 min-h-screen pb-12">
            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                            Welcome back, {user?.name?.split(" ")[0]}!
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Here's what's happening with your events.
                        </p>
                    </div>
                    <Link
                        to="/"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm"
                    >
                        Browse All Events
                    </Link>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-2xl">
                            🎟️
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500 mb-0.5">Active Tickets</p>
                            <p className="text-3xl font-extrabold text-slate-900">
                                {loading ? "-" : confirmedBookings.length}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-2xl">
                            🌟
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500 mb-0.5">Upcoming Events</p>
                            <p className="text-3xl font-extrabold text-slate-900">
                                {loading ? "-" : events.length}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-2xl">
                            💰
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500 mb-0.5">Total Spent</p>
                            <p className="text-3xl font-extrabold text-slate-900">
                                ₹{loading ? "-" : bookings.reduce((sum, b) => b.status === "confirmed" ? sum + Number(b.total_price) : sum, 0).toLocaleString("en-IN")}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Quick Access Panel */}
                    <div className="lg:col-span-1">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <Link to="/bookings" className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100 group">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">🎫</span>
                                    <span className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">View My Bookings</span>
                                </div>
                                <span className="text-slate-400 group-hover:translate-x-1 transition-transform">→</span>
                            </Link>
                            <Link to="/" className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">🔍</span>
                                    <span className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">Discover Events</span>
                                </div>
                                <span className="text-slate-400 group-hover:translate-x-1 transition-transform">→</span>
                            </Link>
                        </div>
                    </div>

                    {/* Featured Events */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">Trending Events</h2>
                            <Link to="/" className="text-sm font-semibold text-blue-600 hover:text-blue-700">View all</Link>
                        </div>

                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2].map(i => (
                                    <div key={i} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm animate-pulse h-24"></div>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {upcomingEvents.map(event => (
                                    <div key={event.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:shadow-md transition-shadow">
                                        <div>
                                            <h3 className="font-bold text-slate-900">{event.name}</h3>
                                            <p className="text-sm text-slate-500 mt-1">
                                                📅 {new Date(event.event_datetime).toLocaleDateString()} &middot; 📍 {event.venue}
                                            </p>
                                        </div>
                                        <Link to="/" className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors w-fit">
                                            Book Now
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}