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

const splitWorkouts = {
  gym: {
    Upper: [["Dumbbell chest press", "8–12"], ["Cable row", "8–12"], ["Lat pulldown", "8–12"]],
    Lower: [["Leg press", "8–12"], ["Dumbbell Romanian deadlift", "8–12"], ["Calf raise", "10–15"]],
    Push: [["Dumbbell chest press", "8–12"], ["Shoulder press", "8–12"], ["Cable triceps press-down", "10–15"]],
    Pull: [["Lat pulldown", "8–12"], ["Cable row", "8–12"], ["Dumbbell curl", "10–15"]],
  },
  street: {
    Upper: [["Incline or floor push-up", "6–12"], ["Low-bar or supported backpack row", "8–12"], ["Pike push-up", "6–10"]],
    Lower: [["Split squat", "8–12 / side"], ["Glute bridge", "10–15"], ["Calf raise", "10–15"]],
    Push: [["Incline or floor push-up", "6–12"], ["Pike push-up", "6–10"], ["Close-grip incline push-up", "6–12"]],
    Pull: [["Low-bar or supported backpack row", "8–12"], ["Assisted pull-up or backpack pullover", "6–10"], ["Reverse snow angel", "8–12"]],
  },
};

const schedules = {
  2: [["Mon", "Full body"], ["Thu", "Full body"]],
  3: [["Mon", "Full body"], ["Wed", "Full body"], ["Fri", "Full body"]],
  4: [["Mon", "Upper"], ["Tue", "Lower"], ["Thu", "Upper"], ["Fri", "Lower"]],
  5: [["Mon", "Upper"], ["Tue", "Lower"], ["Thu", "Push"], ["Fri", "Pull"], ["Sat", "Lower"]],
  6: [["Mon", "Push"], ["Tue", "Pull"], ["Wed", "Lower"], ["Thu", "Push"], ["Fri", "Pull"], ["Sat", "Lower"]],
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
  const schedule = schedules[sessions] ?? schedules[2];
  const challenging = level === "regular" && saved.intensity === "challenging";
  const sets = level === "beginner" || (schedule.length >= 5 && !challenging) ? 2 : 3;
  const completed = schedule.filter((_, index) => workoutWeek[index]).length;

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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
            {Object.keys(schedules).map((count) => <option key={count} value={count}>{count} sessions</option>)}
          </select>
        </label>
        {level === "regular" && (
          <label className="grid gap-1">Intensity
            <select className="rounded bg-gray-800 p-3" value={saved.intensity ?? "moderate"} onChange={(e) => save({ ...saved, intensity: e.target.value })}>
              <option value="moderate">Moderate</option>
              <option value="challenging">Challenging</option>
            </select>
          </label>
        )}
      </div>

      <p role="status" className="font-semibold">{completed} of {sessions} sessions completed this week</p>
      <p className="text-sm">Warm up before each session. {challenging ? "Aim to finish sets with one or two good reps left." : "Aim to finish sets with two or three good reps left."} {level === "beginner" && schedule.length > 3 && "Start with two or three sessions while you build consistency, then add days as recovery allows."}</p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {schedule.map(([day, focus], index) => {
          const variant = (index + (sessions === "3" && Math.floor(Date.parse(week) / 604800000) % 2 ? 1 : 0)) % 2;
          const exercises = focus === "Full body" ? workouts[setup][variant] : splitWorkouts[setup][focus];
          return (
            <article key={index} className="rounded-xl border border-gray-700 bg-gray-800/40 p-4">
              <h3 className="font-bold">{day} · {focus === "Lower" ? "Lower body" : focus}</h3>
              <ul className="my-3 space-y-2 text-sm">
                {exercises.map(([exercise, reps]) => (
                  <li key={exercise}><span className="font-medium">{exercise}</span> · {sets} sets × {reps} reps</li>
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
