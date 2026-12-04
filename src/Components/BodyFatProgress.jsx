import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { localDay } from "../Utils/localDay";

export default function BodyFatProgress({ plan, entries, onSave }) {
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("fat");
  const latest = entries.at(-1);
  const progress = Math.min(100, Math.max(0, Math.round(100 * (plan.current - latest.fat) / (plan.current - plan.target))));
  const fatMass = (weight, fat) => weight * fat / 100;
  const rows = entries.map(({ date, fat, weight }) => ({
    date, fat, weight, mass: Number(fatMass(weight, fat).toFixed(1)),
  }));

  function record(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const date = form.get("date");
    const weight = Number(form.get("weight"));
    const fat = Number(form.get("fat"));
    if (date <= plan.start || date > localDay()) {
      setMessage("Choose a date after your baseline and no later than today.");
      return;
    }
    const next = [...entries.filter((entry) => entry.date !== date), { date, weight, fat }]
      .sort((a, b) => a.date.localeCompare(b.date));
    if (onSave(next)) setMessage("Check-in saved.");
  }

  return (
    <section className="mt-6 space-y-4 rounded-xl border border-gray-700 p-4 text-gray-200" aria-labelledby="fat-progress-title">
      <h3 id="fat-progress-title" className="text-xl font-bold">Body fat dashboard</h3>
      <p>{plan.training === "gym" ? "Gym" : "Street workout"} · {plan.calories} kcal/day starting intake · about {plan.estimatedWeeks} weeks estimated</p>
      {plan.routine && <details className="rounded-lg bg-gray-800 p-3 text-sm">
        <summary className="cursor-pointer font-semibold">Your training and nutrition plan</summary>
        <p className="mt-2">{plan.routine} Start with two controlled sets per movement and keep a few reps in reserve.</p>
        <p className="mt-2">Aim for about {plan.protein} g of protein per day. Review weekly average weight and training performance after two weeks.</p>
      </details>}
      <p>Baseline {plan.current}% · Latest {latest.fat}% · Target {plan.target}%</p>
      <p>{(latest.fat - plan.current).toFixed(1)} percentage points · {(fatMass(latest.weight, latest.fat) - fatMass(plan.weight, plan.current)).toFixed(1)} kg estimated fat mass change</p>
      <label className="block">Progress toward target · {progress}% <progress className="block w-full" max="100" value={progress} /></label>
      <label className="block">
        Chart metric
        <select className="ml-2 rounded bg-gray-800 p-2" value={mode} onChange={(event) => setMode(event.target.value)}>
          <option value="fat">Body fat (%)</option>
          <option value="mass">Estimated fat mass (kg)</option>
          <option value="weight">Weight (kg)</option>
        </select>
      </label>
      <div className="h-48 min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ right: 12 }}>
            <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={(date) => date.slice(5)} tick={{ fill: "#d1d5db", fontSize: 11 }} />
            <YAxis domain={["auto", "auto"]} width={36} tick={{ fill: "#d1d5db", fontSize: 11 }} />
            <Tooltip contentStyle={{ backgroundColor: "#111827" }} />
            <Line type="linear" dataKey={mode} stroke="#4ade80" strokeWidth={2} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm">The chart updates from your check-ins. Use the same measurement method and similar conditions. History is saved in this browser.</p>
      <form onSubmit={record} className="grid gap-3 sm:grid-cols-3">
        <label className="flex min-w-0 flex-col gap-1">Check-in date<input required className="min-w-0 rounded bg-gray-800 p-2" type="date" name="date" defaultValue={localDay()} /></label>
        <label className="flex min-w-0 flex-col gap-1">Weight (kg)<input required className="rounded bg-gray-800 p-2" type="number" name="weight" min="35" max="300" step="0.1" /></label>
        <label className="flex min-w-0 flex-col gap-1">Body fat (%)<input required className="rounded bg-gray-800 p-2" type="number" name="fat" min="3" max="75" step="0.1" /></label>
        <button type="submit" className="rounded-lg bg-green-400 px-4 py-3 font-bold text-gray-950">Save check-in</button>
      </form>
      <p role="status">{message}</p>
    </section>
  );
}
