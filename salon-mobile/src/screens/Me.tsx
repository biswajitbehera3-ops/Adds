/**
 * The stylist's own Profile tab (BUILD-SPEC 4.15). Only their own details, no
 * business numbers: photo, chair, shift, weekly off, joined date, then the sections
 * Attendance, Leave, Change password, Privacy & terms and Log out. Leave requests go to the
 * owner (4.16); the owner's answer shows here as a notification until it has been seen.
 */
import { useEffect, useMemo, useState } from "react";
import { Image, Linking, Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { FadeInDown, useReducedMotion } from "react-native-reanimated";
import { AttendanceMonth } from "../components/AttendanceMonth";
import { GhostButton, GlassCard, GlassScreen, GlassSheet, GoldButton, GT, SectionLabel } from "../components/glass";
import { Icon } from "../components/Icon";
import { Arch, Chip, Counts, Knob, Line, MenuRow, pickBox, Strip, Tag } from "../components/parts";
import { Press } from "../components/Press";
import { useToast } from "../components/Toast";
import config from "../config/salon";
import { checkSecret, makeSecret, MIN_PASSWORD } from "../domain/auth";
import * as C from "../domain/calendar";
import * as E from "../domain/engine";
import { UserError } from "../domain/errors";
import { istDate } from "../domain/rules";
import { commit, getData, setSession, useData } from "../domain/store";
import type { LeaveRequest } from "../domain/types";
import { formatPhone } from "../format";
import { useNav } from "../nav/Navigator";
import { hasher } from "../platform/hasher";
import { photoUri } from "../platform/photos";
import { glass, type as font } from "../theme/tokens";
import { StaffDock } from "../nav/StaffTabs";
import { istTime, useCurrentStaff } from "./Attendance";

const TYPE: Record<LeaveRequest["type"], string> = { CASUAL: "Casual", SICK: "Sick", OTHER: "Other" };
const offDays = () => config.appointments.closedDays.map((d) => C.WEEKDAYS[d]).join(", ") || "None";
const daysText = (n: number) => (n === 0.5 ? "Half day" : `${n} ${n === 1 ? "day" : "days"}`);
const range = (l: { from: string; to: string }) => (l.from === l.to ? C.shortDay(l.from) : `${C.shortDay(l.from)} – ${C.shortDay(l.to)}`);

// ── My profile ───────────────────────────────────────────────────────────────

export function MyProfile({ onBack }: { onBack?: () => void }) {
  const data = useData();
  const me = useCurrentStaff();
  const nav = useNav();
  const [out, setOut] = useState(false);
  if (!me) return <GlassScreen title="My profile">{null}</GlassScreen>;
  const today = istDate();
  const att = E.myAttendance(data, me.id, today.slice(0, 7));
  const leave = E.myLeave(data, me.id);
  const updates = E.leaveUpdates(data, me.id);
  const checkIn = E.todaysAttendance(data, me.id);
  const onLeave = E.leaveOn(data, me.id, today);
  const latest = data.attendance.filter((a) => a.staffId === me.id).sort((a, b) => b.checkInAt.localeCompare(a.checkInAt))[0] ?? null;
  const months = Math.floor(att.daysWithSalon / 30.44);

  return (
    <GlassScreen
      title="My profile"
      role={me.chair}
      back={onBack ? "Home" : undefined}
      onBack={onBack}
      after={
        <>
        <StaffDock />
        <GlassSheet open={out} onClose={() => setOut(false)} label="Log out">
          <View style={{ paddingHorizontal: 20, paddingBottom: 24, gap: 12 }}>
            <GT size={21} w="heavy">
              Log out of this phone?
            </GT>
            <GT size={14.5} c={glass.soft}>
              Today's attendance and any customer in your chair stay saved. To come back, log in with your mobile number and password.
            </GT>
            <GoldButton label="Log out" danger onPress={() => setSession(null)} />
            <GhostButton label="Stay logged in" onPress={() => setOut(false)} />
          </View>
        </GlassSheet>
        </>
      }
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
        <StaffPhoto photoKey={me.photoKey || latest?.photoKey || null} name={me.name} size={104} />
        <View style={{ flex: 1, gap: 3 }}>
          <GT size={26} style={{ lineHeight: 32 }}>
            {me.name}
          </GT>
          <GT size={14.5} c={glass.soft}>
            Stylist · {me.chair}
          </GT>
          <Tag dot={onLeave ? glass.dotLeave : checkIn ? glass.dotOk : glass.veil(0.5)} style={{ marginTop: 6 }}>
            {onLeave ? "On leave today" : checkIn ? `In · ${istTime(checkIn.checkInAt)} today` : "Not checked in"}
          </Tag>
        </View>
      </View>

      <GlassCard style={{ flexDirection: "row", flexWrap: "wrap", overflow: "hidden" }}>
        <Detail label="Mobile (login)" value={formatPhone(me.phone)} />
        <Detail label="Chair" value={me.chair} />
        <Detail label="Shift" value={`${C.clock(config.shift.start).time} – ${C.clock(config.appointments.close).time} ${C.clock(config.appointments.close).ampm.toLowerCase()}`} />
        <Detail label="Weekly off" value={offDays()} />
        <Detail label="Joined" value={C.shortDay(att.joined)} />
        <Detail label="With the salon" value={months >= 1 ? `${months} month${months === 1 ? "" : "s"}` : `${att.daysWithSalon} days`} />
      </GlassCard>

      {updates.length ? (
        <Press onPress={() => nav.push({ name: "myLeave" })} accessibilityLabel="Leave update from the owner. Open" scaleTo={0.985}>
          <Strip tone={updates[0].status === "APPROVED" ? "money" : "hot"}>
            <View style={{ flex: 1 }}>
              <GT size={16} w="bold">
                {updates[0].status === "APPROVED" ? `Leave approved ✓ ${range(updates[0])}` : `Leave declined · ${range(updates[0])}`}
              </GT>
              <GT size={14} c={glass.soft}>
                {updates[0].status === "APPROVED" ? "Your calendar is updated." : `Owner: “${updates[0].reason}”`}
                {updates.length > 1 ? ` · ${updates.length - 1} more` : ""}
              </GT>
            </View>
            <Icon name="chevron" color={glass.cream} size={16} />
          </Strip>
        </Press>
      ) : null}

      <GlassCard style={{ overflow: "hidden" }}>
        <MenuRow first icon="calendar" title="Attendance" sub={`${att.month.present} days present this month · ${att.month.late} late`} onPress={() => nav.push({ name: "myAttendance" })} />
        <MenuRow
          icon="spark"
          title="Leave"
          sub={leave.next ? `Next: ${range(leave.next)}, approved${leave.waiting ? ` · ${leave.waiting} waiting` : ""}` : leave.waiting ? `${leave.waiting} waiting for the owner` : "Request leave"}
          badge={updates.length || undefined}
          onPress={() => nav.push({ name: "myLeave" })}
        />
        <MenuRow icon="lock" title="Change password" sub={`Login: ${formatPhone(me.phone)}`} onPress={() => nav.push({ name: "changePassword" })} />
        <MenuRow icon="copy" title="Privacy & terms" sub="Your data and the salon's rules" onPress={() => nav.push({ name: "staffPrivacy" })} />
        <MenuRow icon="back" title="Log out" danger onPress={() => setOut(true)} />
      </GlassCard>
    </GlassScreen>
  );
}

/** The photo the owner uploaded, else the latest check-in selfie, else initials, in a lit arched mirror. */
function StaffPhoto({ photoKey, name, size }: { photoKey: string | null; name: string; size: number }) {
  const [uri, setUri] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    photoUri(photoKey).then((u) => live && setUri(u));
    return () => void (live = false);
  }, [photoKey]);
  return (
    <Arch width={size} height={Math.round(size * 1.24)}>
      {uri ? (
        <Image source={{ uri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" accessibilityLabel={`${name}'s photo`} />
      ) : (
        <GT size={size * 0.32} accessibilityLabel={`${name}, no photo yet`}>
          {name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase()}
        </GT>
      )}
    </Arch>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ width: "50%", paddingHorizontal: 16, paddingVertical: 10, borderColor: glass.veil(0.14), borderTopWidth: 1, marginTop: -1 }}>
      <GT size={13} c={glass.soft}>
        {label}
      </GT>
      <GT size={15.5} w="bold" numberOfLines={1}>
        {value}
      </GT>
    </View>
  );
}

// ── Attendance ───────────────────────────────────────────────────────────────

export function MyAttendance() {
  const data = useData();
  const me = useCurrentStaff();
  const nav = useNav();
  const today = istDate();
  const [month, setMonth] = useState(today.slice(0, 7));
  if (!me) return <GlassScreen title="Attendance">{null}</GlassScreen>;
  const a = E.myAttendance(data, me.id, month);
  const first = a.joined.slice(0, 7);
  const months = Math.floor(a.daysWithSalon / 30.44);
  return (
    <GlassScreen title="Attendance" back="My profile" onBack={nav.pop}>
      <Counts
        size={38}
        items={[
          { n: a.month.present, label: "present" },
          { n: a.month.late, label: "late" },
          { n: a.month.leave, label: "leave" },
          { n: a.month.absent, label: "absent" },
        ]}
      />
      <AttendanceMonth cells={a.cells} month={month} onMonth={setMonth} first={first} today={today} />
      <Line />
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View>
          <GT size={14} c={glass.soft}>
            Joined
          </GT>
          <GT size={18.5}>
            {C.WEEKDAYS[C.dayOfWeek(a.joined)].slice(0, 3)} {C.dayNum(a.joined)} {C.MONTHS[Number(a.joined.slice(5, 7)) - 1].slice(0, 3)} {a.joined.slice(0, 4)}
          </GT>
          <GT size={14} c={glass.soft}>
            {a.presentSinceJoin} days present · {a.leaveSinceJoin} days leave
          </GT>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <GT size={34}>{months >= 1 ? `${months} mo` : `${a.daysWithSalon} d`}</GT>
          <GT size={14} c={glass.soft}>
            with the salon
          </GT>
        </View>
      </View>
      <SectionLabel>Last check-ins</SectionLabel>
      <GlassCard style={{ paddingHorizontal: 14 }}>
        {a.lastCheckIns.length ? (
          a.lastCheckIns.map((x, i) => (
            <View key={x.date} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
              <View style={{ flex: 1 }}>
                <GT size={14.5} w="bold">
                  {C.shortDay(x.date)}
                </GT>
                <GT size={13} c={glass.soft}>
                  Selfie at {istTime(x.at)}
                </GT>
              </View>
              <Tag dot={x.late ? glass.dotLate : glass.dotOk} style={{ alignSelf: "center" }}>
                {x.late ? "Late" : "On time"}
              </Tag>
            </View>
          ))
        ) : (
          <GT size={14} c={glass.soft} style={{ paddingVertical: 12 }}>
            No check-ins yet.
          </GT>
        )}
      </GlassCard>
    </GlassScreen>
  );
}

// ── Leave ────────────────────────────────────────────────────────────────────

export function MyLeave() {
  const data = useData();
  const me = useCurrentStaff();
  const nav = useNav();
  const toast = useToast();
  const reduced = useReducedMotion();
  const [asking, setAsking] = useState(false);
  const [armed, setArmed] = useState<string | null>(null);
  // Opening Leave is seeing the owner's answers: the notification clears.
  useEffect(() => {
    if (me && E.leaveUpdates(getData(), me.id).length) commit((d) => E.markLeaveSeen(d, me.id));
  }, [me, data.leaves.length]);
  if (!me) return <GlassScreen title="Leave">{null}</GlassScreen>;
  const l = E.myLeave(data, me.id);
  const year = istDate().slice(0, 4);
  return (
    <GlassScreen
      title="Leave"
      back="My profile"
      onBack={nav.pop}
      after={<RequestLeaveSheet open={asking} staffId={me.id} onClose={() => setAsking(false)} onSent={() => (setAsking(false), toast("Sent to the owner"))} />}
    >
      {l.next ? (
        <Strip>
          <View style={{ flex: 1 }}>
            <GT size={14} c={glass.soft}>
              Next leave
            </GT>
            <GT size={18.5}>{range(l.next)}</GT>
            <GT size={14} c={glass.soft}>
              {TYPE[l.next.type]} · {daysText(E.leaveWorkingDays(l.next.from, l.next.to, l.next.halfDay))}
            </GT>
          </View>
          <Status s="APPROVED" />
        </Strip>
      ) : null}
      <GoldButton label="+ Request leave" onPress={() => setAsking(true)} />
      <Counts
        size={38}
        items={[
          { n: l.takenThisYear, label: `days in ${year}` },
          { n: l.waiting, label: "waiting" },
          { n: l.declined, label: "declined" },
        ]}
      />
      <SectionLabel>My requests</SectionLabel>
      {l.requests.length ? (
        <GlassCard style={{ overflow: "hidden" }}>
          {l.requests.map((r, i) => (
            <Animated.View key={r.id} entering={reduced ? undefined : FadeInDown.duration(260).delay(i * 30)} style={{ paddingHorizontal: 14, paddingVertical: 12, gap: 4, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <GT size={15} w="bold">
                    {range(r)}
                  </GT>
                  <GT size={13} c={glass.soft}>
                    {TYPE[r.type]} · {daysText(r.workingDays)}
                    {r.status === "APPROVED" && r.decidedAt ? ` · approved ${C.shortDay(istDate(new Date(r.decidedAt)))}` : ""}
                  </GT>
                </View>
                <Status s={r.status} />
              </View>
              {r.status === "DECLINED" && r.reason ? (
                <GT size={13} c={glass.faint} style={{ fontStyle: "italic" }}>
                  Owner: “{r.reason}”
                </GT>
              ) : null}
              {r.note ? (
                <GT size={13} c={glass.faint}>
                  Your note: {r.note}
                </GT>
              ) : null}
              {r.status === "WAITING" ? (
                <Pressable
                  onPress={() => {
                    if (armed !== r.id) return setArmed(r.id);
                    try {
                      commit((d) => E.withdrawLeave(d, { id: r.id, staffId: me.id }));
                      toast("Request withdrawn");
                    } catch (e) {
                      toast(e instanceof UserError ? e.message : "Couldn't withdraw it", "error");
                    }
                  }}
                  accessibilityRole="button"
                  hitSlop={6}
                >
                  <GT size={14} w="bold" c={glass.cream} style={{ textDecorationLine: "underline" }}>
                    {armed === r.id ? "Tap again to withdraw" : "Withdraw request"}
                  </GT>
                </Pressable>
              ) : null}
            </Animated.View>
          ))}
        </GlassCard>
      ) : (
        <GT size={14} c={glass.soft}>
          No leave asked for yet.
        </GT>
      )}
      <GT size={13} c={glass.faint} style={{ textAlign: "center" }}>
        Once the owner approves, your calendar shows the leave, nobody can book you that day, and it counts as leave in attendance, not absent.
      </GT>
    </GlassScreen>
  );
}

function Status({ s }: { s: LeaveRequest["status"] }) {
  const [t, dot] = (
    {
      WAITING: ["Waiting for owner", glass.dotLeave],
      APPROVED: ["Approved", glass.dotOk],
      DECLINED: ["Declined", glass.dotWarn],
      WITHDRAWN: ["Withdrawn", glass.veil(0.5)],
    } as const
  )[s];
  return (
    <Tag dot={dot} style={{ alignSelf: "center" }}>
      {t}
    </Tag>
  );
}

function RequestLeaveSheet({ open, staffId, onClose, onSent }: { open: boolean; staffId: string; onClose: () => void; onSent: () => void }) {
  const toast = useToast();
  const today = istDate();
  const days = useMemo(() => Array.from({ length: 60 }, (_, i) => C.addDays(today, i)), [today]);
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [type, setType] = useState<LeaveRequest["type"]>("CASUAL");
  const [half, setHalf] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!open) return;
    setFrom(null);
    setTo(null);
    setType("CASUAL");
    setHalf(false);
    setNote("");
  }, [open]);
  const pick = (d: string) => {
    // First tap sets the first day; a later day sets the last day; an earlier one starts over.
    if (!from || (to && to !== from) || d < from) {
      setFrom(d);
      setTo(d);
    } else setTo(d);
    setHalf(false);
  };
  const working = from && to ? E.leaveWorkingDays(from, to, half) : 0;
  const offInside = from && to ? C.addDays(from, 0) <= to && E.leaveWorkingDays(from, to) < (Date.parse(to) - Date.parse(from)) / 86400000 + 1 : false;
  const send = () => {
    try {
      commit((d) => E.requestLeave(d, { staffId, from: from!, to: to!, type, halfDay: half, note }));
      onSent();
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't send it", "error");
    }
  };
  return (
    <GlassSheet open={open} onClose={onClose} label="Request leave">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 12 }} keyboardShouldPersistTaps="handled">
        <GT size={21} w="heavy">
          Request leave
        </GT>
        <GT size={13.5} c={glass.soft}>
          Tap the first day, then the last day.
        </GT>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {days.map((d) => {
            const closed = C.isClosed(d);
            const inRange = from && to && d >= from && d <= to;
            const edge = d === from || d === to;
            return (
              <Pressable
                key={d}
                onPress={() => pick(d)}
                accessibilityRole="button"
                accessibilityState={{ selected: !!inRange }}
                accessibilityLabel={`${C.shortDay(d)}${closed ? ", weekly off" : ""}`}
                style={[{ width: 50, paddingVertical: 7, borderRadius: 16, alignItems: "center", opacity: closed ? 0.5 : 1 }, pickBox(!!edge), inRange && !edge ? { backgroundColor: glass.shade(0.62) } : null]}
              >
                <GT size={12} c={glass.soft}>
                  {C.WEEKDAYS[C.dayOfWeek(d)].slice(0, 3)}
                </GT>
                <GT size={17} w="bold">
                  {C.dayNum(d)}
                </GT>
                <GT size={11.5} c={glass.soft}>
                  {C.MONTHS[Number(d.slice(5, 7)) - 1].slice(0, 3)}
                </GT>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Field label="From" value={from ? C.shortDay(from) : "—"} />
          <Field label="To" value={to ? C.shortDay(to) : "—"} />
        </View>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {(["CASUAL", "SICK", "OTHER"] as const).map((t) => (
            <Chip key={t} label={TYPE[t]} on={type === t} onPress={() => setType(t)} />
          ))}
        </View>
        {from && from === to && !C.isClosed(from) ? (
          <Pressable onPress={() => setHalf((h) => !h)} accessibilityRole="switch" accessibilityState={{ checked: half }} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 12, borderRadius: 16, backgroundColor: glass.card2, borderWidth: 1, borderColor: glass.veil(0.24) }}>
            <GT size={15}>Half day</GT>
            <Knob on={half} />
          </Pressable>
        ) : null}
        <TextInput
          value={note}
          onChangeText={setNote}
          maxLength={200}
          placeholder="Note for the owner (optional)"
          placeholderTextColor={glass.faint}
          accessibilityLabel="Note for the owner"
          style={{ fontFamily: font.medium, fontSize: 15, color: glass.cream, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 }}
        />
        {from && to ? (
          <View style={{ padding: 12, borderRadius: 14, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine }}>
            <GT size={14} c={glass.soft}>
              <GT size={14} w="heavy">
                {working ? `${daysText(working)}.` : "No working days."}
              </GT>{" "}
              {offInside ? `${offDays()} is your weekly off, so it isn't counted. ` : ""}Once approved, your chair shows "Off today" on the Live floor and no one can book you then.
            </GT>
          </View>
        ) : null}
        <GoldButton label="Send to owner" disabled={!from || !to || !working} onPress={send} />
      </ScrollView>
    </GlassSheet>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine }}>
      <GT size={12} w="bold" c={glass.faint}>
        {label}
      </GT>
      <GT size={15} w="bold">
        {value}
      </GT>
    </View>
  );
}

// ── Change password ──────────────────────────────────────────────────────────

export function ChangePassword() {
  const me = useCurrentStaff();
  const nav = useNav();
  const toast = useToast();
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!me) return <GlassScreen title="Change password">{null}</GlassScreen>;
  const rules = [
    { ok: next.length >= MIN_PASSWORD, text: `At least ${MIN_PASSWORD} characters` },
    { ok: !!next && next !== cur, text: "Not the same as the old one" },
    { ok: !!next && next === again, text: "Both new passwords match" },
  ];
  const save = async () => {
    setBusy(true);
    try {
      if (!(await checkSecret(me.secret, cur, hasher))) throw new UserError("The current password is wrong");
      const secret = await makeSecret(next, hasher);
      commit((d) => E.updateStaff(d, me.id, { secret }));
      toast("Password changed");
      nav.pop();
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't change it. Try again.", "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <GlassScreen title="Change password" back="My profile" onBack={nav.pop}>
      <PwField label="Current password" value={cur} onChange={setCur} show={show} onShow={() => setShow((s) => !s)} />
      <PwField label="New password" value={next} onChange={setNext} show={show} onShow={() => setShow((s) => !s)} />
      <PwField label="New password again" value={again} onChange={setAgain} show={show} onShow={() => setShow((s) => !s)} />
      <GlassCard style={{ padding: 14, gap: 8 }}>
        {rules.map((r) => (
          <View key={r.text} style={{ flexDirection: "row", alignItems: "center", gap: 8 }} accessible accessibilityLabel={`${r.text}: ${r.ok ? "done" : "not yet"}`}>
            <View style={{ width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1.2, borderColor: glass.veil(r.ok ? 0.9 : 0.35) }}>{r.ok ? <Icon name="check" color={glass.cream} size={12} strokeWidth={2.4} /> : null}</View>
            <GT size={14.5} c={glass.soft}>
              {r.text}
            </GT>
          </View>
        ))}
      </GlassCard>
      <GoldButton label={busy ? "Saving…" : "Save new password"} disabled={busy || !cur || !rules.every((r) => r.ok)} onPress={save} />
      <GT size={13.5} c={glass.faint} style={{ textAlign: "center" }}>
        Forgot it? Ask the owner: they can reset it from Staff. Your login stays your mobile number, {formatPhone(me.phone)}.
      </GT>
    </GlassScreen>
  );
}

function PwField({ label, value, onChange, show, onShow }: { label: string; value: string; onChange: (s: string) => void; show: boolean; onShow: () => void }) {
  return (
    <View style={{ gap: 5 }}>
      <GT size={13.5} w="semibold" c={glass.soft}>
        {label}
      </GT>
      <View style={{ flexDirection: "row", alignItems: "center", borderRadius: 14, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine, paddingHorizontal: 14 }}>
        <TextInput
          value={value}
          onChangeText={onChange}
          secureTextEntry={!show}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={label}
          style={{ flex: 1, minHeight: 48, fontFamily: font.semibold, fontSize: 16, color: glass.cream }}
        />
        <Pressable onPress={onShow} accessibilityRole="button" accessibilityLabel={show ? "Hide passwords" : "Show passwords"} hitSlop={8}>
          <GT size={13.5} w="bold" c={glass.cream}>
            {show ? "Hide" : "Show"}
          </GT>
        </Pressable>
      </View>
    </View>
  );
}

// ── Privacy & terms (staff) ──────────────────────────────────────────────────

export function StaffPrivacy() {
  const nav = useNav();
  const [openKey, setOpenKey] = useState<string | null>("keep");
  const r = config.retention;
  const b = config.business;
  const items: [string, string, string][] = [
    ["keep", "What we keep about you", "Your name, mobile number (your login), chair, password (scrambled: nobody can read it), check-in times, attendance selfies, leave requests, and the customers and amounts you served."],
    ["who", "Who sees it", "The owner sees everyone's attendance, leave and earnings. You see only your own. The app provider stores it securely for the salon."],
    ["long", "How long it is kept", `Selfies ${Math.round(r.attendancePhotoDays / 30)} months, then deleted, keeping only the check-in time. Attendance and earnings as long as wages and tax records need. When you leave, your login is turned off at once and your details are deleted 12 months later, apart from what the law requires.`],
    ["rights", "Your rights", `Ask the owner for a copy, a correction, or deletion. Contact ${b.grievance.name}, ${b.grievance.phone}. You can also complain to the Data Protection Board of India. The selfie is not face recognition: it is only a photo the owner can look at.`],
  ];
  return (
    <GlassScreen title="Privacy & terms" back="My profile" onBack={nav.pop}>
      <SectionLabel>About you</SectionLabel>
      <GlassCard style={{ overflow: "hidden" }}>
        {items.map(([k, title, body], i) => (
          <View key={k} style={{ borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
            <Pressable onPress={() => setOpenKey((o) => (o === k ? null : k))} accessibilityRole="button" accessibilityState={{ expanded: openKey === k }} style={{ flexDirection: "row", justifyContent: "space-between", padding: 14 }}>
              <GT size={14.5} w="bold">
                {title}
              </GT>
              <View style={{ transform: [{ rotate: openKey === k ? "90deg" : "0deg" }], alignSelf: "center" }}>
                <Icon name="chevron" color={glass.soft} size={15} />
              </View>
            </Pressable>
            {openKey === k ? (
              <GT size={14} c={glass.soft} style={{ paddingHorizontal: 14, paddingBottom: 14, lineHeight: 19 }}>
                {body}
              </GT>
            ) : null}
          </View>
        ))}
      </GlassCard>
      <SectionLabel>Customer data: your rules</SectionLabel>
      <GlassCard style={{ padding: 14, gap: 6 }}>
        {["Use customers' numbers only to serve and remind them here.", "No screenshots or sharing outside the app.", "Message only customers who agreed to messages; stop if they reply STOP."].map((t) => (
          <GT key={t} size={14} c={glass.soft}>
            • {t}
          </GT>
        ))}
      </GlassCard>
      <SectionLabel>Full documents</SectionLabel>
      <GlassCard style={{ overflow: "hidden" }}>
        {(
          [
            ["Privacy policy", () => Linking.openURL(config.legal.privacyUrl)],
            ["Terms of service", () => Linking.openURL(config.legal.termsUrl)],
            ["Customer notice, credits & licences", () => nav.push({ name: "legal" })],
          ] as const
        ).map(([t, go], i) => (
          <Pressable key={t} onPress={go} accessibilityRole="link" style={{ flexDirection: "row", justifyContent: "space-between", padding: 14, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
            <GT size={14.5} w="bold">
              {t}
            </GT>
            <GT size={14} c={glass.soft}>
              {i < 2 ? "↗" : "›"}
            </GT>
          </Pressable>
        ))}
      </GlassCard>
      <GT size={13} c={glass.faint} style={{ textAlign: "center" }}>
        Notice version {config.legal.noticeVersion} · no cookies, ads or tracking
      </GT>
    </GlassScreen>
  );
}
