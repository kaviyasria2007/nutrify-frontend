import { useState } from "react";
import { ArrowUpRight, Check, Flame, Loader2, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import foodFallbackImg from "../assets/food-fallback.jpg";

export default function FoodCard({ food, onAdd }) {
  const [status, setStatus] = useState("idle"); // idle | adding | added
  const image = food?.image || foodFallbackImg;
  const isNonVeg = food?.foodType === "Non-Vegetarian";

  const handleQuickAdd = async () => {
    if (!onAdd || status === "adding") return;
    setStatus("adding");
    try {
      await onAdd(food);
      setStatus("added");
      window.setTimeout(() => setStatus("idle"), 1800);
    } catch {
      setStatus("idle");
    }
  };

  return (
    <article className="food-card">
      <div className="food-image-wrap">
        <Link
          to={food?._id ? `/foods/${food._id}` : "/foods"}
          className="food-image-link"
          aria-label={`View nutrition details for ${food.name}`}
        >
          <img
            src={image}
            alt={food.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = foodFallbackImg;
            }}
          />
          <div className="food-image-scrim" aria-hidden="true" />
          <span className="food-category">{food.category || "Everyday"}</span>
          <span className="food-cal-badge">
            <Flame size={13} aria-hidden="true" />
            {food.calories || 0} kcal
          </span>
          <span className="food-open" aria-hidden="true">
            <ArrowUpRight size={15} />
          </span>
        </Link>
      </div>

      <div className="food-card-content">
        <div className="food-card-title">
          <h3>
            {food?._id ? (
              <Link to={`/foods/${food._id}`}>{food.name}</Link>
            ) : (
              food.name
            )}
          </h3>
          <span className={`diet-pill ${isNonVeg ? "diet-nonveg" : "diet-veg"}`}>
            <i aria-hidden="true" />
            {isNonVeg ? "Non-Veg" : "Veg"}
          </span>
        </div>

        <p className="food-serving-meta">
          Serving: {food.servingSize || "100"} {food.servingUnit || "g"}
        </p>

        <div className="food-macro-pills">
          <div className="macro-chip macro-protein">
            <span>Protein</span>
            <b>{food.protein || 0}g</b>
          </div>
          <div className="macro-chip macro-carbs">
            <span>Carbs</span>
            <b>{food.carbs || 0}g</b>
          </div>
          <div className="macro-chip macro-fats">
            <span>Fats</span>
            <b>{food.fats || 0}g</b>
          </div>
        </div>

        <div className="food-card-footer">
          {onAdd ? (
            <button
              type="button"
              className={`text-action ${status === "added" ? "is-added" : ""}`}
              onClick={handleQuickAdd}
              disabled={status === "adding"}
            >
              {status === "adding" && (
                <>
                  <Loader2 size={15} className="spin-icon" aria-hidden="true" /> Adding...
                </>
              )}
              {status === "added" && (
                <>
                  <Check size={15} aria-hidden="true" /> Logged to today
                </>
              )}
              {status === "idle" && (
                <>
                  <Plus size={15} aria-hidden="true" /> Add to today's plate
                </>
              )}
            </button>
          ) : (
            <div className="text-action preview-pill-btn">Preview Card</div>
          )}
        </div>
      </div>
    </article>
  );
}
