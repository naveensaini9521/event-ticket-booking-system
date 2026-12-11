import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/90 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center font-extrabold text-slate-900">
                            E
                        </div>
                        <span className="text-xl font-extrabold tracking-tight">
                            Event<span className="text-emerald-400">Book</span>
                        </span>
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-6">
                        {!user ? (
                            <>
                                <Link to="/login" className="text-sm font-medium hover:text-emerald-400 transition-colors">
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
                                <Link to="/" className="text-sm font-medium hover:text-emerald-400 transition-colors hidden sm:inline">
                                    Events
                                </Link>
                                <Link to="/bookings" className="text-sm font-medium hover:text-emerald-400 transition-colors">
                                    My Bookings
                                </Link>
                                {user.role === "admin" && (
                                    <Link to="/admin" className="text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors">
                                        Admin
                                    </Link>
                                )}
                                <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-slate-700">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-900 font-bold text-sm">
                                        {user.name?.[0]?.toUpperCase() || "U"}
                                    </div>
                                    <span className="text-sm text-slate-300 max-w-[100px] truncate">{user.name}</span>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                                >
                                    Logout
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}