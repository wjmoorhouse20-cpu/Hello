// Today's revision: tick Maths, Physics and PE as you revise them today, days to your first mock, and a quick way into the planner to add a task or note.
const MOCK = [2027, 2, 23];   // first mock: Maths paper, Tue 23 Feb 2027
const SUBJECTS = ["Maths", "Physics", "PE"];
const PLANNER = "https://claude.ai/artifact/2cHCS2anYhi1ULcHaYbrjb";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const S = system({ ground: P("#99EBAA", "#042F12"), well: P("#7CDD93", "#0D401E"), ink: P("#04270F", "#E7F7E9"), gray: P("#04270FBF", "#E7F7E9B8"), accent: P("#005725", "#86DF9A"), muted: P("#04270FB8", "#E7F7E99E") });
const { t, second, hero, root: base } = S;

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const doneOn = (ctx, day) => ctx.state.log[day] || [];

widget = {
  layout: 2,
  initialState: { log: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    toggle(ctx, a) {
      const d = todayOf(ctx), list = doneOn(ctx, d), log = {};
      for (const k of Object.keys(ctx.state.log)) if (+k > d - 40) log[k] = ctx.state.log[k];
      log[d] = list.includes(a.name) ? list.filter(n => n !== a.name) : [...list, a.name];
      ctx.state.log = log;
    },
  },
  render(ctx) {
    const f = ctx.family, d = todayOf(ctx), done = doneOn(ctx, d), on = n => done.includes(n), next = SUBJECTS.find(n => !on(n));
    const n = daysUntil(dayAt(...MOCK), ctx.now, ctx.timeZone);
    const hf = f === "small" || f === "medium" ? 28 : 34;
    const days = n > 0 ? hero("Mocks in", count(n, "day"), hf, { minScale: 0.8 }) : n === 0 ? hero("Mocks", "Today") : hero("Mocks", "Done", 34);
    const left = done.length === SUBJECTS.length ? "All revised today" : count(SUBJECTS.length - done.length, "subject") + " to revise";
    // a highlighter stripe: empty well with a ring, filled with the accent and a check once revised today
    const stripe = (name, h, font = 15) => Button({ action: "toggle", args: { name } },
      ZStack({ height: h, maxWidth: "infinity" }, RoundedRectangle({ radius: 12, fill: on(name) ? S.accent : S.well }), HStack({ spacing: 8, height: h, padding: { horizontal: 12 }, maxWidth: "infinity" },
        Icon(on(name) ? "check-circle" : "circle", { font: 17, style: on(name) ? "fill" : "regular", color: on(name) ? S.ground : S.ink, label: on(name) ? "Done" : "Not done" }),
        t(name, font, "semibold", { color: on(name) ? S.ground : S.ink, ...LEFT }))));
    const add = (h = 32) => Link(PLANNER, HStack({ spacing: 6, height: h, padding: { leading: 12, trailing: 16 }, border: { color: { color: S.ink, opacity: 0.25 }, width: 1 }, clip: "capsule" },
      Icon("plus", { font: 17, weight: "semibold", color: S.ink }), t("Add a task", 15, "semibold")));
    const bar = () => HStack({ spacing: 6, height: 22, maxWidth: "infinity", label: done.length + " of 3 subjects revised" }, SUBJECTS.map(n => Capsule({ fill: on(n) ? S.accent : { color: S.ink, opacity: 0.18 }, maxWidth: "infinity" })));
    const root = { ...base, align: "leading", spacing: 0 }, gap = min => Spacer({ minLength: min });
    if (f === "small") {
      const key = { margin: { horizontal: -4, bottom: -4 } };
      return VStack(root, days, gap(8), VStack(key, stripe(next || done.at(-1), 40)));
    }
    if (f === "medium") return HStack({ ...root, align: "top", spacing: 16 },
      VStack({ align: "leading", spacing: 0, width: 128, maxHeight: "infinity" }, days, gap(10), bar(), gap(0), VStack({ margin: { leading: -4, bottom: -4 } }, add())),
      VStack({ spacing: 6, ...FULL, margin: { vertical: -4, trailing: -4 } }, SUBJECTS.map(s => stripe(s, 38))));
    // a week of revision: 1 column per day, height by how many subjects were revised
    const week = (w, h) => ZStack({ label: Array.from({ length: 7 }, (_, i) => doneOn(ctx, d - 6 + i).length ? 1 : 0).reduce((a, b) => a + b, 0) + " of 7 days revised this week" }, HStack({ spacing: 8, align: "bottom", maxWidth: "infinity" }, Array.from({ length: 7 }, (_, i) => {
      const day = d - 6 + i, c = doneOn(ctx, day).length;
      return VStack({ spacing: 4, maxWidth: "infinity" },
        ZStack({ align: "bottom", height: h, maxWidth: "infinity" }, Capsule({ fill: c ? S.accent : { color: S.ink, opacity: day === d ? 0.5 : 0.25 }, width: w, height: Math.max(w, c / 3 * h) })),
        t(sayDay(day, ctx.locale, { weekday: "narrow" }), 13, day === d ? "semibold" : "regular", { color: day === d ? S.ink : S.muted }));
    })));
    const head = HStack({ align: "top" }, days, gap(8), VStack({ align: "trailing", spacing: 6 }, second(sayDay(d, ctx.locale)), second(left)));
    const rows = VStack({ spacing: 8 }, SUBJECTS.map(s => stripe(s, f === "large" ? 40 : 44)));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, head, gap(16), t("This week", 15, "semibold"), gap(8), week(12, 60), gap(16), add(36)),
      VStack({ spacing: 0, ...FULL }, t("Today", 17, "semibold", LEFT), gap(12), VStack({ spacing: 12 }, SUBJECTS.map(s => stripe(s, 56, 17))), gap(0)));
    if (f === "large") return VStack(root, head, gap(12), rows, gap(12), week(10, 28), gap(12), add(32));
    const total = Array.from({ length: 28 }, (_, i) => doneOn(ctx, d - 27 + i).length).reduce((a, b) => a + b, 0);
    return VStack(root, head, gap(20), rows, gap(20), t("This week", 15, "semibold"), Spacer({ minLength: 8, maxHeight: 8 }), week(12, 56), gap(20),
      HStack(VStack({ align: "leading", spacing: 6 }, t(count(total, "session"), 20, "bold"), second("in 4 weeks", 15)), gap(8),
        Dots({ data: Array.from({ length: 28 }, (_, i) => doneOn(ctx, d - 27 + i).length / 3), columns: 7, gap: 0.3, color: S.accent, empty: { color: S.ink, opacity: 0.15 }, today: 27, width: 130, height: 70, label: "Revision in the last 4 weeks" })),
      gap(16), add(36));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const c = doneOn(ctx, todayOf(ctx)).length; return Gauge({ value: c, min: 0, max: SUBJECTS.length, valueLabel: String(c), label: "Revised", style: "circularCapacity" }); },
    rectangular: ctx => { const n = daysUntil(dayAt(...MOCK), ctx.now, ctx.timeZone), c = doneOn(ctx, todayOf(ctx)).length;
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(n > 0 ? "Mocks in " + count(n, "day") : "Mocks", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(c + " of " + SUBJECTS.length + " revised today", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Progress({ value: c, total: SUBJECTS.length })); },
    inline: ctx => { const n = daysUntil(dayAt(...MOCK), ctx.now, ctx.timeZone); return Text(n > 0 ? "Mocks in " + count(n, "day") : "Mocks", { lineLimit: 1, minScale: 0.6 }); },
  },
};
