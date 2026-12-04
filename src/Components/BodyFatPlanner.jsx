import BodyFatTraining from "./BodyFatTraining";
import BodyFatProgress from "./BodyFatProgress";
import { localDay } from "../Utils/localDay";
import { useState } from "react";

const inputs = [
  ["age", "Age (years)", 18, 100],
  ["height", "Height (cm)", 120, 230],
  ["weight", "Current weight (kg)", 35, 300],
  ["current", "Current body fat (%)", 10, 65],
  ["target", "Target body fat (%)", 10, 64],
];

const targetMinimum = { male: 14, female: 22 };

function buildPlan(values, sex, activity, weeks, training) {
  const { age, height, weight, current, target } = values;
  if (target >= current) throw new Error("Enter a target below your current body fat percentage.");
  const targetWeight = weight * (1 - current / 100) / (1 - target / 100);
  // Lower targets are available as body-composition scenarios only.
  if (target < targetMinimum[sex]) {
    return { estimateOnly: true, target, targetWeight, estimatedLoss: weight - targetWeight };
  }
  if (targetWeight / (height / 100) ** 2 < 20) {
    throw new Error("The estimated target weight is below this planner’s supported range.");
  }

  const resting = 10 * weight + 6.25 * height - 5 * age + (sex === "female" ? -161 : 5);
  const maintenance = resting * activity;
  const requestedDeficit = (weight - targetWeight) * 7700 / (weeks * 7);
  const deficit = Math.min(400, maintenance * 0.12, maintenance - Math.max(1500, resting), Math.max(100, requestedDeficit));
  if (deficit < 100) throw new Error("The planner could not find a moderate starting deficit within its limits.");

  const calories = Math.ceil((maintenance - deficit) / 25) * 25;
  return {
    targetWeight, current, target, weight, weeks, training,
    routine: training === "gym" ? "Gym: Start with two full-body sessions on separate days. Try a leg press, dumbbell Romanian deadlift, chest press, and cable row." : "Street workout: Start with two full-body sessions on separate days. Try split squats, glute bridges, incline push-ups, and rows on a stable low bar if available.",
    start: localDay(),
    estimatedWeeks: Math.ceil((weight - targetWeight) * 7700 / ((maintenance - calories) * 7)),
    estimatedLoss: weight - targetWeight,
    maintenance: Math.round(maintenance / 25) * 25,
    calories,
    protein: Math.round(targetWeight * 1.6),
  };
}

export default function BodyFatPlanner({ accountId }) {
  const key = accountId == null ? null : "fittrack:body-fat:v1:" + accountId;
  const [saved, setSaved] = useState(() => {
    try { return key ? JSON.parse(localStorage.getItem(key)) : null; } catch { return null; }
  });
  const [view, setView] = useState(() => saved ? "dashboard" : "setup");
  const [plan, setPlan] = useState(null);

  function save(value) {
    try {
      if (key) localStorage.setItem(key, JSON.stringify(value));
      setSaved(value);
      return true;
    } catch {
      setError("This browser could not save your plan.");
      return false;
    }
  }
  const [sex, setSex] = useState("");
  const [error, setError] = useState("");

  function calculate(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(inputs.map(([key]) => [key, Number(data.get(key))]));
    try {
      setPlan(buildPlan(values, data.get("sex"), Number(data.get("activity")), Number(data.get("weeks")), data.get("training")));
      setError("");
    } catch (err) {
      setPlan(null);
      setError(err.message);
    }
  }

  const field = "w-full rounded-lg border border-gray-600 bg-gray-900 p-3 text-white";

  return (
    <section className="rounded-2xl border border-gray-700 bg-gray-900/70 p-4 sm:p-6" aria-label="Body fat planner">
      <nav aria-label="Body fat sections" className="fit-choice-group mb-6">
        <button type="button" className="fit-choice" aria-pressed={view === "setup"} onClick={() => setView("setup")}>Plan setup</button>
        <button type="button" className="fit-choice" aria-pressed={view === "dashboard"} disabled={!saved} onClick={() => setView("dashboard")}>Progress dashboard</button>
        <button type="button" className="fit-choice" aria-pressed={view === "training"} onClick={() => setView("training")}>Training programme</button>
      </nav>
      {view === "setup" && <>
      <h2 id="body-fat-title" className="text-2xl font-bold text-white">Body fat plan</h2>
      <p className="mt-2 text-sm text-gray-300">
        Enter a recent body fat estimate and a target. The planner is for adults. Ask a clinician for individual guidance if you are pregnant, breastfeeding, have an eating disorder history, or manage a condition affected by changes in diet or exercise.
      </p>

      <form onSubmit={calculate} onChange={() => { setPlan(null); setError(""); }} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {inputs.map(([key, label, min, max]) => (
            <label key={key} className="space-y-1 text-sm text-gray-200">
              <span className="block">{label}</span>
              <input required className={field} type="number" name={key} min={min} max={max} step={key === "age" ? 1 : 0.1} aria-describedby={key === "target" ? "body-fat-target-help" : undefined} />
              {key === "target" && (
                <span id="body-fat-target-help" className="block text-xs text-gray-300">
                  {sex ? `Minimum for a personalized FitTrack program: ${targetMinimum[sex]}%.` : "Select a profile to see the minimum target."}
                </span>
              )}
            </label>
          ))}
          <label className="space-y-1 text-sm text-gray-200">
            <span className="block">Sex used in calorie estimate</span>
            <select required name="sex" className={field} value={sex} onChange={(event) => setSex(event.target.value)}>
              <option value="" disabled>Select an option</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </label>
          <label className="space-y-1 text-sm text-gray-200">
            <span className="block">Usual activity</span>
            <select required name="activity" className={field} defaultValue="">
              <option value="" disabled>Select activity level</option>
              <option value="1.2">Mostly sedentary</option>
              <option value="1.375">Lightly active</option>
              <option value="1.55">Moderately active</option>
              <option value="1.725">Very active</option>
            </select>
          </label>
          <label className="space-y-1 text-sm text-gray-200">
            <span className="block">Training setup</span>
            <select required name="training" className={field} defaultValue="">
              <option value="" disabled>Select training type</option>
              <option value="gym">Gym</option>
              <option value="street">Street workout</option>
            </select>
          </label>
          <label className="space-y-1 text-sm text-gray-200">
            <span className="block">Time to reach your goal (weeks)</span>
            <input required className={field} type="number" name="weeks" min="4" max="104" step="1" />
          </label>
        </div>
        <label className="flex items-start gap-2 text-sm text-gray-200">
          <input type="checkbox" required className="mt-1" />
          <span>I am 18 or older and none of the conditions above apply to me.</span>
        </label>
        <button className="rounded-lg bg-green-400 px-5 py-3 font-bold text-gray-950" type="submit">Calculate my plan</button>
      </form>

      {error && <p role="alert" className="mt-4 text-red-300">{error}</p>}
      {plan?.estimateOnly && (
        <div role="status" className="mt-6 space-y-3 text-gray-200">
          <h3 className="text-xl font-bold">Body fat scenario</h3>
          <p>At {plan.target}% body fat, your estimated weight would be {plan.targetWeight.toFixed(1)} kg if your lean mass stayed the same. That corresponds to about {plan.estimatedLoss.toFixed(1)} kg of weight change.</p>
          <p>This target is below the range supported for a personalized FitTrack program. Discuss your goal with a qualified professional before planning a cut.</p>
        </div>
      )}
      {plan && !plan.estimateOnly && (
        <div aria-live="polite" className="mt-6 space-y-4 text-gray-200">
          <h3 className="text-xl font-bold">Your starting plan</h3>
          <dl className="grid grid-cols-2 gap-3">
            <div><dt>Estimated maintenance</dt><dd className="font-bold">{plan.maintenance} kcal/day</dd></div>
            <div><dt>Starting intake</dt><dd className="font-bold">{plan.calories} kcal/day</dd></div>
            <div><dt>Protein with strength training</dt><dd className="font-bold">About {plan.protein} g/day</dd></div>
            <div><dt>Estimated target weight</dt><dd className="font-bold">{plan.targetWeight.toFixed(1)} kg</dd></div>
          </dl>
          <p className="text-sm">The target corresponds to about {plan.estimatedLoss.toFixed(1)} kg of weight change if lean mass stays stable. Body fat measurements and calorie estimates vary. Use this as a starting scenario and reassess as you go.</p>
          <ol className="ml-5 list-decimal space-y-2 text-sm">
            <li>Start near the suggested intake and spread protein across meals. Choose foods you can reliably log in Meal diary.</li>
            <li>{plan.routine} Start with two controlled sets per movement and keep a few reps in reserve.</li>
            <li>For the first two weeks, track weekly average weight and exercise performance. Recheck body fat using the same method and conditions. Recalculate as your weight or activity changes.</li>
            <li>If weight drops quickly or training and energy suffer, ease the deficit. If the trend is flat over several weeks, review portions and activity before changing intake.</li>
          </ol>
          <p>Requested: {plan.weeks} weeks. Rough planning estimate: {plan.estimatedWeeks} weeks.</p>
          {plan.estimatedWeeks > plan.weeks && <p className="text-amber-300">Your requested timeline would need a larger deficit. This plan keeps the starting intake within its limits.</p>}
          <button type="button" className="rounded-lg bg-green-400 px-4 py-3 font-bold text-gray-950" onClick={() => {
            if (save({ plan, entries: [{ date: plan.start, weight: plan.weight, fat: plan.current }] })) {
              setView("dashboard");
              setPlan(null);
              setError("");
            }
          }}>{saved ? "Replace saved plan (reset history)" : "Start tracking this plan"}</button>
        </div>
      )}

      </>}
      {view === "dashboard" && saved && <BodyFatProgress key={saved.plan.start} {...saved} onSave={(entries) => save({ ...saved, entries })} />}

      {view === "training" && <BodyFatTraining accountId={accountId} training={saved?.plan.training ?? plan?.training} />}

      {view === "setup" && <details className="mt-6 text-sm text-gray-300">
        <summary className="cursor-pointer font-semibold">How the plan is calculated</summary>
        <p className="mt-2">The calorie estimate uses Mifflin–St Jeor resting expenditure multiplied by an activity estimate. The app caps the starting deficit at 12% of estimated maintenance or 400 kcal per day, whichever is lower, and applies an intake floor. Target weight assumes stable lean mass. The protein estimate uses target weight. The timeline uses a rough 7,700 kcal/kg planning approximation. Energy expenditure changes over time, so the timeline is indicative.</p>
        <ul className="mt-2 space-y-1">
          <li><a className="text-green-300 underline" href="https://pubmed.ncbi.nlm.nih.gov/2305711/">Mifflin et al. · Resting energy expenditure</a></li>
          <li><a className="text-green-300 underline" href="https://pubmed.ncbi.nlm.nih.gov/21558571/">Garthe et al. · Gradual weight loss in athletes</a></li>
          <li><a className="text-green-300 underline" href="https://pubmed.ncbi.nlm.nih.gov/28698222/">Morton et al. · Protein and resistance training</a></li>
          <li><a className="text-green-300 underline" href="https://pubmed.ncbi.nlm.nih.gov/21872751/">Hall et al. · Energy balance and weight change</a></li>
        </ul>
      </details>}
    </section>
  );
}
