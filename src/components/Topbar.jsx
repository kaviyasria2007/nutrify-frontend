import { LogOut, Plus, Search, Sun } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { greetingName } from "../utils/format";

const ROUTE_META = [
  { match: /^\/$/, label: "OVERVIEW", subtitle: "Daily rhythm & macro balance" },
  { match: /^\/foods\/.+/, label: "FOOD DETAILS", subtitle: "Full nutritional profile" },
  { match: /^\/foods/, label: "FOOD JOURNAL", subtitle: "Browse & log foods" },
  { match: /^\/my-track/, label: "MY DAILY TRACK", subtitle: "Plate-by-plate history" },
  { match: /^\/profile/, label: "YOUR PROFILE", subtitle: "Account & wellness metrics" },
  { match: /^\/admin\/add-food/, label: "ADD NEW FOOD", subtitle: "Expand the catalogue" },
  { match: /^\/admin/, label: "ADMIN STUDIO", subtitle: "Catalogue & community overview" }
];

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const routeInfo = ROUTE_META.find((r) => r.match.test(pathname)) || {
    label: "DAILY COMPASS",
    subtitle: "Everyday nutrition"
  };
  const displayName = greetingName(user);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <div className="breadcrumb">
          <span>NUTRIFY</span>
          <span className="crumb-slash" aria-hidden="true">/</span>
          <strong>{routeInfo.label}</strong>
        </div>
        <p className="topbar-subtitle">{routeInfo.subtitle}</p>
      </div>

      <div className="topbar-actions">
        <div className="date-pill">
          <Sun size={14} aria-hidden="true" />
          <span>
            {new Intl.DateTimeFormat("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric"
            }).format(new Date())}
          </span>
        </div>

        <Link to="/foods" className="topbar-log-cta">
          <Plus size={15} aria-hidden="true" />
          <span>Log food</span>
        </Link>

        <button
          type="button"
          className="icon-button"
          aria-label="Search foods"
          title="Search food library"
          onClick={() => navigate("/foods")}
        >
          <Search size={17} />
        </button>

        <div className="user-chip">
          <Link to="/profile" className="user-chip-link" title="View your profile">
            <div className="avatar" aria-hidden="true">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="user-chip-copy">
              <b>{displayName}</b>
              <span>{user?.role === "Admin" ? "Admin" : "Member"}</span>
            </div>
          </Link>
          <button
            type="button"
            className="logout-mini"
            title="Sign out"
            aria-label="Sign out"
            onClick={handleLogout}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
