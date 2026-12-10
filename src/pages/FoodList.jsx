import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, RefreshCw, Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import FoodCard from "../components/FoodCard";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { getFoods, searchFoods } from "../services/foodService";
import { addTrack } from "../services/trackService";
import { getErrorMessage } from "../services/api";
import { toBackendTrackDate, toIsoDate } from "../utils/format";
import "../styles/food.css";

const DIET_TYPES = ["All", "Vegetarian", "Non-Vegetarian"];

export default function FoodList() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [foodType, setFoodType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadAllFoods = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await getFoods();
      setFoods(list);
    } catch (e) {
      setFoods([]);
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllFoods();
  }, [loadAllFoods]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const timer = window.setTimeout(async () => {
      setSearching(true);
      setError("");
      try {
        const result = await searchFoods(trimmed);
        setFoods(result);
      } catch (e) {
        setError(getErrorMessage(e));
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) {
      loadAllFoods();
    }
  };

  const clearSearch = () => {
    setQuery("");
    setCategory("All");
    setFoodType("All");
    loadAllFoods();
  };

  const categories = useMemo(
    () => ["All", ...new Set(foods.map((f) => f.category).filter(Boolean))],
    [foods]
  );

  const visible = useMemo(() => {
    return foods.filter((f) => {
      const matchCat = category === "All" || f.category === category;
      const matchType = foodType === "All" || f.foodType === foodType;
      return matchCat && matchType;
    });
  }, [foods, category, foodType]);

  const handleQuickAdd = async (food) => {
    setFeedback("");
    setError("");
    try {
      await addTrack({
        userId: user.id,
        foodId: food._id,
        date: toBackendTrackDate(toIsoDate()),
        quantity: 1
      });
      setFeedback(`Added "${food.name}" (1 serving) to today's daily track.`);
    } catch (e) {
      setError(getErrorMessage(e));
      throw e;
    }
  };

  return (
    <div className="food-page">
      <div className="food-hero-header">
        <div>
          <span className="eyebrow">THE EVERYDAY FOOD LIBRARY</span>
          <h1>
            Find your <em>feel-good</em> food.
          </h1>
          <p>Search verified foods from your database, inspect micronutrients, and log servings in one click.</p>
        </div>
      </div>

      <section className="food-filter-panel">
        <search className="food-search-region">
          <form
            className="food-toolbar"
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <div className="food-search">
              <Search size={18} aria-hidden="true" />
              <label htmlFor="food-search-input" className="visually-hidden">
                Search foods by name
              </label>
              <input
                id="food-search-input"
                type="search"
                value={query}
                onChange={handleQueryChange}
                placeholder="Search foods by name (e.g. Banana, Idli, Oats)..."
              />
              {query && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={clearSearch}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="diet-segmented" role="group" aria-label="Filter by dietary type">
              {DIET_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`diet-seg-btn ${foodType === type ? "active" : ""}`}
                  onClick={() => setFoodType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </form>
        </search>

        <div className="category-pills" role="group" aria-label="Filter foods by category">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? "category-pill selected" : "category-pill"}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="preview-notice warning-notice" role="alert">
          <span>{error}</span>
          <button type="button" className="retry-link" onClick={loadAllFoods}>
            <RefreshCw size={14} aria-hidden="true" /> Retry
          </button>
        </div>
      )}

      {feedback && (
        <div className="success-message dashboard-toast" role="status">
          <span>{feedback}</span>
          <Link to="/my-track" className="view-all">
            Open daily track <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}

      <div className="food-results-head">
        <span>
          {searching ? "SEARCHING DATABASE..." : `${visible.length} ${visible.length === 1 ? "FOOD AVAILABLE" : "FOODS AVAILABLE"}`}
        </span>
        <span>CLICK ANY ITEM FOR FULL NUTRITION FACTS</span>
      </div>

      {loading ? (
        <LoadingState message="Loading food library from server..." />
      ) : visible.length > 0 ? (
        <div className="food-grid">
          {visible.map((food) => (
            <FoodCard key={food._id} food={food} onAdd={handleQuickAdd} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching foods found"
          message={
            query
              ? `No foods matched "${query}". Try a different keyword or reset your filters.`
              : "No foods are currently stored in the database."
          }
          action={
            (query || category !== "All" || foodType !== "All") && (
              <button type="button" className="outline-button" onClick={clearSearch}>
                Reset filters
              </button>
            )
          }
        />
      )}
    </div>
  );
}
