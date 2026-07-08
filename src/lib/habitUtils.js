export function fmt(d) {
  return d.toISOString().split("T")[0];
}

export function parseDate(s) {
  const [y, m, d] = s.split("-");
  return new Date(y, m - 1, d);
}

export function computeStats(habits, tracking) {
  const totalDays = 28;
  let streak = 0,
    longest = 0,
    run = 0;
  const days = [...new Set(tracking.map((t) => t.date))].sort();
  for (let i = days.length - 1; i >= 0; i--) {
    const dayDone = habits.every((h) =>
      tracking.find((t) => t.date === days[i] && String(t.habit_id) === String(h.habit_id))?.completed
    );
    if (dayDone) {
      streak++;
      run++;
      longest = Math.max(longest, run);
    } else {
      if (i === days.length - 1) streak = 0;
      run = 0;
    }
  }
  const total = tracking.filter((t) => t.completed).length;
  const possible = habits.length * totalDays;
  const completionRate = possible > 0 ? Math.round((total / possible) * 100) : 0;
  const today = fmt(new Date());
  const todayRows = tracking.filter((t) => t.date === today);
  const dailyScore = todayRows.length
    ? Math.round(todayRows.reduce((a, t) => a + (t.score || 0), 0) / habits.length)
    : 0;
  const last7 = days.slice(-7);
  const weekRows = tracking.filter((t) => last7.includes(t.date) && t.completed);
  const weeklyScore =
    last7.length && habits.length
      ? Math.round((weekRows.length / (last7.length * habits.length)) * 100)
      : 0;
  const last30 = days.slice(-28);
  const monthRows = tracking.filter((t) => last30.includes(t.date) && t.completed);
  const monthlyScore =
    last30.length && habits.length
      ? Math.round((monthRows.length / (last30.length * habits.length)) * 100)
      : 0;
  return { streak, longest, completionRate, dailyScore, weeklyScore, monthlyScore, total };
}

export function getBarData(habits, tracking) {
  const days = [...new Set(tracking.map((t) => t.date))].sort().slice(-14);
  return days.map((date) => {
    const done = tracking.filter((t) => t.date === date && t.completed).length;
    const pct = habits.length ? Math.round((done / habits.length) * 100) : 0;
    return {
      day: parseDate(date).toLocaleDateString("en", { weekday: "short" }),
      pct,
      date,
    };
  });
}

export function getLineData(habits, tracking) {
  const days = [...new Set(tracking.map((t) => t.date))].sort().slice(-7);
  return days.map((date) => {
    const done = tracking.filter((t) => t.date === date && t.completed).length;
    return {
      day: parseDate(date).toLocaleDateString("en", { weekday: "short" }),
      score: habits.length ? Math.round((done / habits.length) * 100) : 0,
    };
  });
}

export function getInsights(habits, tracking) {
  if (!habits.length) return [];
  const stats = habits
    .map((h) => {
      const rows = tracking.filter((t) => String(t.habit_id) === String(h.habit_id));
      const done = rows.filter((t) => t.completed).length;
      return { ...h, rate: rows.length ? done / rows.length : 0, done };
    })
    .sort((a, b) => b.rate - a.rate);
  const best = stats[0];
  const worst = stats[stats.length - 1];
  const dayMap = {};
  tracking
    .filter((t) => t.completed)
    .forEach((t) => {
      const wd = parseDate(t.date).toLocaleDateString("en", { weekday: "long" });
      dayMap[wd] = (dayMap[wd] || 0) + 1;
    });
  const bestDay = Object.entries(dayMap).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
  return [
    { icon: "🏆", label: "Best Performing", value: best.habit_name, sub: `${Math.round(best.rate * 100)}% completion` },
    { icon: "📉", label: "Needs Attention", value: worst.habit_name, sub: `${Math.round(worst.rate * 100)}% completion` },
    { icon: "📅", label: "Most Productive Day", value: bestDay, sub: "Highest completion rate" },
    { icon: "💡", label: "Recommendation", value: "Stack habits", sub: `Link ${worst.habit_name} after ${best.habit_name}` },
  ];
}

export function getCategoryStats(habits, tracking) {
  const cats = {};
  habits.forEach((h) => {
    if (!cats[h.category]) cats[h.category] = { total: 0, done: 0 };
    const rows = tracking.filter((t) => String(t.habit_id) === String(h.habit_id));
    cats[h.category].total += rows.length;
    cats[h.category].done += rows.filter((t) => t.completed).length;
  });
  return Object.entries(cats).map(([category, v]) => ({
    category,
    rate: v.total ? Math.round((v.done / v.total) * 100) : 0,
  }));
}

export function getWeakestWeekday(habitId, tracking) {
  const rows = tracking.filter((t) => String(t.habit_id) === String(habitId));
  const byDay = {};
  rows.forEach((t) => {
    const wd = parseDate(t.date).toLocaleDateString("en", { weekday: "long" });
    byDay[wd] = byDay[wd] || { total: 0, done: 0 };
    byDay[wd].total++;
    if (t.completed) byDay[wd].done++;
  });
  let weakest = null,
    weakestRate = 1;
  Object.entries(byDay).forEach(([day, v]) => {
    const rate = v.total ? v.done / v.total : 1;
    if (rate < weakestRate) {
      weakestRate = rate;
      weakest = day;
    }
  });
  return { day: weakest, rate: weakestRate };
}
