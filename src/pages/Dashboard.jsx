
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Beef,
  CalendarCheck2,
  Droplets,
  Flame,
  Leaf,
  RefreshCw,
  Sparkles,
  Utensils,
  Wheat
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import StatTile from "../components/StatTile";
import FoodCard from "../components/FoodCard";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

import { useAuth } from "../context/AuthContext";
import { getFoods } from "../services/foodService";
import { addTrack, getUserTrack } from "../services/trackService";
import { getErrorMessage } from "../services/api";

import {
  calcTrackMacros,
  getTimeGreeting,
  greetingName,
  number,
  round1,
  toBackendTrackDate,
  toIsoDate
} from "../utils/format";

import dashboardBannerImg from "../assets/dashboard-banner.jpg";
import heroPlateImg from "../assets/hero-plate.jpg";
import foodFallbackImg from "../assets/food-fallback.jpg";

import "../styles/dashboard.css";

const REFERENCE_CALORIE_GUIDE = 2000;

export default function Dashboard() {
  const { user } = useAuth();

  const [foods, setFoods] = useState([]);
  const [todayTracks, setTodayTracks] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionBanner, setActionBanner] = useState("");

  const todayIso = useMemo(() => toIsoDate(), []);

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    try {
      const [foodsRes, todayRes, allRes] = await Promise.allSettled([
        getFoods(),
        getUserTrack(user.id, todayIso),
        getUserTrack(user.id)
      ]);

      const errors = [];

      if (foodsRes.status === "fulfilled") {
        setFoods(foodsRes.value);
      } else {
        setFoods([]);
        errors.push(getErrorMessage(foodsRes.reason));
      }

      if (todayRes.status === "fulfilled") {
        setTodayTracks(todayRes.value);
      } else {
        setTodayTracks([]);
        errors.push(getErrorMessage(todayRes.reason));
      }

      if (allRes.status === "fulfilled") {
        setAllTracks(allRes.value);
      } else {
        setAllTracks([]);
      }

      if (errors.length) {
        setError(errors[0]);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id, todayIso]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const totals = useMemo(
    () => calcTrackMacros(todayTracks),
    [todayTracks]
  );

  const macroCalorieSplit = useMemo(() => {
    const pCal = totals.protein * 4;
    const cCal = totals.carbs * 4;
    const fCal = totals.fats * 9;

    const sum = pCal + cCal + fCal;

    return {
      proteinPct: sum > 0 ? Math.round((pCal / sum) * 100) : 0,
      carbsPct: sum > 0 ? Math.round((cCal / sum) * 100) : 0,
      fatsPct: sum > 0 ? Math.round((fCal / sum) * 100) : 0,
      hasData: sum > 0,

      donut:
        sum > 0
          ? [
              {
                name: "Protein",
                value: Math.round(pCal),
                grams: round1(totals.protein),
                color: "#2E7D32"
              },
              {
                name: "Carbs",
                value: Math.round(cCal),
                grams: round1(totals.carbs),
                color: "#4CAF50"
              },
              {
                name: "Fats",
                value: Math.round(fCal),
                grams: round1(totals.fats),
                color: "#0288D1"
              }
            ]
          : [
              {
                name: "Empty",
                value: 1,
                grams: 0,
                color: "#E8F5E9"
              }
            ]
    };
  }, [totals]);

  // Weekly calorie and entry statistics
  const weeklyStats = useMemo(() => {
    const dayTotals = new Map();
    const dayCounts = new Map();

    allTracks.forEach((entry) => {
      const food =
        entry?.foodId && typeof entry.foodId === "object"
          ? entry.foodId
          : entry || {};

      const qty = number(entry?.quantity) || 1;
      const kcal = number(food.calories) * qty;
      const dateKey = entry?.date || "";

      dayTotals.set(
        dateKey,
        (dayTotals.get(dateKey) || 0) + kcal
      );

      dayCounts.set(
        dateKey,
        (dayCounts.get(dateKey) || 0) + 1
      );
    });

    const days = [];
    let weeklySum = 0;
    let activeDays = 0;

    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - offset);

      const backendKey = toBackendTrackDate(d);

      const shortDay = new Intl.DateTimeFormat("en-US", {
        weekday: "short"
      }).format(d);

      const cal = Math.round(dayTotals.get(backendKey) || 0);
      const count = dayCounts.get(backendKey) || 0;

      if (cal > 0) activeDays += 1;

      weeklySum += cal;

      days.push({
        day: shortDay,
        date: backendKey,
        calories: cal,
        entries: count
      });
    }

    return {
      days,
      weeklySum,
      dailyAvg:
        activeDays > 0
          ? Math.round(weeklySum / activeDays)
          : 0
    };
  }, [allTracks]);

  const recentEntries = useMemo(() => {
    return [...allTracks]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 4);
  }, [allTracks]);

  const handleQuickAdd = async (food) => {
    setActionBanner("");

    await addTrack({
      userId: user.id,
      foodId: food._id,
      date: toBackendTrackDate(todayIso),
      quantity: 1
    });

    setActionBanner(`Added ${food.name} to today's plate.`);

    const [todayRes, allRes] = await Promise.all([
      getUserTrack(user.id, todayIso),
      getUserTrack(user.id)
    ]);

    setTodayTracks(todayRes);
    setAllTracks(allRes);
  };

  const calorieProgress = Math.min(
    100,
    Math.round(
      (totals.calories / REFERENCE_CALORIE_GUIDE) * 100
    )
  );

  const tooltipStyle = {
    borderRadius: 10,
    border: "1px solid #DCE8DE",
    backgroundColor: "#FFFFFF",
    fontSize: 12
  };

  return (
    <div className="dashboard-page">

      {/* Hero Banner */}

      <section
        className="dashboard-hero"
        style={{ "--hero-bg": `url(${dashboardBannerImg})` }}
      >
        <div className="hero-overlay" aria-hidden="true" />

        <div className="hero-content">

          <div className="hero-pill-row">

            <span className="hero-kicker">
              <Sparkles size={13} aria-hidden="true" />
              TODAY'S COMPASS
            </span>

            <span className="hero-live-kcal">
              <Flame size={13} aria-hidden="true" />
              {Math.round(totals.calories).toLocaleString()} kcal logged today
            </span>

          </div>

          <h1>
            {getTimeGreeting()}, <em>{greetingName(user)}</em>.
          </h1>

          <p>
            Stay connected to what nourishes you. Review your
            daily macro balance, explore whole foods, and log
            every meal effortlessly.
          </p>

          <div className="hero-cta-group">

            <Link to="/foods" className="hero-primary-cta">
              Explore food journal
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link to="/my-track" className="hero-secondary-cta">
              <CalendarCheck2 size={16} aria-hidden="true" />
              My daily track
            </Link>

          </div>
        </div>

        <div className="hero-showcase">

          <div className="hero-plate-card">

            <div className="plate-ring">
              <div className="plate-inner">
                <img
                  src={heroPlateImg}
                  alt="Fresh balanced grain and vegetable bowl"
                />
              </div>
            </div>

            <div className="hero-plate-stats">

              <div>
                <span>ENTRIES TODAY</span>
                <strong>{todayTracks.length}</strong>
              </div>

              <div>
                <span>FIBER</span>
                <strong>{round1(totals.fiber)}g</strong>
              </div>

              <div>
                <span>GUIDE</span>
                <strong>{calorieProgress}%</strong>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Error Message */}

      {error && (
        <div className="preview-notice warning-notice" role="alert">
          <span>{error}</span>

          <button
            type="button"
            className="retry-link"
            onClick={loadDashboard}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Success Message */}

      {actionBanner && (
        <div className="success-message dashboard-toast" role="status">
          <span>{actionBanner}</span>

          <Link to="/my-track" className="view-all">
            View today's track
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}

      {loading ? (
        <LoadingState message="Gathering today's nutrition summary..." />
      ) : (
        <>

          {/* Nutrition Snapshot */}

          <section className="section-heading">

            <div>
              <span className="eyebrow">
                TODAY'S NUTRITION SNAPSHOT
              </span>

              <h2>Calories &amp; macronutrients</h2>
            </div>

            <span className="section-date">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric"
              })}
            </span>

          </section>

          {/* Statistics */}

          <section className="stats-grid">

            <StatTile
              label="Total calories"
              value={Math.round(totals.calories).toLocaleString()}
              unit="kcal"
              progress={calorieProgress}
              note={`${calorieProgress}% of ${REFERENCE_CALORIE_GUIDE.toLocaleString()} kcal reference guide`}
              icon={Flame}
              tone="cream"
            />

            <StatTile
              label="Protein"
              value={round1(totals.protein)}
              unit="g"
              progress={macroCalorieSplit.proteinPct}
              note={
                macroCalorieSplit.hasData
                  ? `${macroCalorieSplit.proteinPct}% of today's macro energy`
                  : "Log meals to calculate share"
              }
              icon={Beef}
              tone="sage"
            />

            <StatTile
              label="Carbohydrates"
              value={round1(totals.carbs)}
              unit="g"
              progress={macroCalorieSplit.carbsPct}
              note={
                macroCalorieSplit.hasData
                  ? `${macroCalorieSplit.carbsPct}% of today's macro energy`
                  : "Log meals to calculate share"
              }
              icon={Wheat}
              tone="lime"
            />

            <StatTile
              label="Healthy fats"
              value={round1(totals.fats)}
              unit="g"
              progress={macroCalorieSplit.fatsPct}
              note={
                macroCalorieSplit.hasData
                  ? `${macroCalorieSplit.fatsPct}% of today's macro energy`
                  : "Log meals to calculate share"
              }
              icon={Droplets}
              tone="rose"
            />

          </section>

          {/* Charts */}

          <section className="insights-grid">

            {/* Weekly Calorie Chart */}

            <div className="panel calorie-panel">

              <div className="panel-heading">

                <div>
                  <span className="eyebrow">
                    WEEKLY TRACKING TREND
                  </span>

                  <h3>7-day calorie intake</h3>
                </div>

                <span className="chart-period">
                  AVG {weeklyStats.dailyAvg.toLocaleString()} KCAL / ACTIVE DAY
                </span>

              </div>

              <div className="chart-summary">

                <strong>
                  {weeklyStats.weeklySum.toLocaleString()}
                </strong>

                <span>
                  kcal total
                  <small>across the past 7 days</small>
                </span>

                <span className="chart-summary-tag">
                  ● REAL LOGS
                </span>

              </div>

              <div className="chart-area">

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart
                    data={weeklyStats.days}
                    margin={{
                      top: 10,
                      right: 8,
                      left: -18,
                      bottom: 0
                    }}
                  >

                    <defs>
                      <linearGradient
                        id="calFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#2E7D32"
                          stopOpacity={0.28}
                        />

                        <stop
                          offset="100%"
                          stopColor="#2E7D32"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      vertical={false}
                      stroke="#E1EAE3"
                      strokeDasharray="3 5"
                    />

                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#78909C",
                        fontSize: 12
                      }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#78909C",
                        fontSize: 11
                      }}
                      width={48}
                    />

                    <Tooltip
                      formatter={(val) => [`${val} kcal`, "Intake"]}
                      labelFormatter={(label, payload) =>
                        payload?.[0]?.payload?.date
                          ? `${label} (${payload[0].payload.date})`
                          : label
                      }
                      contentStyle={tooltipStyle}
                    />

                    <Area
                      type="monotone"
                      dataKey="calories"
                      stroke="#2E7D32"
                      strokeWidth={2.5}
                      fill="url(#calFill)"
                      activeDot={{
                        r: 5,
                        fill: "#4CAF50"
                      }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

              <div className="chart-foot">

                <span>
                  <i />
                  Derived from your saved MongoDB track entries
                </span>

                <span>
                  {allTracks.length} total logs recorded
                </span>

              </div>

            </div>

            {/* Macro Balance Chart */}

            <div className="panel balance-panel">

              <div className="panel-heading">

                <div>
                  <span className="eyebrow">
                    MACRO BALANCE
                  </span>

                  <h3>Today's calorie split</h3>
                </div>

                <span className="intention-icon" aria-hidden="true">
                  <Leaf size={18} />
                </span>

              </div>

              <div className="donut-wrap">

                <ResponsiveContainer width="100%" height={180}>

                  <PieChart>

                    <Pie
                      data={macroCalorieSplit.donut}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={54}
                      outerRadius={76}
                      paddingAngle={macroCalorieSplit.hasData ? 4 : 0}
                      stroke="none"
                    >

                      {macroCalorieSplit.donut.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}

                    </Pie>

                    {macroCalorieSplit.hasData && (
                      <Tooltip
                        formatter={(value, name, props) => [
                          `${value} kcal (${props.payload.grams}g)`,
                          name
                        ]}
                        contentStyle={tooltipStyle}
                      />
                    )}

                  </PieChart>

                </ResponsiveContainer>

                <div className="donut-center">
                  <strong>{calorieProgress}%</strong>
                  <span>daily guide</span>
                </div>

              </div>

              <div className="macro-legend">

                <div className="macro-legend-row">
                  <span className="legend-dot dot-protein" />
                  <span>Protein</span>
                  <b>{round1(totals.protein)}g</b>
                  <small>{macroCalorieSplit.proteinPct}%</small>
                </div>

                <div className="macro-legend-row">
                  <span className="legend-dot dot-carbs" />
                  <span>Carbs</span>
                  <b>{round1(totals.carbs)}g</b>
                  <small>{macroCalorieSplit.carbsPct}%</small>
                </div>

                <div className="macro-legend-row">
                  <span className="legend-dot dot-fats" />
                  <span>Fats</span>
                  <b>{round1(totals.fats)}g</b>
                  <small>{macroCalorieSplit.fatsPct}%</small>
                </div>

              </div>

              <Link to="/my-track" className="panel-link">
                Inspect today's plate
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

            </div>

          </section>

          {/* Recent Entries */}

          <section className="recent-entries-section">

            <div className="section-heading">

              <div>
                <span className="eyebrow">
                  RECENTLY LOGGED
                </span>

                <h2>Recent food entries</h2>
              </div>

              <Link to="/my-track" className="view-all">
                Open daily track
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

            </div>

            {recentEntries.length > 0 ? (

              <div className="recent-entries-grid">

                {recentEntries.map((entry, idx) => {

                  const food =
                    entry?.foodId &&
                    typeof entry.foodId === "object"
                      ? entry.foodId
                      : null;

                  const qty = number(entry?.quantity) || 1;

                  const kcal = Math.round(
                    number(food?.calories) * qty
                  );

                  return (

                    <div
                      className="recent-entry-card"
                      key={entry._id || idx}
                    >

                      <div className="recent-entry-thumb">

                        {food?.image ? (

                          <img
                            src={food.image}
                            alt={food.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = foodFallbackImg;
                            }}
                          />

                        ) : (

                          <Utensils size={18} aria-hidden="true" />

                        )}

                      </div>

                      <div className="recent-entry-info">

                        <b>
                          {food?._id ? (
                            <Link to={`/foods/${food._id}`}>
                              {food.name}
                            </Link>
                          ) : (
                            food?.name || "Food entry"
                          )}
                        </b>

                        <span>
                          {qty} {qty === 1 ? "serving" : "servings"}
                          {" · "}
                          {entry.date || "Logged"}
                        </span>

                      </div>

                      <div className="recent-entry-kcal">
                        <strong>{kcal}</strong>
                        <span>kcal</span>
                      </div>

                    </div>

                  );

                })}

              </div>

            ) : (

              <EmptyState
                title="No recent food entries yet"
                message="Explore the food journal and log your first meal to start populating your charts."
                action={
                  <Link to="/foods" className="primary-button">
                    Browse food journal
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                }
              />

            )}

          </section>

          {/* Food Library */}

          <section className="section-heading food-section-heading">

            <div>
              <span className="eyebrow">
                FROM YOUR FOOD LIBRARY
              </span>

              <h2>Quick add to today's plate</h2>
            </div>

            <Link to="/foods" className="view-all">
              View all foods
              <ArrowRight size={15} aria-hidden="true" />
            </Link>

          </section>

          {foods.length > 0 ? (

            <section className="food-preview-grid">

              {foods.slice(0, 3).map((food) => (
                <FoodCard
                  key={food._id}
                  food={food}
                  onAdd={handleQuickAdd}
                />
              ))}

            </section>

          ) : (

            <EmptyState
              title="Your food library is empty"
              message="No foods have been returned from the database yet."
            />

          )}

        </>
      )}

      <div className="dashboard-footer">
        <span aria-hidden="true">✳</span>
        NUTRIFY IS A REMINDER TO CARE FOR YOURSELF, NOT A RULEBOOK.
      </div>

    </div>
  );
}
