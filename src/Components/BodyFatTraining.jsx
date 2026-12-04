import { useState } from "react";
import { localDay } from "../Utils/localDay";

const workouts = {
  gym: [
    [["Leg press", "8–12"], ["Dumbbell chest press", "8–12"], ["Cable row", "8–12"], ["Dumbbell Romanian deadlift", "8–12"]],
    [["Goblet squat", "8–12"], ["Lat pulldown", "8–12"], ["Dumbbell shoulder press", "8–12"], ["Hip thrust", "10–15"]],
  ],
  street: [
    [["Split squat", "8–12 / side"], ["Incline push-up", "6–12"], ["Row on a stable low bar", "6–12"], ["Glute bridge", "10–15"]],
    [["Step-up on a stable low platform", "8–12 / side"], ["Incline or floor push-up", "6–12"], ["Assisted pull-up or low-bar row", "6–10"], ["Dead bug", "6–10 / side"]],
  ],
};

function weekStart() {
  const date = new Date();
  date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  return localDay(date);
}

export default function BodyFatTraining({ accountId, training }) {
  const key = accountId == null ? null : "fittrack:body-fat:training:v1:" + accountId;
  const week = weekStart();
  const [saved, setSaved] = useState(() => {
    try { return key ? JSON.parse(localStorage.getItem(key)) ?? {} : {}; } catch { return {}; }
  });
  const [error, setError] = useState("");
  const setup = saved.setup ?? training ?? "street";
  const level = saved.level ?? "beginner";
  const sessions = saved.sessions ?? "2";
  const workoutWeek = saved.weeks?.[week] ?? {};
  const completed = [0, 1, 2].slice(0, Number(sessions)).filter((index) => workoutWeek[index]).length;

  function save(values) {
    try {
      if (key) localStorage.setItem(key, JSON.stringify(values));
      setSaved(values);
      setError("");
    } catch {
      setError("Your browser could not save the training progress.");
    }
  }

  return (
    <section className="space-y-5 text-gray-200" aria-labelledby="training-title">
      <h2 id="training-title" className="text-xl font-bold text-white">Personalized training programme</h2>
      <p className="text-sm">Build a strength routine you can repeat while tracking your body fat goal. Pick your equipment, experience and weekly availability.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1">Training setup
          <select className="rounded bg-gray-800 p-3" value={setup} onChange={(e) => save({ ...saved, setup: e.target.value })}>
            <option value="gym">Gym</option><option value="street">Street workout</option>
          </select>
        </label>
        <label className="grid gap-1">Training experience
          <select className="rounded bg-gray-800 p-3" value={level} onChange={(e) => save({ ...saved, level: e.target.value })}>
            <option value="beginner">Beginner or returning</option><option value="regular">Already training regularly</option>
          </select>
        </label>
        <label className="grid gap-1">Sessions per week
          <select className="rounded bg-gray-800 p-3" value={sessions} onChange={(e) => save({ ...saved, sessions: e.target.value })}>
            <option value="2">2 sessions</option><option value="3">3 sessions</option>
          </select>
        </label>
      </div>

      <p role="status" className="font-semibold">{completed} of {sessions} sessions completed this week</p>
      <p className="text-sm">Train on separate days, such as {sessions === "2" ? "Monday and Thursday" : "Monday, Wednesday and Friday"}. Start with an easy warm-up and leave about two or three reps in reserve.</p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].slice(0, Number(sessions)).map((index) => {
          const variant = (index + (sessions === "3" && Math.floor(Date.parse(week) / 604800000) % 2 ? 1 : 0)) % 2;
          return (
            <article key={index} className="rounded-xl border border-gray-700 bg-gray-800/40 p-4">
              <h3 className="font-bold">Session {index + 1} · Full body</h3>
              <ul className="my-3 space-y-2 text-sm">
                {workouts[setup][variant].map(([exercise, reps]) => (
                  <li key={exercise}><span className="font-medium">{exercise}</span> · {level === "regular" ? 3 : 2} sets × {reps} reps</li>
                ))}
              </ul>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={Boolean(workoutWeek[index])} onChange={(e) => save({
                  ...saved,
                  weeks: { ...saved.weeks, [week]: { ...workoutWeek, [index]: e.target.checked } },
                })} />
                <span>Mark session {index + 1} complete</span>
              </label>
            </article>
          );
        })}
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="text-sm">When all sets reach the top of the rep range with good form and reps in reserve, add a little weight at the gym or choose a slightly harder variation on the street. Take an extra rest day if recovery suffers. If you have no stable bar, use a supported backpack row.</p>
      <p className="text-sm">The checklist resets each Monday. Your preferences and check-ins are stored in this browser.</p>
      <a className="text-sm text-green-300 underline" href="https://pubmed.ncbi.nlm.nih.gov/41843416/">ACSM resistance training guidance</a>
    </section>
  );
}
