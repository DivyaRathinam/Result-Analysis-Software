import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BarChart3, LogOut, Home } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <nav className="bg-dark-800/90 backdrop-blur-xl border-b border-surface-300/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">DataAnalyzer</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/" className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${location.pathname === "/" ? "bg-brand-600/20 text-brand-400" : "text-surface-300 hover:text-white"}`}>
              <Home className="w-4 h-4" />Dashboard
            </Link>
            <div className="flex items-center gap-3 pl-4 border-l border-surface-300/20">
              <div className="w-8 h-8 bg-brand-600 rounded-full flex items-center justify-center text-sm font-semibold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm text-surface-200 hidden sm:block">{user?.name}</span>
              <button onClick={logout} className="text-surface-300 hover:text-red-400 transition-colors p-1.5" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
