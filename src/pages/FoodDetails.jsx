import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Flame, Leaf, Plus, RefreshCw } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getFoods } from "../services/foodService";
import { addTrack } from "../services/trackService";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import { number, round1, toBackendTrackDate, toIsoDate } from "../utils/format";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
import foodFallbackImg from "../assets/food-fallback.jpg";
import "../styles/food.css";

export default function FoodDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedDate, setSelectedDate] = useState(toIsoDate());

  const loadFood = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await getFoods();
      const found = list.find((f) => f._id === id) || null;
      setFood(found);
      if (!found) {
        setError("This food record could not be found in the database.");
      }
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadFood();
  }, [loadFood]);

  const handleAdd = async () => {
    if (!food?._id) return;
    setSaveMessage("");
    setSaveError("");
    setSaving(true);
    try {
      await addTrack({
        userId: user.id,
        foodId: food._id,
        date: toBackendTrackDate(selectedDate),
        quantity: Number(quantity) || 1
      });
      setSaveMessage(`Added ${quantity} × ${food.name} to your track for ${selectedDate}.`);
    } catch (e) {
      setSaveError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading nutrition facts..." />;
  }

  if (!food) {
    return (
      <div className="food-detail-page">
        <Link to="/foods" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to food library
        </Link>
        <EmptyState
          title="Food not available"
          message={error || "We could not load this food item."}
          action={
            <button type="button" className="outline-button" onClick={loadFood}>
              <RefreshCw size={15} aria-hidden="true" /> Try again
            </button>
          }
        />
      </div>
    );
  }

  const qty = number(quantity) || 1;
  const pCal = number(food.protein) * qty * 4;
  const cCal = number(food.carbs) * qty * 4;
  const fCal = number(food.fats) * qty * 9;
  const macroCalSum = pCal + cCal + fCal;
  const pShare = macroCalSum > 0 ? Math.round((pCal / macroCalSum) * 100) : 0;
  const cShare = macroCalSum > 0 ? Math.round((cCal / macroCalSum) * 100) : 0;
  const fShare = macroCalSum > 0 ? Math.max(0, 100 - pShare - cShare) : 0;

  const microRows = [
    ["Fiber", food.fiber, "g"],
    ["Sugar", food.sugar, "g"],
    ["Saturated fat", food.saturatedFat, "g"],
    ["Cholesterol", food.cholesterol, "mg"],
    ["Sodium", food.sodium, "mg"],
    ["Potassium", food.potassium, "mg"],
    ["Vitamin C", food.vitaminC, "mg"],
    ["Calcium", food.calcium, "mg"],
    ["Iron", food.iron, "mg"]
  ];

  return (
    <div className="food-detail-page">
      <Link to="/foods" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Back to food library
      </Link>

      <div className="food-detail-layout">
        <div className="food-detail-left">
          <div className="food-detail-photo">
            <img
              src={food.image || foodFallbackImg}
              alt={food.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = foodFallbackImg;
              }}
            />
            <span className="photo-caption">
              {food.servingSize || 100} {food.servingUnit || "g"} PER SERVING
            </span>
          </div>

          <div className="track-controls-box">
            <div className="track-box-head">
              <h3>Log to daily track</h3>
              <span>
                <Flame size={15} aria-hidden="true" /> {Math.round(number(food.calories) * qty)} kcal
              </span>
            </div>

            <div className="serving-row">
              <label htmlFor="detail-quantity">Servings</label>
              <div className="quantity-control">
                <button
                  type="button"
                  aria-label="Decrease servings"
                  onClick={() => setQuantity((q) => Math.max(0.5, round1(number(q) - 0.5)))}
                >
                  −
                </button>
                <input
                  id="detail-quantity"
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(0.5, number(e.target.value) || 0.5))}
                />
                <button
                  type="button"
                  aria-label="Increase servings"
                  onClick={() => setQuantity((q) => round1(number(q) + 0.5))}
                >
                  +
                </button>
              </div>
            </div>

            <div className="serving-row">
              <label htmlFor="detail-date">Log date</label>
              <input
                id="detail-date"
                type="date"
                className="detail-date-input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value || toIsoDate())}
              />
            </div>

            <button
              type="button"
              className="primary-button add-track-button"
              onClick={handleAdd}
              disabled={saving}
            >
              <Plus size={17} aria-hidden="true" />
              {saving ? "Adding to daily track..." : "Add to my daily track"}
            </button>

            {saveMessage && (
              <div className="success-message dashboard-toast" role="status">
                <span className="inline-flex-row">
                  <CheckCircle2 size={16} aria-hidden="true" /> {saveMessage}
                </span>
                <Link to="/my-track" className="view-all">
                  View track <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}

            {saveError && (
              <div className="form-error" role="alert">
                {saveError}
              </div>
            )}
          </div>
        </div>

        <div className="food-detail-copy">
          <div className="detail-badges">
            <span className="eyebrow">{food.category || "FOOD LIBRARY"}</span>
            <span className={`diet-pill ${food.foodType === "Non-Vegetarian" ? "diet-nonveg" : "diet-veg"}`}>
              <i aria-hidden="true" />
              {food.foodType || "Vegetarian"}
            </span>
          </div>

          <h1>
            {food.name}
            <span>.</span>
          </h1>
          <p className="detail-description">
            Nutritional values below scale automatically for {qty}{" "}
            {qty === 1 ? "serving" : "servings"} ({round1(number(food.servingSize || 100) * qty)}{" "}
            {food.servingUnit || "g"}).
          </p>

          <div className="detail-calories">
            <Flame size={22} aria-hidden="true" />
            <strong>{Math.round(number(food.calories) * qty)}</strong>
            <span>kcal total energy</span>
          </div>

          <div className="detail-macro-grid">
            <div className="detail-macro-card tone-sage">
              <b>{round1(number(food.protein) * qty)}g</b>
              <span>PROTEIN ({pShare}%)</span>
            </div>
            <div className="detail-macro-card tone-lime">
              <b>{round1(number(food.carbs) * qty)}g</b>
              <span>CARBS ({cShare}%)</span>
            </div>
            <div className="detail-macro-card tone-rose">
              <b>{round1(number(food.fats) * qty)}g</b>
              <span>FATS ({fShare}%)</span>
            </div>
            <div className="detail-macro-card tone-cream">
              <b>{round1(number(food.fiber) * qty)}g</b>
              <span>FIBRE</span>
            </div>
          </div>

          {macroCalSum > 0 && (
            <div className="macro-ratio-bar-wrap">
              <div className="macro-ratio-labels">
                <span>Energy composition</span>
                <span>
                  {pShare}% Protein · {cShare}% Carbs · {fShare}% Fats
                </span>
              </div>
              <div className="macro-ratio-bar" aria-hidden="true">
                <span className="ratio-protein" style={{ width: `${pShare}%` }} />
                <span className="ratio-carbs" style={{ width: `${cShare}%` }} />
                <span className="ratio-fats" style={{ width: `${fShare}%` }} />
              </div>
            </div>
          )}

          <div className="micronutrient-panel">
            <h3>Complete nutrition facts</h3>
            <div className="micronutrient-grid">
              {microRows.map(([label, val, unit]) => (
                <div className="micro-row" key={label}>
                  <span>{label}</span>
                  <b>
                    {round1(number(val) * qty)} {unit}
                  </b>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-note">
            <Leaf size={17} aria-hidden="true" />
            <span>
              Logs food, quantity, and date to your daily track. (Meal category labels are not stored by the current backend track schema.)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
