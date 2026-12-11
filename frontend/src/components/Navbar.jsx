import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const isAdmin = user?.role === "admin";
    const isActive = (path) => location.pathname === path;

    // Base link style to keep things DRY
    const linkClass = (path) =>
        `text-sm font-medium px-3 py-2 rounded-md transition-colors ${isActive(path)
            ? "bg-white/10 text-white"
            : "text-slate-300 hover:text-white hover:bg-white/5"
        }`;

    return (
        <nav className="sticky top-0 z-40 bg-slate-900 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Logo & Admin Badge */}
                    <div className="flex items-center gap-4">
                        <Link to={isAdmin ? "/admin" : user ? "/dashboard" : "/"} className="flex items-center gap-2">
                            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center font-extrabold text-slate-900 shadow-md">
                                E
                            </div>
                            <span className="text-xl font-extrabold tracking-tight">
                                Event<span className="text-emerald-400">Book</span>
                            </span>
                        </Link>
                        {isAdmin && (
                            <span className="bg-amber-400/10 border border-amber-400/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md hidden sm:inline-block">
                                Admin
                            </span>
                        )}
                    </div>

                    {/* Right Side Nav */}
                    <div className="flex items-center gap-1 sm:gap-2">
                        {!user ? (
                            <>
                                <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2 transition-colors">
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-4 py-2 rounded-lg text-sm transition-colors shadow-md shadow-emerald-500/20"
                                >
                                    Sign Up
                                </Link>
                            </>
                        ) : (
                            <>
                                {/* Links based on role */}
                                {isAdmin ? (
                                    <>
                                        <Link to="/admin" className={linkClass("/admin")}>Dashboard</Link>
                                        <Link to="/admin/events" className={linkClass("/admin/events")}>Events</Link>
                                        <Link to="/bookings" className={linkClass("/bookings")}>Bookings</Link>
                                    </>
                                ) : (
                                    <>
                                        <Link to="/dashboard" className={linkClass("/dashboard")}>Dashboard</Link>
                                        <Link to="/" className={linkClass("/")}>Events</Link>
                                        <Link to="/bookings" className={linkClass("/bookings")}>Bookings</Link>
                                    </>
                                )}

                                {/* Profile Dropdown Area */}
                                <div className="flex items-center gap-3 pl-3 sm:pl-4 border-l border-slate-700 ml-2">
                                    <div className="hidden sm:flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-emerald-400 font-bold text-sm border border-slate-700">
                                            {user.name?.[0]?.toUpperCase() || "U"}
                                        </div>
                                        <span className="text-sm font-medium text-slate-200 max-w-[100px] truncate">
                                            {user.name}
                                        </span>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="text-xs font-semibold text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}