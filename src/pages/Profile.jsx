import { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  Info,
  LogOut,
  Mail,
  Ruler,
  Scale,
  ShieldCheck,
  UserRound,
  Utensils
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUsers } from "../services/foodService";
import { getUserTrack } from "../services/trackService";
import { backendDateToIso, greetingName, round1 } from "../utils/format";
import LoadingState from "../components/LoadingState";
import "../styles/profile.css";

function getBmiCategory(bmi) {
  if (!bmi) return "";
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy range";
  if (bmi < 30) return "Overweight";
  return "Elevated";
}

export default function Profile() {
  const { user, isAdmin, logout, setUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [activityStats, setActivityStats] = useState({ totalLogs: 0, activeDays: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const allTracks = await getUserTrack(user.id).catch(() => []);
        if (active) {
          const uniqueDays = new Set(allTracks.map((t) => t.date).filter(Boolean));
          setActivityStats({ totalLogs: allTracks.length, activeDays: uniqueDays.size });
        }

        if (isAdmin) {
          const users = await getUsers();
          const me = users.find((u) => u._id === user.id);
          if (active && me) {
            setProfile(me);
            setUser((prev) => ({ ...prev, name: me.name || prev?.name }));
          }
        } else {
          const firstWithDate = allTracks.find((t) => backendDateToIso(t.date));
          if (firstWithDate) {
            const iso = backendDateToIso(firstWithDate.date);
            const populated = await getUserTrack(user.id, iso);
            const populatedUser = populated.find(
              (entry) => entry?.userId && typeof entry.userId === "object"
            )?.userId;
            if (active && populatedUser) {
              setProfile(populatedUser);
              setUser((prev) => ({
                ...prev,
                name: populatedUser.name || prev?.name
              }));
            }
          }
        }
      } catch {
        // Keep JWT-derived user details gracefully
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [user?.id, isAdmin, setUser]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayName = profile?.name || greetingName(user);
  const displayEmail = profile?.email || user?.email || "Unavailable";
  const displayRole = profile?.role || user?.role || "user";

  const heightMeters = profile?.height ? Number(profile.height) / 100 : 0;
  const bmi =
    heightMeters > 0 && profile?.weight
      ? round1(Number(profile.weight) / (heightMeters * heightMeters))
      : null;

  return (
    <div className="profile-page">
      <div className="page-intro">
        <span className="eyebrow">YOUR CORNER</span>
        <h1>
          A space that's <em>yours.</em>
        </h1>
        <p>Your NutriFy account details, body metrics, and real tracking summary.</p>
      </div>

      {loading ? (
        <LoadingState message="Loading your profile..." />
      ) : (
        <>
          <div className="profile-card">
            <div className="profile-avatar" aria-hidden="true">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div className="profile-main">
              <span className="eyebrow light-eyebrow-dark">
                {displayRole === "Admin" ? "NUTRIFY ADMINISTRATOR" : "NUTRIFY MEMBER"}
              </span>
              <h2>{displayName}</h2>
              <p>Here to make everyday nourishment feel grounded and sustainable.</p>

              <div className="profile-details-list">
                <div className="profile-detail">
                  <Mail size={15} aria-hidden="true" />
                  <span>{displayEmail}</span>
                </div>
                <div className="profile-detail">
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>Role: {displayRole}</span>
                </div>
                <div className="profile-detail">
                  <UserRound size={15} aria-hidden="true" />
                  <span>ID: {user?.id}</span>
                </div>
              </div>
            </div>

            <div className="profile-actions">
              <button type="button" className="outline-button profile-logout-btn" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" /> Sign out
              </button>
            </div>
          </div>

          <section className="profile-activity-row" aria-label="Tracking summary">
            <div className="profile-activity-card">
              <Utensils size={18} aria-hidden="true" />
              <div>
                <span>TOTAL LOGGED ENTRIES</span>
                <strong>{activityStats.totalLogs}</strong>
              </div>
            </div>
            <div className="profile-activity-card">
              <CalendarDays size={18} aria-hidden="true" />
              <div>
                <span>ACTIVE DAYS TRACKED</span>
                <strong>{activityStats.activeDays}</strong>
              </div>
            </div>
          </section>

          {profile ? (
            <section className="profile-metrics-grid" aria-label="Body metrics">
              <div className="profile-metric-tile">
                <UserRound size={18} aria-hidden="true" />
                <span>AGE</span>
                <strong>{profile.age} yrs</strong>
              </div>
              <div className="profile-metric-tile">
                <Ruler size={18} aria-hidden="true" />
                <span>HEIGHT</span>
                <strong>{profile.height} cm</strong>
              </div>
              <div className="profile-metric-tile">
                <Scale size={18} aria-hidden="true" />
                <span>WEIGHT</span>
                <strong>{profile.weight} kg</strong>
              </div>
              <div className="profile-metric-tile">
                <Activity size={18} aria-hidden="true" />
                <span>BMI ESTIMATE</span>
                <strong>{bmi ?? "—"}</strong>
                {bmi && <small className="bmi-tag">{getBmiCategory(bmi)}</small>}
              </div>
            </section>
          ) : (
            <div className="profile-notice">
              <Info size={18} aria-hidden="true" />
              <div>
                <b>Additional body metrics unavailable yet</b>
                <p>
                  Your JWT session stores your ID, email, and role. Because the backend does not expose
                  a standalone <code>/users/me</code> endpoint for standard users, name, age, height,
                  and weight populate automatically once you log at least one food entry.
                </p>
              </div>
            </div>
          )}

          <div className="profile-tip">
            <span aria-hidden="true">✳</span>
            <div>
              <b>A small reminder</b>
              <p>
                Nutrition is personal. Use your journal as a helpful guide, not a rigid rulebook.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
