// Today's and tomorrow's tasks from the revision planner, with the note written in each task. Tap a task to see its notes, tap its circle to tick it off.
const PLANNER = "https://claude.ai/artifact/2cHCS2anYhi1ULcHaYbrjb";
const SUBJ = { m: ["Maths", "#0A84FF"], p: ["Physics", "#8E8BFF"], e: ["PE", "#40C8E0"] }, OTHER = ["Other", "#8E8E93"];
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// near-black theme: black ground, white ink, grey for the rest; colour only on the subject tabs
const C = c => ({ light: c, dark: c });
const S = { ground: C("#2C2C2E"), well: C("#3F3F42"), ink: C("#FFFFFF"), gray: C("#EBEBF5B3"), muted: C("#EBEBF58C") };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: S.ink, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: S.gray, ...o });
const base = { containerBackground: { linear: [S.ground, S.ground] }, tint: S.ink, color: S.ink, design: "rounded", lineGap: 3, padding: 4, ...FULL };
// add a task or note: opens the planner
const addBtn = (o = {}) => Link(PLANNER, Icon("plus", { font: 17, weight: "bold", color: S.ink, width: 32, height: 32, background: S.well, clip: "circle", label: "Add a task or note", ...o }));
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const str = v => (typeof v === "string" ? v.trim() : "");
const subj = k => SUBJ[k] || OTHER;
const keyOf = x => x.date + "|" + x.t;
const isDone = (st, x) => { const k = keyOf(x), m = st.ticks || {}; return k in m ? !!m[k] : x.done; };
const onDay = (ctx, d) => ctx.state.tasks.filter(x => dayOf(x.date, ctx.timeZone) === d);

widget = {
  layout: 2,
  initialState: { tasks: [], at: 0, ticks: {}, open: {} }, refreshMinutes: 720,
  async load(ctx) {
    const d = storage.get("data", null);
    if (!d || typeof d !== "object") return;
    const L = Array.isArray(d.tasks) ? d.tasks : [];
    ctx.state.tasks = L.filter(x => x && typeof x === "object" && str(x.date) && str(x.t)).slice(0, 40)
      .map(x => ({ date: str(x.date), t: str(x.t), s: str(x.s), note: str(x.note), done: !!x.done, tm: str(x.tm) }));
    ctx.state.at = Date.parse(d.at) || 0;
    const keep = {}, ticks = ctx.state.ticks || {};
    for (const x of ctx.state.tasks) if (keyOf(x) in ticks) keep[keyOf(x)] = ticks[keyOf(x)];
    ctx.state.ticks = keep;
  },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    async show(ctx, a) { ctx.state.open = { ...(ctx.state.open || {}), [ctx.family]: a.k }; },
    async back(ctx) { ctx.state.open = { ...(ctx.state.open || {}), [ctx.family]: null }; },
    async tick(ctx, a) { const x = ctx.state.tasks.find(y => keyOf(y) === a.k); if (!x) return; ctx.state.ticks = { ...(ctx.state.ticks || {}), [a.k]: !isDone(ctx.state, x) }; },
  },
  render(ctx) {
    const f = ctx.family, today = dayOf(ctx.now, ctx.timeZone), all = ctx.state.tasks, at = ctx.state.at, st = ctx.state;
    const small = f === "small", medium = f === "medium";
    const on = onDay(ctx, today), tom = onDay(ctx, today + 1);
    const later = all.filter(x => dayOf(x.date, ctx.timeZone) > today + 1), nextDay = later.length ? Math.min(...later.map(x => dayOf(x.date, ctx.timeZone))) : NaN;
    const shown = on.length || tom.length ? [...on, ...tom] : later.filter(x => dayOf(x.date, ctx.timeZone) === nextDay);
    const done = on.filter(x => isDone(st, x)).length, left = on.length - done;
    const old = at && ctx.now - at > 20 * 3600000;
    const dayWord = x => { const d = dayOf(x.date, ctx.timeZone); return d === today ? "Today" : d === today + 1 ? "Tomorrow" : sayDay(d, ctx.locale, { weekday: small || medium ? "short" : "long" }); };
    const todayWord = on.length ? (left ? left + " today" : "Done today") : "Free today";
    const headWord = !at ? "Opening" : on.length || tom.length
      ? (small ? (on.length ? (left ? left + " today" : "All done") : "Tomorrow") : medium ? (on.length ? todayWord : "Free today") : todayWord + " · " + (tom.length ? tom.length + " tomorrow" : "free tomorrow"))
      : shown.length ? (small ? sayDay(nextDay, ctx.locale, { weekday: "short", day: "numeric" }) : "Free till " + sayDay(nextDay, ctx.locale)) : "Nothing planned";
    const pitch = small ? ctx.height - 72 : medium ? (ctx.height - 72) / 2 : 56, fs = small || medium ? 13 : 15;
    const age = o => Text({ date: at, style: "relative", font: 13, color: S.gray, fixedSize: true, ...o });
    const root = { ...base, align: "leading", spacing: 0 };
    const tickBtn = (x, size = 32, font = 22) => { const d = isDone(st, x);
      return Button({ action: "tick", args: { k: keyOf(x) }, style: "plain", width: size, height: size, minWidth: size, minHeight: size, fixedSize: true, layoutPriority: 1 },
        Icon(d ? "check-circle" : "circle", { font, style: d ? "fill" : "regular", color: d ? S.muted : S.ink, label: d ? "Done" : "Not done" })); };

    // the open task: its day, subject and title, every note written in it, and a big tick
    const openKey = small ? null : (st.open || {})[f], sel = openKey ? all.find(x => keyOf(x) === openKey) : null;
    if (sel) {
      const [name, col] = subj(sel.s), d = isDone(st, sel), notes = sel.note ? sel.note.split(" · ").map(str).filter(Boolean) : [];
      const big = !small && !medium, nf = big ? 15 : 13, room = big ? 6 : 2;
      if (small) return VStack({ ...root, spacing: 4 },
        second(dayWord(sel) + " · " + name, 13),
        t(sel.t, 15, "semibold", { lineLimit: 2, color: d ? S.muted : S.ink, ...LEFT }),
        t(notes.length ? notes.join(" · ") : "No notes", 13, "regular", { color: S.gray, lineLimit: 3, ...FULL, frameAlign: "topLeading" }),
        HStack({ spacing: 8, height: 32, ...LEFT },
          Button({ action: "tick", args: { k: keyOf(sel) }, style: "plain", width: 80, height: 32, background: d ? S.well : S.ink, cornerRadius: 16 },
            HStack({ spacing: 4 }, Icon(d ? "check-circle" : "circle", { font: 15, style: d ? "fill" : "regular", color: d ? S.ink : S.ground }), t(d ? "Done" : "Tick", 13, "semibold", { color: d ? S.ink : S.ground }))),
          Spacer({ minLength: 0 }),
          Button({ action: "back", style: "plain", width: 32, height: 32 }, Icon("x", { font: 15, weight: "bold", color: S.gray, label: "Close" }))));
      return VStack({ ...root, spacing: big ? 12 : 6 },
        HStack({ align: "top", spacing: 8, ...LEFT },
          Capsule({ fill: col, width: 5, height: big ? 44 : 36 }),
          VStack({ align: "leading", spacing: 2, ...LEFT }, second([dayWord(sel), sel.tm, small ? "" : name].filter(Boolean).join(" · "), 13),
            t(sel.t, big ? 20 : 15, "semibold", { lineLimit: big ? 2 : 1, minScale: 0.7, color: d ? S.muted : S.ink, ...LEFT })),
          Button({ action: "back", style: "plain", width: 32, height: 32 }, Icon("x", { font: 17, weight: "bold", color: S.gray, label: "Close" }))),
        notes.length
          ? (big ? VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "topLeading" }, notes.slice(0, room).map(n => HStack({ align: "top", spacing: 10, ...LEFT }, Circle({ fill: col, width: 6, height: 6, padding: { top: 7 } }), t(n, nf, "regular", { lineLimit: 2, ...LEFT }))))
            : t(notes.join(" · "), nf, "regular", { color: S.gray, lineLimit: small ? 3 : 2, ...FULL, frameAlign: "topLeading" }))
          : second("No notes", nf, { ...FULL, frameAlign: "topLeading" }),
        HStack({ spacing: 8, height: big ? 40 : 36, ...LEFT },
          Button({ action: "tick", args: { k: keyOf(sel) }, style: "plain", maxWidth: "infinity", height: big ? 40 : 36, background: d ? S.well : S.ink, cornerRadius: 20 },
            HStack({ spacing: 6 }, Icon(d ? "check-circle" : "circle", { font: 17, style: d ? "fill" : "regular", color: d ? S.ink : S.ground }), t(d ? "Done" : small ? "Tick off" : "Tick off", 15, "semibold", { color: d ? S.ink : S.ground }))),
          small ? null : Link(PLANNER, HStack({ width: big ? 40 : 36, height: big ? 40 : 36, background: S.well, cornerRadius: 20 }, Icon("notebook", { font: 17, color: S.ink, label: "Open planner" })))));
    }

    // a row: the subject's coloured tab and the task with its notes (tap to open), then the circle to tick it off
    const row = x => { const [name, col] = subj(x.s), d = isDone(st, x), dw = dayOf(x.date, ctx.timeZone) === today ? "" : dayWord(x);
      const meta = [dw, x.tm, x.note].filter(Boolean).join(" · ") || (small ? "" : "No notes");
      return HStack({ spacing: 6, height: pitch, ...LEFT },
        (small ? k => k : k => Button({ action: "show", args: { k: keyOf(x) }, style: "plain", ...LEFT, height: pitch }, k))(
          HStack({ spacing: 10, height: pitch, ...LEFT },
            Capsule({ fill: d ? { color: col, opacity: 0.35 } : col, width: 5, height: pitch - 12 }),
            VStack({ align: "leading", spacing: fs > 13 ? 6 : 4, ...LEFT },
              HStack({ spacing: 6, ...LEFT }, t(x.t, fs, "semibold", { color: d ? S.muted : S.ink, lineLimit: small ? 2 : 1, ...LEFT }), small ? null : second(name, fs, { fixedSize: true })),
              t(meta, fs, "regular", { color: S.gray, lineLimit: small ? 3 : medium ? 1 : 2, ...LEFT })))),
        small ? null : tickBtn(x, 36, 22)); };
    const list = shown.length ? List({ id: "today", spacing: 0 }, Header({ height: 32 }, old && (small || medium) ? age({ ...LEFT, fixedSize: false, lineLimit: 1, minScale: 0.7 }) : t(headWord, small || medium ? 15 : 17, "semibold", { minScale: 0.8, ...LEFT }), small ? null : addBtn()), shown.map(row))
      : VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "topLeading" }, t(headWord, 17, "semibold", { lineLimit: 2 }), second(at ? "Add tasks in your planner" : "Your tasks come in soon", small ? 13 : 15, { lineLimit: 2 }), old && (small || medium) ? age() : null, Spacer({ minLength: 0 }),
          small ? null : Link(PLANNER, HStack({ spacing: 6, height: 36, padding: { horizontal: 14 }, background: S.well, cornerRadius: 18 }, Icon("plus", { font: 17, color: S.ink }), t("Open planner", 15, "semibold"))));
    if (small || medium) return VStack(root, list);
    // the ring: share of today's tasks done, in white
    const ring = d => ZStack({ width: d, height: d, label: on.length ? done + " of " + on.length + " done" : "No tasks today" },
      Circle({ stroke: { color: S.ink, opacity: 0.15 }, lineWidth: 10 }),
      Circle({ stroke: S.ink, lineWidth: 10, lineCap: "round", trim: [0, on.length ? Math.max(done / on.length, 0.001) : 0], rotation: -90, hidden: !done }),
      on.length ? VStack({ spacing: 0 }, t(done + "/" + on.length, 20, "bold", { contentTransition: "numericText", accentable: true }), second("done", 13)) : t("Free", 20, "bold", { accentable: true }));
    const head = HStack({ align: "center", spacing: 12, height: 84 },
      VStack({ align: "leading", spacing: 2, ...LEFT }, second(sayDay(today, ctx.locale, { weekday: "long" }), 15),
        t(sayDay(today, ctx.locale, { month: "short", day: "numeric" }), 34, "bold"),
        old ? age() : second("Tomorrow: " + (tom.length ? count(tom.length, "task") : "free"), 15)), ring(76));
    // coming up: the next 4 days, a coloured dot per task
    const coming = VStack({ align: "leading", spacing: f === "extraWide" ? 6 : 8, ...LEFT }, t("Coming up", 15, "semibold"),
      Array.from({ length: f === "extraWide" ? 6 : 4 }, (_, i) => { const day = today + 1 + i, L = all.filter(x => dayOf(x.date, ctx.timeZone) === day);
        return HStack({ spacing: 10, height: 24, ...LEFT }, second(sayDay(day, ctx.locale), 13, { width: 96 }),
          L.length ? HStack({ spacing: 5 }, L.slice(0, 6).map(x => Circle({ fill: subj(x.s)[1], width: 10, height: 10 }))) : second("Free", 13),
          Spacer({ minLength: 0 }), second(L.length ? count(L.length, "task") : "", 13, { fixedSize: true })); }));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 16, ...FULL }, head, coming, Spacer({ minLength: 0 })), VStack({ spacing: 0, ...FULL }, list));
    if (f === "extraLarge") return VStack({ ...root, spacing: 16 }, head, list, VStack({ align: "leading", spacing: 6, padding: 12, background: S.well, cornerRadius: 16, margin: { horizontal: -4, bottom: -4 }, maxWidth: "infinity" }, coming));
    return VStack({ ...root, spacing: 12 }, head, list);
  },
  leftOut: { small: ["show", "back", "tick"] },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const L = onDay(ctx, dayOf(ctx.now, ctx.timeZone)), n = L.filter(x => isDone(ctx.state, x)).length;
      return Gauge({ value: n, min: 0, max: Math.max(L.length, 1), valueLabel: String(L.length - n), label: "Tasks", style: "circularCapacity" }); },
    rectangular: ctx => { const L = onDay(ctx, dayOf(ctx.now, ctx.timeZone)).filter(x => !isDone(ctx.state, x));
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(L.length ? count(L.length, "task") + " today" : "Nothing left today", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        L[0] ? Text(L[0].t, { font: 15, lineLimit: 1 }) : null, L[1] ? Text(L[1].t, { font: 15, lineLimit: 1 }) : null); },
    inline: ctx => { const n = onDay(ctx, dayOf(ctx.now, ctx.timeZone)).filter(x => !isDone(ctx.state, x)).length;
      return Text(n ? count(n, "task") + " today" : "Nothing left today", { lineLimit: 1, minScale: 0.6 }); },
  },
};
