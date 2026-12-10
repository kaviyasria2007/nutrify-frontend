import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Apple,
  ChartNoAxesCombined,
  CircleUserRound,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  ShieldCheck,
  Sprout,
  Utensils,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { greetingName } from "../utils/format";

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const links = [
    { to: "/", label: "Overview", icon: LayoutDashboard },
    { to: "/foods", label: "Food journal", icon: Apple },
    { to: "/my-track", label: "My daily track", icon: ChartNoAxesCombined },
    { to: "/profile", label: "Your profile", icon: CircleUserRound }
  ];

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/login");
  };

  return (
    <>
      <button
        type="button"
        className="mobile-menu-button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`} aria-label="Primary navigation">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Sprout size={21} />
          </div>
          <div>
            <div className="brand-name">
              nutri<span>fy.</span>
            </div>
            <div className="brand-caption">BOTANICAL NUTRITION COMPASS</div>
          </div>
        </div>

        <div className="sidebar-note">
          <span className="tiny-orbit" aria-hidden="true">✳</span>
          <span>
            Mindful nourishment,
            <br />
            one plate at a time.
          </span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.85} aria-hidden="true" />
              <span>{label}</span>
              {to === "/my-track" && <span className="nav-dot" aria-hidden="true" />}
            </NavLink>
          ))}
        </nav>

        {isAdmin && (
          <>
            <div className="nav-label admin-label">ADMIN STUDIO</div>
            <nav className="side-nav">
              <NavLink
                to="/admin"
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                <ShieldCheck size={18} strokeWidth={1.85} aria-hidden="true" />
                <span>Admin studio</span>
              </NavLink>
              <NavLink
                to="/admin/add-food"
                onClick={() => setOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                <Utensils size={18} strokeWidth={1.85} aria-hidden="true" />
                <span>Add new food</span>
              </NavLink>
            </nav>
          </>
        )}

        <div className="sidebar-bottom">
          <div className="leaf-art">
            <Leaf size={24} aria-hidden="true" />
            <div>
              <strong>{greetingName(user)}</strong>
              <span>{isAdmin ? "Administrator" : "Member account"}</span>
            </div>
          </div>
          <button type="button" className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={15} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          className="mobile-scrim"
          onClick={() => setOpen(false)}
          aria-label="Close navigation menu"
        />
      )}
    </>
  );
}
