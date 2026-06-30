import { FormEvent, useMemo, useState } from "react";

type RecommendationCategory = "hotels" | "routes" | "restaurants" | "attractions";
type TripStyle = "relaxed" | "balanced" | "packed";

interface RecommendationItem {
  id: string;
  title: string;
  description: string;
  reason: string;
  tags: string[];
  priceLevel: "$" | "$$" | "$$$";
}

interface ItineraryDay {
  day: number;
  date: string;
  title: string;
  activities: string[];
}

interface TripPlanResponse {
  tripId: string;
  origin: string;
  destination: string;
  tripStyle: TripStyle;
  durationDays: number;
  summary: string;
  estimatedBudget: {
    currency: "USD";
    total: number;
    lodging: number;
    food: number;
    activities: number;
    transit: number;
  };
  itinerary: ItineraryDay[];
  recommendations: Record<RecommendationCategory, RecommendationItem[]>;
  recommendationSource: "static-demo-data";
  disclaimer: string;
}

interface TripFormState {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  tripStyle: TripStyle;
  interests: string[];
}

const tripApiBaseUrl = import.meta.env.VITE_TRIP_API_BASE_URL ?? "http://localhost:3000";

const interestOptions = ["food", "culture", "views", "shopping", "art", "history", "nightlife", "parks"];
const tripStyleOptions: { value: TripStyle; label: string; description: string }[] = [
  {
    value: "relaxed",
    label: "Relaxed",
    description: "Calmer days with easy pacing and low-friction stops."
  },
  {
    value: "balanced",
    label: "Balanced",
    description: "A steady mix of headline sights, food, and downtime."
  },
  {
    value: "packed",
    label: "Packed",
    description: "High-energy routes with more landmarks and evening options."
  }
];

const tripStyleLabels: Record<TripStyle, string> = {
  relaxed: "Relaxed",
  balanced: "Balanced",
  packed: "Packed"
};

const categoryLabels: Record<RecommendationCategory, string> = {
  hotels: "Hotels",
  routes: "Routes",
  restaurants: "Restaurants",
  attractions: "Attractions"
};

const categoryDescriptions: Record<RecommendationCategory, string> = {
  hotels: "Places to stay",
  routes: "Static day routes",
  restaurants: "Food stops",
  attractions: "Things to see"
};

const initialFormState: TripFormState = {
  origin: "Seattle",
  destination: "Tokyo",
  startDate: "2026-09-10",
  endDate: "2026-09-17",
  budget: 2500,
  tripStyle: "balanced",
  interests: ["food", "culture"]
};

function normalizeTripStyle(value: unknown): TripStyle {
  return value === "relaxed" || value === "packed" || value === "balanced" ? value : "balanced";
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function App() {
  const [formState, setFormState] = useState<TripFormState>(initialFormState);
  const [tripPlan, setTripPlan] = useState<TripPlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedInterestText = useMemo(
    () => formState.interests.length > 0 ? formState.interests.join(", ") : "balanced discovery",
    [formState.interests]
  );

  function updateField<Key extends keyof TripFormState>(key: Key, value: TripFormState[Key]) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  function toggleInterest(interest: string) {
    setFormState((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest]
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    const submittedFormState = {
      ...formState,
      tripStyle: normalizeTripStyle(formState.tripStyle)
    };

    try {
      const response = await fetch(`${tripApiBaseUrl}/api/trips/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submittedFormState)
      });

      const payload = await response.json() as Partial<TripPlanResponse> & { message?: string; error?: string };

      if (!response.ok) {
        throw new Error(payload.message ?? payload.error ?? "Trip Planning API returned an error.");
      }

      setTripPlan({
        ...(payload as TripPlanResponse),
        tripStyle: normalizeTripStyle(payload.tripStyle ?? submittedFormState.tripStyle)
      });
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to plan trip right now.");
      setTripPlan(null);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-section" aria-labelledby="page-title">
        <div className="route-ribbon" aria-hidden="true">
          <span>SEA</span>
          <i />
          <span>TYO</span>
          <i />
          <span>PAR</span>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Three-repo demo · Static recommendations</p>
          <h1 id="page-title">Plan a trip across services, not spreadsheets.</h1>
          <p className="hero-text">
            A React UI talks to a Trip Planning API, which composes suggestions from a separate static Recommendation Engine.
            The “AI-style” picks are purposely deterministic for demos.
          </p>
        </div>
        <aside className="service-card" aria-label="Demo service map">
          <div>
            <span className="service-dot web" /> Web UI
          </div>
          <div>
            <span className="service-dot api" /> Trip API
          </div>
          <div>
            <span className="service-dot rec" /> Static Recommendations
          </div>
        </aside>
      </section>

      <section className="planner-grid">
        <form className="trip-form" onSubmit={handleSubmit}>
          <div className="form-heading">
            <p className="eyebrow">Trip request</p>
            <h2>Set the route</h2>
          </div>

          <label>
            Origin
            <input value={formState.origin} onChange={(event) => updateField("origin", event.target.value)} required />
          </label>

          <label>
            Destination
            <input value={formState.destination} onChange={(event) => updateField("destination", event.target.value)} required />
          </label>

          <div className="form-row">
            <label>
              Start date
              <input type="date" value={formState.startDate} onChange={(event) => updateField("startDate", event.target.value)} required />
            </label>
            <label>
              End date
              <input type="date" value={formState.endDate} onChange={(event) => updateField("endDate", event.target.value)} required />
            </label>
          </div>

          <label>
            Budget in USD
            <input
              type="number"
              min="1"
              value={formState.budget}
              onChange={(event) => updateField("budget", Number(event.target.value))}
              required
            />
          </label>

          <fieldset>
            <legend>Interests</legend>
            <div className="interest-list">
              {interestOptions.map((interest) => (
                <button
                  className={formState.interests.includes(interest) ? "interest-chip selected" : "interest-chip"}
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  type="button"
                >
                  {interest}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Trip style</legend>
            <div className="trip-style-list">
              {tripStyleOptions.map((option) => (
                <label
                  className={formState.tripStyle === option.value ? "trip-style-option selected" : "trip-style-option"}
                  key={option.value}
                >
                  <input
                    checked={formState.tripStyle === option.value}
                    name="tripStyle"
                    onChange={() => updateField("tripStyle", option.value)}
                    type="radio"
                    value={option.value}
                  />
                  <span>{option.label}</span>
                  <small>{option.description}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <button className="submit-button" disabled={isLoading} type="submit">
            {isLoading ? "Planning route…" : "Plan demo trip"}
          </button>

          {error && <p className="error-message" role="alert">{error}</p>}
        </form>

        <section className="result-panel" aria-live="polite">
          {!tripPlan ? (
            <div className="empty-state">
              <p className="eyebrow">Ready when services are</p>
              <h2>{formState.origin} → {formState.destination}</h2>
              <p>
                Submit a request to see a {tripStyleLabels[formState.tripStyle].toLowerCase()} itinerary tuned for {selectedInterestText}.
                Start Repo 3, then Repo 2, then this UI.
              </p>
            </div>
          ) : (
            <div className="trip-result">
              <div className="result-header">
                <p className="eyebrow">Trip ID {tripPlan.tripId}</p>
                <h2>{tripPlan.origin} → {tripPlan.destination}</h2>
                <span className="trip-style-badge">{tripStyleLabels[tripPlan.tripStyle]} style</span>
                <p>{tripPlan.summary}</p>
              </div>

              <div className="budget-card">
                <span>Total estimate</span>
                <strong>{formatCurrency(tripPlan.estimatedBudget.total)}</strong>
                <div className="budget-breakdown">
                  <span>Lodging {formatCurrency(tripPlan.estimatedBudget.lodging)}</span>
                  <span>Food {formatCurrency(tripPlan.estimatedBudget.food)}</span>
                  <span>Activities {formatCurrency(tripPlan.estimatedBudget.activities)}</span>
                  <span>Transit {formatCurrency(tripPlan.estimatedBudget.transit)}</span>
                </div>
              </div>

              <div className="itinerary-list">
                <h3>Itinerary preview</h3>
                {tripPlan.itinerary.map((day) => (
                  <article className="day-card" key={`${day.day}-${day.date}`}>
                    <span>Day {day.day} · {day.date}</span>
                    <h4>{day.title}</h4>
                    <ul>
                      {day.activities.map((activity) => <li key={activity}>{activity}</li>)}
                    </ul>
                  </article>
                ))}
              </div>

              <div className="recommendation-board">
                {(Object.keys(categoryLabels) as RecommendationCategory[]).map((category) => (
                  <section className="recommendation-column" key={category}>
                    <div className="column-heading">
                      <p>{categoryDescriptions[category]}</p>
                      <h3>{categoryLabels[category]}</h3>
                    </div>
                    {tripPlan.recommendations[category].map((item) => (
                      <article className="recommendation-card" key={item.id}>
                        <div className="card-title-row">
                          <h4>{item.title}</h4>
                          <span>{item.priceLevel}</span>
                        </div>
                        <p>{item.description}</p>
                        <small>{item.reason}</small>
                      </article>
                    ))}
                  </section>
                ))}
              </div>

              <p className="disclaimer">{tripPlan.disclaimer} Source: {tripPlan.recommendationSource}.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default App;
