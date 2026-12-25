/**
 * Owner Earnings tab (BUILD-SPEC 6.3; look: design-studies/mirror/BUILD-PLAN.md): three cards
 * (Today / 7 days / Month) that switch the period, the total against the period before in dots,
 * and the stylists ranked. Below them, everything the Live tab used to say in words (user, 25 Dec):
 * today's checks, the cash drawer, and who is in each chair. A stylist opens their own page
 * with their days, weeks or months in dots and the customers or day-by-day sums behind it.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, G } from "react-native-svg";
import { Backdrop, easeOut, GlassCard, GlassScreen, GlassSwitch, GT } from "../../components/glass";
import { Icon, type IconName } from "../../components/Icon";
import { BigCard, CardRail, DotBars, DotChart, Head, Initials, Line, Money, Round, Tag, Title, TopBar } from "../../components/parts";
import { Press } from "../../components/Press";
import * as C from "../../domain/calendar";
import * as K from "../../domain/checks";
import { change, earningsOverview, type LineSeries, type Period, type PeriodSummary, shortInr, stylistPeriod, stylistSeries, weekPair } from "../../domain/earnings";
import { liveFloor } from "../../domain/live";
import { useData } from "../../domain/store";
import type { Data } from "../../domain/types";
import { inr } from "../../format";
import { useNav } from "../../nav/Navigator";
import { OwnerDock } from "../../nav/OwnerTabs";
import { DOCK_SPACE } from "../../nav/StaffTabs";
import { glass, GUTTER } from "../../theme/tokens";
import { ChairLine } from "./Chairs";
import { CashCountSheet, ConfirmDateSheet, TodayChecks } from "./Guard";
import { OwnerMenu } from "./OwnerMenu";

/** ▲ 6% against the period before, as a small outlined note. */
function Delta({ now, before, word }: { now: number; before: number; word?: string }) {
  const d = change(now, before);
  if (d === null) return null;
  return <Tag>{`${d >= 0 ? "▲" : "▼"} ${Math.abs(d)}%${word ? ` ${word}` : ""}`}</Tag>;
}

const Label = ({ children, style }: { children: string; style?: object }) => (
  <GT size={14} c={glass.soft} style={style}>
    {children}
  </GT>
);

/** Width-aware box so charts draw at real pixels. */
function useWidth() {
  const [w, setW] = useState(0);
  return { w, onLayout: (e: { nativeEvent: { layout: { width: number } } }) => setW(Math.round(e.nativeEvent.layout.width)) };
}

const CARD: Record<Period, { tone: "hot" | "money" | "third"; icon: IconName; label: string }> = {
  day: { tone: "hot", icon: "rupee", label: "Today so far" },
  week: { tone: "money", icon: "calendar", label: "7 days" },
  month: { tone: "third", icon: "calendar", label: "This month" },
};

export function Earnings() {
  const data = useData();
  const insets = useSafeAreaInsets();
  const nav = useNav();
  const [p, setP] = useState<Period>("day");
  const [menu, setMenu] = useState(false);
  const [cashFor, setCashFor] = useState<number | null>(null);
  const [confirmingDate, setConfirmingDate] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const all = useMemo(() => earningsOverview(data, now), [data, now]);
  const floor = useMemo(() => liveFloor(data, now), [data, now]);
  const checks = useMemo(() => K.ownerChecks(data, now), [data, now]);
  const d = all[p];
  const best = Math.max(1, ...d.staff.map((s) => s.earned));
  const scroll = useRef<ScrollView>(null);
  const checksAt = useRef(0);

  return (
    <Backdrop>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: GUTTER, paddingBottom: insets.bottom + DOCK_SPACE + 28, gap: 14 }} showsVerticalScrollIndicator={false}>
        <TopBar role="Owner" right={<Round icon="menu" label="Owner menu" onPress={() => setMenu(true)} />} />
        <Title
          sub={`All stylists · ${floor.visits} paid today · ${C.shortDay(floor.today)}`}
          right={
            checks.items.length ? (
              <Press onPress={() => scroll.current?.scrollTo({ y: checksAt.current - insets.top - 12, animated: true })} accessibilityLabel={`${checks.items.length} to look at today. Show them`} hitSlop={10}>
                <Tag dot={glass.dotWarn}>{`${checks.items.length} to check`}</Tag>
              </Press>
            ) : null
          }
        >
          Earnings
        </Title>

        <View accessibilityRole="tablist" style={{ marginTop: 4 }}>
          <CardRail>
            {(["day", "week", "month"] as const).map((k) => {
              const x = all[k];
              const c = change(x.total, x.prev);
              return (
                <BigCard
                  key={k}
                  tone={CARD[k].tone}
                  icon={CARD[k].icon}
                  label={CARD[k].label}
                  note={k === "day" ? `${x.prevLabel}: ${inr(x.prev)}` : c === null ? x.label : `${c >= 0 ? "Up" : "Down"} ${Math.abs(c)}% · ${x.prevLabel}: ${shortInr(x.prev)}`}
                  amount={x.total}
                  short={x.total >= 100000}
                  chosen={k === p}
                  onPress={() => setP(k)}
                  a11y={`${CARD[k].label}: ${inr(x.total)}. ${x.prevLabel}: ${inr(x.prev)}`}
                />
              );
            })}
          </CardRail>
        </View>

        {p === "day" ? <WeekDots data={data} now={now} total={all.week.total} prev={all.week.prev} onMore={() => setP("week")} /> : <PeriodDots d={d} />}

        <Line style={{ marginTop: 6 }} />
        <View>
          <Head note={d.label}>Stylists</Head>
          {d.staff.map((s, i) => (
            <Press
              key={s.staffId}
              onPress={() => nav.push({ name: "ownerStylist", id: s.staffId })}
              accessibilityLabel={`${s.name}: ${inr(s.earned)} from ${s.customers} customers. Open`}
              scaleTo={0.985}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}
            >
              <Initials name={s.name} size={42} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                  <GT size={16} numberOfLines={1} style={{ flexShrink: 1 }}>
                    {s.name.split(" ")[0]}
                    <GT size={14} c={glass.soft}>
                      {"  "}
                      {s.customers} customer{s.customers === 1 ? "" : "s"}
                    </GT>
                  </GT>
                  <GT size={16} style={{ fontVariant: ["tabular-nums"] }}>
                    {inr(s.earned)}
                  </GT>
                </View>
                <ShareBar share={s.earned / best} gold={i === 0} delay={i * 70} />
              </View>
              <Icon name="chevron" color={glass.soft} size={16} />
            </Press>
          ))}
          {d.staff.length === 0 ? (
            <GT size={14.5} c={glass.soft} style={{ paddingVertical: 10 }}>
              No stylists yet. Add them in the Staff tab.
            </GT>
          ) : null}
        </View>

        <Line style={{ marginTop: 2 }} />
        <View onLayout={(e) => (checksAt.current = e.nativeEvent.layout.y)}>
          <TodayChecks checks={checks} onCount={setCashFor} onConfirmDate={() => setConfirmingDate(true)} />
        </View>

        <Line style={{ marginTop: 2 }} />
        <View>
          <Head note={floor.closed ? "Closed today" : `${floor.busy} of ${floor.working} busy`}>Chairs now</Head>
          {floor.chairs.map((c, i) => (
            <ChairLine key={c.staff.id} chair={c} n={i + 1} divide={i > 0} />
          ))}
          <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 12, borderTopWidth: floor.chairs.length ? 1 : 0, borderColor: glass.hair }}>
            <GT size={16}>Front desk</GT>
            <GT size={16}>{floor.visits} paid today</GT>
          </View>
          {floor.chairs.length > 3 ? (
            <GT size={14} c={glass.soft} style={{ paddingTop: 10 }}>
              The Live picture shows the first 3 chairs; every chair is in this list.
            </GT>
          ) : null}
        </View>
      </ScrollView>
      <OwnerDock />
      <OwnerMenu open={menu} onClose={() => setMenu(false)} demo={data.demo} />
      <CashCountSheet open={cashFor !== null} onClose={() => setCashFor(null)} expected={cashFor ?? 0} />
      <ConfirmDateSheet open={confirmingDate} onClose={() => setConfirmingDate(false)} day={checks.day} />
    </Backdrop>
  );
}

/** The last 7 days beside the 7 before, in dots; tap a column to read that day. */
function WeekDots({ data, now, total, prev, onMore }: { data: Data; now: Date; total: number; prev: number; onMore: () => void }) {
  const w = useMemo(() => weekPair(data, now), [data, now]);
  const [picked, setPicked] = useState<{ s: "a" | "b"; i: number } | null>(null);
  const c = change(total, prev);
  const read = picked ? (picked.s === "a" ? { label: w.labels[picked.i], v: w.before[picked.i] } : { label: w.labels[7 + picked.i], v: w.now[picked.i] }) : null;
  return (
    <View style={{ gap: 4 }}>
      <Head onMore={onMore} a11y="Last 7 days. Show the last 8 weeks">
        Last 7 days
      </Head>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Money value={read ? read.v : total} />
        <GT size={14} c={glass.soft} style={{ marginTop: 9 }}>
          {read ? read.label : w.closed.length ? `${w.closed.join(", ")} closed` : "All stylists"}
        </GT>
      </View>
      <DotChart
        a={w.before}
        b={w.now}
        aLabel="7 days before"
        bLabel="Last 7 days"
        pill={c === null ? undefined : `${c >= 0 ? "▲" : "▼"} ${Math.abs(c)}%`}
        picked={picked}
        onPick={(s, i) => setPicked((x) => (x && x.s === s && x.i === i ? null : { s, i }))}
        a11y={`Last 7 days: ${w.labels.slice(7).map((l, i) => `${l} ${inr(w.now[i])}`).join(", ")}. The 7 days before: ${w.labels.slice(0, 7).map((l, i) => `${l} ${inr(w.before[i])}`).join(", ")}`}
      />
    </View>
  );
}

/** The last 8 weeks or 6 months, in dots. */
function PeriodDots({ d }: { d: PeriodSummary }) {
  const t = d.trend;
  return (
    <View style={{ gap: 4 }}>
      <Head>{t.note}</Head>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Money value={d.total} />
        <Delta now={d.total} before={d.prev} />
      </View>
      <GT size={14} c={glass.soft} style={{ marginBottom: 10 }}>
        {d.label} · {d.prevLabel}: {inr(d.prev)}
      </GT>
      <DotBars vals={t.vals} labels={t.labels} texts={t.vals.map(shortInr)} mark={t.prevIdx} a11y={`${t.note}: ${t.labels.map((l, i) => `${l} ${inr(t.vals[i])}`).join(", ")}`} />
    </View>
  );
}

function ShareBar({ share, gold, delay }: { share: number; gold: boolean; delay: number }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(reduced ? share : 0);
  useEffect(() => {
    p.value = reduced ? share : withDelay(delay, withTiming(share, { duration: 600, easing: easeOut }));
  }, [share, reduced, delay, p]);
  const s = useAnimatedStyle(() => ({ width: `${Math.max(0, p.value) * 100}%` }));
  return (
    <View style={{ height: 6, borderRadius: 999, backgroundColor: glass.veil(0.1), overflow: "hidden", marginTop: 6 }}>
      <Animated.View style={[{ height: "100%", borderRadius: 999, backgroundColor: gold ? glass.gold : glass.cream }, s]} />
    </View>
  );
}

export function StylistEarnings({ id }: { id: string }) {
  const nav = useNav();
  const data = useData();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [p, setP] = useState<Period>("day");
  const staff = data.staff.find((s) => s.id === id);
  const series = useMemo(() => stylistSeries(data, id, p), [data, id, p]);
  const d = useMemo(() => stylistPeriod(data, id, p), [data, id, p]);
  if (!staff) return null;

  return (
    <GlassScreen title="" back="Earnings" onBack={nav.pop}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginTop: 6 }}>
          <Initials name={staff.name} size={58} />
          <View style={{ flex: 1 }}>
            <GT size={29} accessibilityRole="header" numberOfLines={1} style={{ lineHeight: 35 }}>
              {staff.name}
            </GT>
            <GT size={14} c={glass.soft}>
              {d.label} · {d.customers} customer{d.customers === 1 ? "" : "s"}
            </GT>
          </View>
        </View>
        <GlassSwitch
          options={[
            { key: "day", label: "Day" },
            { key: "week", label: "Week" },
            { key: "month", label: "Month" },
          ]}
          value={p}
          onChange={setP}
        />
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <Money value={d.total} size={52} roll />
            <Delta now={d.total} before={d.prev} word={d.cmpWord} />
          </View>
          {d.note ? (
            <GT size={13} c={glass.soft}>
              {d.note}
            </GT>
          ) : null}
          <StylistDots s={series} />
        </View>

        <Animated.View key={`list-${p}`} entering={reduced ? undefined : FadeIn.duration(260)}>
          <GlassCard style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
            <Label style={{ marginBottom: 4 }}>{d.list.kind === "customers" ? "Customers today" : d.list.title}</Label>
            {d.list.kind === "customers" ? (
              d.list.rows.length ? (
                d.list.rows.map((r, i) => (
                  <View key={r.visitId} style={{ flexDirection: "row", gap: 10, alignItems: "center", paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderColor: glass.veil(0.1) }}>
                    <GT size={14} c={glass.soft} style={{ width: 42, fontVariant: ["tabular-nums"] }}>
                      {r.time}
                    </GT>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <GT size={14} w="semibold" numberOfLines={1}>
                        {r.name}
                      </GT>
                      <GT size={13} c={glass.soft} numberOfLines={1}>
                        {r.services}
                      </GT>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <GT size={14} w="bold" style={{ fontVariant: ["tabular-nums"] }}>
                        {inr(r.amount)}
                      </GT>
                      <GT size={11} w="semibold" c={glass.soft} style={{ letterSpacing: 0.6, textTransform: "uppercase" }}>
                        {r.method}
                      </GT>
                    </View>
                  </View>
                ))
              ) : (
                <GT size={14} c={glass.soft} style={{ paddingVertical: 8 }}>
                  No paid customers yet today.
                </GT>
              )
            ) : (
              <>
                {d.list.rows.map((r, i) => (
                  <View key={r.label} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderColor: glass.veil(0.1) }}>
                    <View style={{ flex: 1 }}>
                      <GT size={14} w="semibold">
                        {r.label}
                      </GT>
                      <GT size={13} c={glass.soft}>
                        {r.closed ? "Closed" : `${r.customers} customer${r.customers === 1 ? "" : "s"}`}
                      </GT>
                    </View>
                    <GT size={14} w="bold" c={r.closed ? glass.soft : glass.cream} style={{ fontVariant: ["tabular-nums"] }}>
                      {r.closed ? "—" : inr(r.earned)}
                    </GT>
                  </View>
                ))}
                {d.topServices.length ? (
                  <View style={{ marginTop: 10, gap: 6 }}>
                    <Label>Top services</Label>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                      {d.topServices.map((t) => (
                        <View key={t} style={{ paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: glass.card2 }}>
                          <GT size={12.5} c={glass.soft}>
                            {t}
                          </GT>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : null}
              </>
            )}
          </GlassCard>
        </Animated.View>
    </GlassScreen>
  );
}

/**
 * One stylist's days, weeks or months in dots, on the same scale: this one bright, the others at half
 * strength, and last month beside each week. Every amount is written over its dots; with 12 months
 * only the best one and this one are.
 */
function StylistDots({ s }: { s: LineSeries }) {
  const { w, onLayout } = useWidth();
  const ROWS = 11;
  const n = s.vals.length;
  const slot = w / n;
  const pair = !!s.ghost;
  const cols = Math.max(1, Math.min(pair ? 2 : 4, Math.floor((slot - 12) / (pair ? 18 : 9))));
  const top = Math.max(1, ...[...s.vals, ...(s.ghost ?? [])].map((x) => x ?? 0));
  const h = ROWS * 9 + 6;
  const rows = (v: number) => (v > 0 ? Math.max(1, Math.round((v / top) * ROWS)) : 0);
  const say = (v: number | null, i: number) => (v === null ? (s.closed.includes(i) ? "closed" : "to come") : inr(v));
  const block = (key: string, v: number, x0: number, strong: boolean) => (
    <G key={key} opacity={strong ? 1 : 0.5}>
      {Array.from({ length: Math.max(1, rows(v)) * cols }, (_, d) => (
        <Circle key={d} cx={x0 + (d % cols) * 9} cy={h - 4 - Math.floor(d / cols) * 9} r={rows(v) ? (strong ? 2.5 : 2.2) : 1.1} fill={glass.cream} />
      ))}
    </G>
  );
  return (
    <View style={{ marginTop: 10, gap: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
        <GT size={18.5}>{s.title}</GT>
        <GT size={14} c={glass.soft}>
          {pair ? `${s.ghostName} beside it, paler` : s.avg !== null ? `avg ${shortInr(Math.round(s.avg / 50) * 50)} / ${s.unit}` : ""}
        </GT>
      </View>
      <View onLayout={onLayout} style={{ height: h + 50 }} accessible accessibilityLabel={`${s.title}: ${s.labels.map((l, i) => `${l} ${say(s.vals[i], i)}${pair ? `, ${s.ghostName} ${say(s.ghost![i], -1)}` : ""}`).join("; ")}`}>
        {w ? (
          <>
            <Svg width={w} height={h} style={{ position: "absolute", top: 24 }}>
              {s.vals.map((v, i) => {
                const span = (cols - 1) * 9;
                const mid = i * slot + slot / 2;
                const g = s.ghost?.[i];
                return (
                  <G key={i}>
                    {g != null ? block(`g${i}`, g, mid - span - 6, false) : null}
                    {v !== null ? block(`v${i}`, v, pair ? mid + 6 : mid - span / 2, i === s.partial) : null}
                  </G>
                );
              })}
            </Svg>
            {s.vals.map((v, i) => {
              const now = i === s.partial;
              const text = v === null ? (s.closed.includes(i) ? "Closed" : "") : n <= 8 || now || i === s.best ? shortInr(v) : "";
              const up = Math.max(v ? rows(v) : 1, s.ghost?.[i] ? rows(s.ghost[i]!) : 0);
              return (
                <View key={i} style={{ position: "absolute", left: i * slot - 8, width: slot + 16, top: 0, height: h + 50, alignItems: "center" }} pointerEvents="none">
                  <GT size={13} c={now ? glass.cream : glass.soft} style={{ position: "absolute", top: 24 + h - 4 - (v === null ? 1 : up) * 9 - 15 }} numberOfLines={1}>
                    {text}
                  </GT>
                  <GT size={12.5} w={now ? "bold" : "medium"} c={now ? glass.cream : glass.soft} style={{ position: "absolute", bottom: 0 }} numberOfLines={1}>
                    {s.labels[i]}
                  </GT>
                </View>
              );
            })}
          </>
        ) : null}
      </View>
    </View>
  );
}
