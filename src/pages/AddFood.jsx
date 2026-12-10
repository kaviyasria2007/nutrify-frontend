import { useState } from "react";
import { ArrowLeft, CheckCircle2, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { addFood } from "../services/foodService";
import { getErrorMessage } from "../services/api";
import FoodCard from "../components/FoodCard";
import "../styles/admin.css";

const CATEGORIES = ["Fruits", "Indian Dishes", "Grains", "South Indian"];
const FOOD_TYPES = ["Vegetarian", "Non-Vegetarian"];

const initial = {
  name: "",
  category: "Fruits",
  image: "",
  servingSize: "100",
  servingUnit: "g",
  calories: "",
  protein: "",
  carbs: "",
  fats: "",
  fiber: "",
  sugar: "",
  saturatedFat: "",
  cholesterol: "",
  sodium: "",
  potassium: "",
  vitaminC: "",
  calcium: "",
  iron: "",
  foodType: "Vegetarian"
};

const NUTRITION_FIELDS = [
  ["calories", "Calories (kcal)"],
  ["protein", "Protein (g)"],
  ["carbs", "Carbohydrates (g)"],
  ["fats", "Fats (g)"],
  ["fiber", "Fibre (g)"],
  ["sugar", "Sugar (g)"],
  ["saturatedFat", "Saturated fat (g)"],
  ["cholesterol", "Cholesterol (mg)"],
  ["sodium", "Sodium (mg)"],
  ["potassium", "Potassium (mg)"],
  ["vitaminC", "Vitamin C (mg)"],
  ["calcium", "Calcium (mg)"],
  ["iron", "Iron (mg)"]
];

const NUMERIC_KEYS = ["servingSize", ...NUTRITION_FIELDS.map(([key]) => key)];

export default function AddFood() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.name.trim().length < 3) {
      setError("Food name must be at least 3 characters.");
      return;
    }
    if (!form.image.trim()) {
      setError("Image URL is required.");
      return;
    }
    for (const [key, label] of NUTRITION_FIELDS) {
      if (form[key] === "" || Number(form[key]) < 0 || Number.isNaN(Number(form[key]))) {
        setError(`Please enter a valid non-negative number for ${label}.`);
        return;
      }
    }

    setBusy(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        image: form.image.trim(),
        servingUnit: form.servingUnit.trim() || "g"
      };
      NUMERIC_KEYS.forEach((key) => {
        payload[key] = Number(payload[key]) || 0;
      });
      await addFood(payload);
      setSuccess(`"${payload.name}" added to the food library successfully.`);
      setForm(initial);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const previewFood = {
    name: form.name.trim() || "New Food Item",
    category: form.category,
    foodType: form.foodType,
    image: form.image.trim(),
    servingSize: form.servingSize || 100,
    servingUnit: form.servingUnit || "g",
    calories: Number(form.calories) || 0,
    protein: Number(form.protein) || 0,
    carbs: Number(form.carbs) || 0,
    fats: Number(form.fats) || 0
  };

  return (
    <div className="add-food-page">
      <Link to="/admin" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Back to studio
      </Link>

      <div className="page-intro">
        <span className="eyebrow">GROW THE FOOD LIBRARY</span>
        <h1>
          Add something <em>good.</em>
        </h1>
        <p>Every field matches the backend food schema and previews live as you enter details.</p>
      </div>

      <div className="add-food-layout">
        <form className="food-form-card" onSubmit={submit} noValidate>
          <div className="form-section-title">
            <span>01</span>
            <div>
              <h2>Food identity</h2>
              <p>Start with the essentials.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="field full-field">
              <label htmlFor="food-name">Food name *</label>
              <input
                id="food-name"
                name="name"
                value={form.name}
                onChange={update}
                placeholder="e.g. Masala Dosa"
                minLength={3}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="food-category">Category *</label>
              <select id="food-category" name="category" value={form.category} onChange={update}>
                {CATEGORIES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="food-type">Food type *</label>
              <select id="food-type" name="foodType" value={form.foodType} onChange={update}>
                {FOOD_TYPES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="field full-field">
              <label htmlFor="food-image">Image URL *</label>
              <input
                id="food-image"
                type="url"
                name="image"
                value={form.image}
                onChange={update}
                placeholder="https://images.unsplash.com/..."
                required
              />
            </div>

            <div className="field">
              <label htmlFor="food-serving-size">Serving size *</label>
              <input
                id="food-serving-size"
                type="number"
                min="1"
                step="0.1"
                name="servingSize"
                value={form.servingSize}
                onChange={update}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="food-serving-unit">Serving unit *</label>
              <input
                id="food-serving-unit"
                name="servingUnit"
                value={form.servingUnit}
                onChange={update}
                placeholder="g, ml, piece..."
                required
              />
            </div>
          </div>

          <div className="form-section-title nutrition-section-title">
            <span>02</span>
            <div>
              <h2>Nutrition facts</h2>
              <p>Enter values per serving (all fields required by backend schema).</p>
            </div>
          </div>

          <div className="form-grid nutrition-input-grid">
            {NUTRITION_FIELDS.map(([name, label]) => (
              <div className="field" key={name}>
                <label htmlFor={`nutr-${name}`}>{label} *</label>
                <input
                  id={`nutr-${name}`}
                  type="number"
                  min="0"
                  step="0.1"
                  name={name}
                  value={form[name]}
                  onChange={update}
                  placeholder="0"
                  required
                />
              </div>
            ))}
          </div>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message dashboard-toast" role="status">
              <span className="inline-flex-row">
                <CheckCircle2 size={17} aria-hidden="true" />
                {success}
              </span>
              <Link to="/foods" className="view-all">
                View food library
              </Link>
            </div>
          )}

          <div className="form-submit-row">
            <span>Double check serving size and units before saving.</span>
            <button type="submit" className="primary-button" disabled={busy}>
              {busy ? "Saving..." : "Save food record"} <Plus size={17} aria-hidden="true" />
            </button>
          </div>
        </form>

        <aside className="add-food-preview" aria-label="Live card preview">
          <span className="eyebrow">LIVE CATALOGUE PREVIEW</span>
          <p className="preview-caption">How this food will appear in the Food Journal.</p>
          <FoodCard food={previewFood} />
        </aside>
      </div>
    </div>
  );
}
