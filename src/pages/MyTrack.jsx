import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  Leaf,
  RefreshCw,
  Utensils
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserTrack } from "../services/trackService";
import { getErrorMessage } from "../services/api";
import {
  calcTrackMacros,
  formatDisplayDate,
  number,
  round1,
  shiftIsoDate,
  toIsoDate
} from "../utils/format";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import foodFallbackImg from "../assets/food-fallback.jpg";
import "../styles/track.css";

export default function MyTrack() {
  const { user } = useAuth();
  const [date, setDate] = useState(() => toIsoDate());
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTrack = useCallback(async () => {
    if (!user?.id || !date) return;
    setLoading(true);
    setError("");
    try {
      const data = await getUserTrack(user.id, date);
      setItems(data);
    } catch (e) {
      setItems([]);
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [user?.id, date]);

  useEffect(() => {
    loadTrack();
  }, [loadTrack]);

  const totals = useMemo(() => calcTrackMacros(items), [items]);
  const macroCalTotal = totals.protein * 4 + totals.carbs * 4 + totals.fats * 9;
  const pPct = macroCalTotal > 0 ? Math.round(((totals.protein * 4) / macroCalTotal) * 100) : 0;
  const cPct = macroCalTotal > 0 ? Math.round(((totals.carbs * 4) / macroCalTotal) * 100) : 0;
  const fPct = macroCalTotal > 0 ? Math.max(0, 100 - pPct - cPct) : 0;

  return (
    <div className="track-page">
      <div className="page-intro">
        <span className="eyebrow">YOUR FOOD JOURNAL</span>
        <h1>
          Every plate tells
          <br />a <em>little story.</em>
        </h1>
        <p>Navigate any day to inspect your tracked foods, calorie totals, and macronutrient split.</p>
      </div>

      <div className="track-date-bar">
        <div className="track-date-label">
          <CalendarDays size={18} aria-hidden="true" />
          <label htmlFor="track-date-picker">{formatDisplayDate(date)}</label>
        </div>

        <div className="track-date-controls">
          <button
            type="button"
            className="date-step-btn"
            aria-label="Previous day"
            onClick={() => setDate((d) => shiftIsoDate(d, -1))}
          >
            <ChevronLeft size={16} />
          </button>
          <input
            id="track-date-picker"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value || toIsoDate())}
          />
          <button
            type="button"
            className="date-step-btn"
            aria-label="Next day"
            onClick={() => setDate((d) => shiftIsoDate(d, 1))}
          >
            <ChevronRight size={16} />
          </button>
          {date !== toIsoDate() && (
            <button type="button" className="today-jump-btn" onClick={() => setDate(toIsoDate())}>
              Today
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="preview-notice warning-notice" role="alert">
          <span>{error}</span>
          <button type="button" className="retry-link" onClick={loadTrack}>
            <RefreshCw size={14} aria-hidden="true" /> Retry
          </button>
        </div>
      )}

      <div className="track-summary">
        <div className="track-total">
          <span className="eyebrow">DAILY ENERGY SUMMARY</span>
          <strong>
            {Math.round(totals.calories).toLocaleString()}
            <small> kcal</small>
          </strong>
          <span>
            {items.length} {items.length === 1 ? "food entry" : "food entries"} · {round1(totals.fiber)}g fiber
          </span>

          {macroCalTotal > 0 && (
            <div className="track-split-bar" aria-hidden="true">
              <span className="split-protein" style={{ width: `${pPct}%` }} />
              <span className="split-carbs" style={{ width: `${cPct}%` }} />
              <span className="split-fats" style={{ width: `${fPct}%` }} />
            </div>
          )}
        </div>

        <div className="track-macros">
          <div>
            <b>{round1(totals.protein)}g</b>
            <span>PROTEIN ({pPct}%)</span>
          </div>
          <div>
            <b>{round1(totals.carbs)}g</b>
            <span>CARBS ({cPct}%)</span>
          </div>
          <div>
            <b>{round1(totals.fats)}g</b>
            <span>FATS ({fPct}%)</span>
          </div>
        </div>
      </div>

      <div className="journal-heading">
        <div>
          <span className="eyebrow">THE DAY, PLATE BY PLATE</span>
          <h2>Your entries</h2>
        </div>
        <div className="journal-heading-actions">
          <span className="journal-count">
            {items.length} {items.length === 1 ? "ENTRY" : "ENTRIES"}
          </span>
          <Link to="/foods" className="view-all">
            Add food <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading your tracked meals..." />
      ) : items.length > 0 ? (
        <div className="journal-grid">
          {items.map((item, i) => {
            const food = item.foodId && typeof item.foodId === "object" ? item.foodId : null;
            const qty = number(item.quantity) || 1;
            const kcal = Math.round(number(food?.calories) * qty);
            const protein = round1(number(food?.protein) * qty);
            const carbs = round1(number(food?.carbs) * qty);
            const fats = round1(number(food?.fats) * qty);

            return (
              <article className="track-entry-card" key={item._id || i}>
                <div className="track-entry-media">
                  {food?.image ? (
                    <img
                      src={food.image}
                      alt={food.name || "Tracked food"}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = foodFallbackImg;
                      }}
                    />
                  ) : (
                    <div className="journal-food-icon">
                      <Utensils size={20} aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="track-entry-body">
                  <div className="track-entry-top">
                    <div>
                      <span className="track-entry-badge">
                        {food?.category || food?.foodType || "Tracked meal"}
                      </span>
                      <h3>
                        {food?._id ? (
                          <Link to={`/foods/${food._id}`}>{food.name}</Link>
                        ) : (
                          food?.name || "Tracked food"
                        )}
                      </h3>
                    </div>
                    <div className="track-entry-kcal">
                      <Flame size={15} aria-hidden="true" />
                      <strong>{kcal}</strong>
                      <span>kcal</span>
                    </div>
                  </div>

                  <p className="track-entry-serving">
                    {qty} {qty === 1 ? "serving" : "servings"}
                    {food?.servingSize
                      ? ` · ${round1(number(food.servingSize) * qty)} ${food.servingUnit || "g"}`
                      : ""}
                  </p>

                  <div className="track-entry-macros">
                    <span className="macro-pill-mini">
                      <b>{protein}g</b> protein
                    </span>
                    <span className="macro-pill-mini">
                      <b>{carbs}g</b> carbs
                    </span>
                    <span className="macro-pill-mini">
                      <b>{fats}g</b> fats
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No foods logged for this date"
          message="Choose foods from the food journal to record your meals for this day."
          action={
            <Link to="/foods" className="primary-button">
              Explore food journal <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        />
      )}

      <div className="track-bottom-note">
        <Leaf size={17} aria-hidden="true" /> There is no perfect plate. Just the next nourishing choice.
      </div>
    </div>
  );
}
