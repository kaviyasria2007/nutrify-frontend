import { useCallback, useEffect, useMemo, useState } from "react";
import { Apple, ArrowUpRight, Plus, RefreshCw, Search, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getFoods, getUsers } from "../services/foodService";
import { getErrorMessage } from "../services/api";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
import foodFallbackImg from "../assets/food-fallback.jpg";
import "../styles/admin.css";

export default function AdminDashboard() {
  const [foods, setFoods] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("foods"); // foods | users
  const [filter, setFilter] = useState("");

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [foodsList, usersList] = await Promise.all([getFoods(), getUsers()]);
      setFoods(foodsList);
      setUsers(usersList);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const filteredFoods = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return foods;
    return foods.filter((f) =>
      `${f.name} ${f.category || ""} ${f.foodType || ""}`.toLowerCase().includes(q)
    );
  }, [foods, filter]);

  const filteredUsers = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.name || ""} ${u.email || ""} ${u.role || ""}`.toLowerCase().includes(q)
    );
  }, [users, filter]);

  return (
    <div className="admin-page">
      <div className="page-intro">
        <span className="eyebrow">THE NUTRIFY STUDIO</span>
        <h1>
          Good things <em>start here.</em>
        </h1>
        <p>Curate the NutriFy food database and oversee registered community members.</p>
      </div>

      {error && (
        <div className="preview-notice warning-notice" role="alert">
          <span>{error}</span>
          <button type="button" className="retry-link" onClick={loadAdminData}>
            <RefreshCw size={14} aria-hidden="true" /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading admin studio records..." />
      ) : (
        <>
          <div className="admin-stats">
            <div>
              <span className="admin-stat-icon" aria-hidden="true">
                <Apple />
              </span>
              <span className="eyebrow">FOOD LIBRARY</span>
              <strong>{foods.length}</strong>
              <small>Verified food items</small>
            </div>
            <div>
              <span className="admin-stat-icon" aria-hidden="true">
                <Users />
              </span>
              <span className="eyebrow">COMMUNITY</span>
              <strong>{users.length}</strong>
              <small>Registered accounts</small>
            </div>
            <div className="admin-add-tile">
              <span className="eyebrow">GROW THE LIBRARY</span>
              <h3>
                Have a new food
                <br />
                to publish?
              </h3>
              <Link to="/admin/add-food" className="primary-button">
                Add a food <Plus size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="admin-toolbar">
            <div className="admin-tabs" role="tablist" aria-label="Admin data tables">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "foods"}
                className={`category-pill ${tab === "foods" ? "selected" : ""}`}
                onClick={() => setTab("foods")}
              >
                Food Library ({foods.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "users"}
                className={`category-pill ${tab === "users" ? "selected" : ""}`}
                onClick={() => setTab("users")}
              >
                Registered Users ({users.length})
              </button>
            </div>

            <div className="admin-search-box">
              <Search size={15} aria-hidden="true" />
              <label htmlFor="admin-filter-input" className="visually-hidden">
                Filter records
              </label>
              <input
                id="admin-filter-input"
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder={tab === "foods" ? "Filter foods..." : "Filter users..."}
              />
            </div>
          </div>

          {tab === "foods" ? (
            <div className="admin-table-wrap">
              <div className="admin-table-head">
                <div>
                  <span className="eyebrow">CATALOGUE</span>
                  <h2>Food library</h2>
                </div>
                <Link to="/foods" className="view-all">
                  View public catalogue <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
              {filteredFoods.length > 0 ? (
                <div className="admin-table">
                  <div className="admin-table-row admin-table-label">
                    <span>FOOD ITEM</span>
                    <span>CATEGORY</span>
                    <span>CALORIES</span>
                    <span>TYPE</span>
                  </div>
                  {filteredFoods.map((food) => (
                    <div className="admin-table-row" key={food._id}>
                      <div className="admin-food-cell">
                        <img
                          src={food.image || foodFallbackImg}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = foodFallbackImg;
                          }}
                        />
                        <b>
                          <Link to={`/foods/${food._id}`}>{food.name}</Link>
                        </b>
                      </div>
                      <span>{food.category || "—"}</span>
                      <span>{food.calories || 0} kcal</span>
                      <span>{food.foodType || "—"}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No matching food records" message="Try clearing your filter or add a new food." />
              )}
            </div>
          ) : (
            <div className="admin-table-wrap">
              <div className="admin-table-head">
                <div>
                  <span className="eyebrow">ACCOUNTS</span>
                  <h2>Registered users</h2>
                </div>
              </div>
              {filteredUsers.length > 0 ? (
                <div className="admin-table">
                  <div className="admin-table-row admin-table-label admin-users-row">
                    <span>NAME</span>
                    <span>EMAIL</span>
                    <span>METRICS</span>
                    <span>ROLE</span>
                  </div>
                  {filteredUsers.map((u) => (
                    <div className="admin-table-row admin-users-row" key={u._id}>
                      <b>{u.name || "—"}</b>
                      <span>{u.email || "—"}</span>
                      <span>
                        {u.age ? `${u.age}y` : "—"} · {u.height ? `${u.height}cm` : "—"} ·{" "}
                        {u.weight ? `${u.weight}kg` : "—"}
                      </span>
                      <span className={`role-badge ${u.role === "Admin" ? "role-admin" : ""}`}>
                        {u.role || "user"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No matching users found" message="Try clearing your filter." />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
