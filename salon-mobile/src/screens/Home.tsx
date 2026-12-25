/**
 * Staff Home (BUILD-SPEC 4.2–4.4; look: design-studies/mirror/BUILD-PLAN.md): the customer's
 * number first, then the customer in my chair with Pay, MY earnings (only my own money: today,
 * wallet or paid directly, month total), my customers today and my bookings. The salon line only
 * counts busy chairs.
 */
import { useMemo, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { GlassCard, GlassScreen, GT } from "../components/glass";
import { Icon } from "../components/Icon";
import { BigCard, CardRail, Chip, ChipRow, Counts, DotChart, Figure, Head, Line, Money, Round } from "../components/parts";
import { Press } from "../components/Press";
import * as C from "../domain/calendar";
import * as E from "../domain/engine";
import { istDate } from "../domain/rules";
import { useData } from "../domain/store";
import { inr } from "../format";
import { useNav } from "../nav/Navigator";
import { StaffDock, useStaffTabs } from "../nav/StaffTabs";
import { glass } from "../theme/tokens";
import { istTime, useCurrentStaff } from "./Attendance";

export function Home() {
  const data = useData();
  const me = useCurrentStaff();
  const nav = useNav();
  const tabs = useStaffTabs();
  const searchRef = useRef<View>(null);
  const today = istDate();
  const day = useMemo(() => (me ? E.staffDay(data, me.id) : null), [data, me]);
  const bookings = useMemo(() => (me ? E.appointmentsOn(data, today).filter((a) => a.staffId === me.id && a.status !== "CANCELLED") : []), [data, me, today]);
  const toSend = useMemo(() => E.appointmentRemindersDue(data).length, [data]);
  if (!me || !day) return <GlassScreen title="Home">{null}</GlassScreen>;
  const news = E.leaveUpdates(data, me.id);
  const onLeave = E.leaveOn(data, me.id, today);
  const mark = data.attendance.find((a) => a.staffId === me.id && a.date === today);
  const initials = me.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const chair = day.chair;
  const openCounter = () => nav.push({ name: "counter" }, { from: searchRef, fromColor: glass.dock, toColor: glass.deep });

  return (
    <GlassScreen
      title={`Hi ${me.name.split(" ")[0]}`}
      role={me.chair}
      sub={[C.shortDay(today), mark ? `In at ${istTime(mark.checkInAt).replace(/ (AM|PM)$/, "")}` : null, `${bookings.length} booking${bookings.length === 1 ? "" : "s"} today`].filter(Boolean).join(" · ")}
      right={
        <Round label={`${me.name}. Open my profile`} onPress={() => tabs?.go("me")}>
          <GT size={14}>{initials}</GT>
        </Round>
      }
      after={<StaffDock />}
    >
      <Press onPress={openCounter} accessibilityLabel="Customer walked in: enter their mobile number" scaleTo={0.98}>
        <View ref={searchRef} collapsable={false} style={{ flexDirection: "row", alignItems: "center", gap: 11, paddingLeft: 17, paddingRight: 4, height: 52, borderRadius: 999, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine }}>
          <Icon name="mobile" color={glass.cream} size={20} />
          <GT size={15.5} style={{ flex: 1 }}>
            Customer's mobile number
          </GT>
          <Round icon="go" kind="next" label="" size={43} />
        </View>
      </Press>

      {news.length ? (
        <Press onPress={() => nav.push({ name: "myLeave" })} accessibilityLabel="Leave update from the owner. Open" scaleTo={0.985}>
          <GlassCard style={{ padding: 14, flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <GT size={16}>
                {news[0].status === "APPROVED" ? "Leave approved · " : "Leave declined · "}
                {news[0].from === news[0].to ? C.shortDay(news[0].from) : `${C.shortDay(news[0].from)} – ${C.shortDay(news[0].to)}`}
              </GT>
              <GT size={14} c={glass.soft}>
                {news[0].status === "APPROVED" ? "Your calendar is updated. Tap to see it." : `Owner: “${news[0].reason}”`}
              </GT>
            </View>
            <Icon name="chevron" color={glass.soft} size={16} />
          </GlassCard>
        </Press>
      ) : null}
      {onLeave ? (
        <GlassCard style={{ padding: 14 }}>
          <GT size={16}>You're on leave today</GT>
          <GT size={14} c={glass.soft}>
            Nobody can book you today. Enjoy the day off.
          </GT>
        </GlassCard>
      ) : null}

      <CardRail>
        {chair ? (
          <BigCard
            tone="hot"
            icon="counter"
            label={chair.customerName}
            note={`In my chair since ${istTime(chair.visit.createdAt).replace(/ (AM|PM)$/, "")} · ${chair.services.join(" + ")}`}
            amount={chair.amount}
            button="Pay"
            onButton={() => nav.push({ name: "visit", id: chair.visit.id })}
          />
        ) : (
          <BigCard tone="hot" icon="counter" label={`${me.chair} is free`} note="Enter the next customer's number when they walk in." figure={<Figure value="Free" size={47} />} onPress={openCounter} a11y={`${me.chair} is free. Add the next customer`} />
        )}
        <BigCard tone="money" icon="rupee" label="My earnings today" note={`${day.counts.paid} paid · cash, UPI or card ${inr(day.direct)}${day.wallet ? ` · wallet ${inr(day.wallet)}` : ""}`} amount={day.earned} short={day.earned >= 100000} onPress={() => nav.push({ name: "myCustomers" })} a11y={`My earnings today ${inr(day.earned)}: ${inr(day.direct)} cash, UPI or card, ${inr(day.wallet)} from wallets`} />
        <BigCard tone="third" icon="calendar" label={`My ${C.MONTHS[Number(today.slice(5, 7)) - 1]}`} note="So far this month" amount={day.monthTotal} short={day.monthTotal >= 100000} onPress={() => nav.push({ name: "myCustomers" })} a11y={`This month ${inr(day.monthTotal)}`} />
      </CardRail>

      <View style={{ gap: 6 }}>
        <Head onMore={() => nav.push({ name: "myCustomers" })} a11y={`My customers today: ${day.counts.handled} handled, ${day.counts.paid} paid, ${day.counts.inChair} in the chair, ${day.counts.new} new. See all`}>
          My customers today
        </Head>
        <Counts
          items={[
            { n: day.counts.handled, label: "Handled" },
            { n: day.counts.paid, label: "Paid" },
            { n: day.counts.inChair, label: "In chair" },
            { n: day.counts.new, label: "New" },
          ]}
        />
      </View>

      <Line style={{ marginTop: 4 }} />
      <Press onPress={() => nav.push({ name: "todayBookings" })} accessibilityLabel={`Your bookings today: ${bookings.length}. Salon reminders to send: ${toSend}`} scaleTo={0.985}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <GT size={17}>Your bookings today</GT>
            <GT size={14} c={glass.soft}>
              {toSend ? `Salon: ${toSend} on-the-day reminder${toSend === 1 ? "" : "s"} to send` : "All reminders sent"}
            </GT>
          </View>
          <Figure value={bookings.length} size={38} />
        </View>
      </Press>
      <Line />
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
        <GT size={15}>Salon now</GT>
        <GT size={15} c={glass.soft}>
          {day.salonBusy} of {day.salonChairs} chairs busy
        </GT>
      </View>
    </GlassScreen>
  );
}

/** My customers (BUILD-SPEC 4.3): today's customers one by one, and the month so far. */
export function MyCustomers() {
  const data = useData();
  const me = useCurrentStaff();
  const nav = useNav();
  const today = istDate();
  const day = useMemo(() => (me ? E.staffDay(data, me.id) : null), [data, me]);
  const month = useMemo(() => (me ? E.staffMonth(data, me.id, today.slice(0, 7)) : null), [data, me, today]);
  const [filter, setFilter] = useState<"all" | "paid" | "chair">("all");
  const [picked, setPicked] = useState(today);
  if (!me || !day || !month) return <GlassScreen title="My customers">{null}</GlassScreen>;
  const list = day.customers.filter((c) => (filter === "all" ? true : filter === "paid" ? c.visit.status === "PAID" : c.visit.status === "OPEN"));
  const todayIdx = Number(today.slice(8, 10)) - 1;
  const chair = day.chair;
  const on = month.days.find((d) => d.date === picked) ?? month.days[todayIdx];
  const closed = C.isClosed(on.date) && !on.total;
  return (
    <GlassScreen title="My customers" sub={C.shortDay(today)} back="Home" onBack={nav.pop}>
      <CardRail>
        {chair ? (
          <BigCard tone="hot" icon="counter" label={chair.customerName} note={`In my chair since ${istTime(chair.visit.createdAt).replace(/ (AM|PM)$/, "")} · ${chair.services.join(" + ")}`} amount={chair.amount} button="Pay" onButton={() => nav.push({ name: "visit", id: chair.visit.id })} />
        ) : null}
        <BigCard tone="money" icon="rupee" label="Paid today" note={`${day.counts.paid} customer${day.counts.paid === 1 ? "" : "s"}`} amount={day.earned} />
      </CardRail>
      <ChipRow>
        {(
          [
            ["all", `All ${day.counts.handled}`],
            ["paid", `Paid ${day.counts.paid}`],
            ["chair", `In chair ${day.counts.inChair}`],
          ] as const
        ).map(([k, l]) => (
          <Chip key={k} label={l} on={filter === k} onPress={() => setFilter(k)} />
        ))}
      </ChipRow>
      <GlassCard style={{ paddingHorizontal: 14 }}>
        {list.length ? (
          list.map((c, i) => (
            <Pressable
              key={c.visit.id}
              onPress={() => (c.visit.status === "OPEN" ? nav.push({ name: "visit", id: c.visit.id }) : nav.push({ name: "profile", id: c.visit.customerId }))}
              accessibilityRole="button"
              accessibilityLabel={`${c.customerName}, ${c.services.join(" and ")}, ${inr(c.amount)}, ${c.visit.status === "OPEN" ? "in the chair" : "paid"}`}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}
            >
              <GT size={14} c={glass.soft} style={{ width: 42, fontVariant: ["tabular-nums"] }}>
                {istTime(c.visit.createdAt).replace(/ (AM|PM)/, "")}
              </GT>
              <View style={{ flex: 1 }}>
                <GT size={16} numberOfLines={1}>
                  {c.customerName}
                  {c.isNew ? <GT size={13.5} c={glass.ok}>{"  "}New</GT> : null}
                </GT>
                <GT size={14} c={glass.soft} numberOfLines={1}>
                  {c.services.join(" + ")}
                </GT>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <GT size={16} style={{ fontVariant: ["tabular-nums"] }}>
                  {inr(c.amount)}
                </GT>
                <GT size={13.5} c={glass.soft}>
                  {c.visit.status === "OPEN" ? "In chair" : `Paid · ${c.visit.walletPaid === c.visit.total ? "Wallet" : c.visit.paymentMethod === "UPI" ? "UPI" : c.visit.paymentMethod === "CARD" ? "Card" : "Cash"}`}
                </GT>
              </View>
            </Pressable>
          ))
        ) : (
          <GT size={14.5} c={glass.soft} style={{ paddingVertical: 14 }}>
            No customers here yet today.
          </GT>
        )}
      </GlassCard>
      <View style={{ gap: 4 }}>
        <Head note={inr(month.total)}>{`${C.MONTHS[Number(today.slice(5, 7)) - 1]} so far`}</Head>
        <View style={{ flexDirection: "row", gap: 10 }} accessibilityLiveRegion="polite">
          <Money value={on.total} />
          <View style={{ marginTop: 6 }}>
            <GT size={14}>{on.date === today ? "Today" : C.shortDay(on.date)}</GT>
            <GT size={14} c={glass.soft}>
              {closed ? "Salon closed" : `${on.customers} customer${on.customers === 1 ? "" : "s"}`}
            </GT>
          </View>
        </View>
        <DotChart
          a={[]}
          b={month.days.map((d, i) => (i > todayIdx ? null : d.total))}
          aLabel=""
          bLabel={`Each day from the 1st · tap a day`}
          rows={10}
          picked={{ s: "b", i: Number(on.date.slice(8, 10)) - 1 }}
          onPick={(_, i) => i <= todayIdx && setPicked(month.days[i].date)}
          a11y={month.days.slice(0, todayIdx + 1).map((d) => `${C.shortDay(d.date)} ${inr(d.total)}, ${d.customers} customers`).join("; ")}
        />
        <GT size={14} c={glass.soft}>
          {month.customers} customers{month.best ? ` · best day ${C.shortDay(month.best.date)} ${inr(month.best.total)}` : ""}
        </GT>
      </View>
    </GlassScreen>
  );
}
