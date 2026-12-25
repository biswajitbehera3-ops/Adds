/**
 * Customer walked in (BUILD-SPEC 4.5, 4.8, 4.20, 8.1, 8.2). Ten keypad taps open the customer's
 * card: the last visit with each service and the price paid, what they usually have, their wallet,
 * and up to two things to suggest today. Staff pick services (or "Same as last time") and start the
 * visit; payment comes later on the bill. A new customer needs a name and their consent (nothing
 * pre-ticked). The keypad never animates: instant tint only (MOTION.md).
 */
import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { FadeInDown, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Backdrop, GlassCard, GoldButton, GT } from "../components/glass";
import { LastVisitCard, Usual } from "../components/History";
import { Icon } from "../components/Icon";
import { BigCard, CardRail, Figure, Head, Line, Round, Tag, Title, TopBar } from "../components/parts";
import { Press } from "../components/Press";
import { ServicePicker } from "../components/ServicePicker";
import { useToast } from "../components/Toast";
import { WhatsAppCode } from "../components/Guards";
import { TopUpSheet } from "../components/TopUpSheet";
import * as C from "../domain/calendar";
import * as E from "../domain/engine";
import { UserError } from "../domain/errors";
import { customerHistory, sameAsLast, suggestToday, type Suggestion } from "../domain/history";
import { priceItems } from "../domain/rules";
import { commit, useData, useSession } from "../domain/store";
import { formatPhone, inr } from "../format";
import { useNav } from "../nav/Navigator";
import { glass, GUTTER, type } from "../theme/tokens";
import { istTime, useCurrentStaff } from "./Attendance";

export function Counter() {
  const data = useData();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [digits, setDigits] = useState("");
  const [topUp, setTopUp] = useState(false);
  const lookup = useMemo(() => (digits.length === 10 ? safeLookup(data, digits) : null), [data, digits]);
  const customer = lookup?.customer ?? null;
  const shown = digits.padEnd(10, "·");
  const clear = digits ? (
    <Press onPress={() => setDigits("")} accessibilityLabel="Start over" hitSlop={6} style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: glass.round, justifyContent: "center" }}>
      <GT size={14}>Clear</GT>
    </Press>
  ) : null;
  const bar = <TopBar back="Home" onBack={nav.pop} right={clear} />;

  if (customer)
    return (
      <Backdrop>
        <Animated.View entering={reduced ? undefined : FadeInDown.duration(320)} style={{ flex: 1 }}>
          <StartVisit key={customer.id} customerId={customer.id} bar={bar} onTopUp={() => setTopUp(true)} />
        </Animated.View>
        <TopUpSheet customer={customer} visible={topUp} onClose={() => setTopUp(false)} />
      </Backdrop>
    );
  return (
    <Backdrop>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 30, gap: 14 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {bar}
        <Title sub={lookup ? `+91 ${formatPhone(digits)} isn't on file yet.` : "Type their mobile number. The app knows the rest."}>{lookup ? "New customer" : "Customer walked in"}</Title>
        {lookup ? (
          <Animated.View entering={reduced ? undefined : FadeInDown.duration(320)}>
            <NewCustomer phone={digits} />
          </Animated.View>
        ) : (
          <>
            <View accessible accessibilityLabel={digits ? `Phone number ${digits.split("").join(" ")}` : "Customer's mobile number, empty"} style={{ marginTop: 10, flexDirection: "row", alignItems: "flex-end", gap: 8, minHeight: 56 }}>
              <GT size={18} c={glass.soft} style={{ marginBottom: 10 }}>
                +91
              </GT>
              <Figure value={`${digits.slice(0, 5)}${digits.length > 5 ? ` ${digits.slice(5)}` : ""}`} size={46} />
              {digits.length < 10 ? (
                <View style={{ flexDirection: "row", gap: 7, marginBottom: 17, marginLeft: digits ? 0 : 2 }}>
                  {Array.from({ length: 10 - digits.length }, (_, i) => (
                    <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: glass.veil(0.55), marginLeft: digits.length + i === 5 && i > 0 ? 10 : 0 }} />
                  ))}
                </View>
              ) : null}
            </View>
            {digits.length === 10 ? (
              <GT size={15} c={glass.warn} accessibilityLiveRegion="polite">
                That isn't a valid Indian mobile number. Tap Clear and type it again.
              </GT>
            ) : (
              <Keypad onDigit={(d) => setDigits((x) => (x.length < 10 ? x + d : x))} onBack={() => setDigits((x) => x.slice(0, -1))} />
            )}
          </>
        )}
      </ScrollView>
    </Backdrop>
  );
}

function safeLookup(data: ReturnType<typeof useData>, digits: string) {
  try {
    return E.findByPhone(data, digits);
  } catch {
    return null;
  }
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

/** Big, instant keypad: no motion beyond the press tint. */
function Keypad({ onDigit, onBack }: { onDigit: (d: string) => void; onBack: () => void }) {
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const h = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) onDigit(e.key);
      else if (e.key === "Backspace") onBack();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onDigit, onBack]);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 6, marginHorizontal: -4 }}>
      {KEYS.map((k, i) => (
        <View key={i} style={{ width: "33.333%", padding: 4 }}>
          {k === "" ? (
            <View style={{ height: 66 }} />
          ) : (
            <Pressable
              onPress={() => (k === "del" ? onBack() : onDigit(k))}
              accessibilityRole="button"
              accessibilityLabel={k === "del" ? "Delete digit" : k}
              style={({ pressed }) => ({ height: 66, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? glass.veil(0.3) : k === "del" ? "transparent" : glass.card, borderWidth: k === "del" ? 0 : 1, borderColor: glass.veil(0.14) })}
            >
              {k === "del" ? (
                <Icon name="backspace" color={glass.cream} size={26} />
              ) : (
                <GT size={29}>
                  {k}
                </GT>
              )}
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}

// ── New customer ─────────────────────────────────────────────────────────────

function NewCustomer({ phone }: { phone: string }) {
  const toast = useToast();
  const nav = useNav();
  const session = useSession();
  const [name, setName] = useState("");
  const [referredBy, setReferredBy] = useState("");
  // DPDP: nothing is pre-ticked; the record consent is required, messages are optional.
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [minor, setMinor] = useState(false);
  const [guardian, setGuardian] = useState(false);
  const [refOk, setRefOk] = useState(false);
  const data = useData();
  // Verify the friend's code or number as it's typed, so staff can check the name with the customer.
  const ref = referredBy.trim();
  const halfNumber = /^[\d +]+$/.test(ref) && ref.replace(/\D/g, "").length < 10;
  const referrer = ref.length >= 4 && !halfNumber ? E.findReferrer(data, ref) : null;
  const refState = !ref ? "none" : referrer ? (referrer.phone === phone ? "self" : "ok") : ref.length >= 4 && !halfNumber ? "unknown" : "typing";
  const add = () => {
    try {
      commit((d) =>
        E.createCustomer(d, { phone, name, consent, marketing, minor, guardianConsent: guardian, referredBy: referredBy || undefined, referralVerified: refOk, takenBy: session?.role === "staff" ? session.staffId : "owner" }),
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      toast(`${name.trim().split(" ")[0]} added`);
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't add the customer. Try again.", "error");
    }
  };
  return (
    <GlassCard style={{ padding: 16, gap: 12 }}>
      <Field label="Name" value={name} onChangeText={setName} autoFocus autoCapitalize="words" placeholder="Full name" />
      <Field label="Sent by a friend? Their code or mobile" value={referredBy} onChangeText={(t) => setReferredBy(/[a-z]/i.test(t) ? t.toUpperCase() : t)} autoCapitalize="characters" placeholder="e.g. PRI2337 or 98xxx xxxxx" />
      {refState === "ok" || refState === "self" || refState === "unknown" ? (
        <View accessibilityLiveRegion="polite" style={{ marginTop: -4, padding: 10, borderRadius: 14, backgroundColor: refState === "ok" ? glass.tint(0.12) : glass.dangerWash, borderWidth: 1, borderColor: refState === "ok" ? glass.goldA(0.4) : glass.dotWarn }}>
          <GT size={14} w="bold" c={refState === "ok" ? glass.ok : glass.late}>
            {refState === "ok" ? `✓ ${maskName(referrer!.name)} · mobile ending ${referrer!.phone.slice(-3)}` : refState === "self" ? "That's this customer's own number" : "No customer with this code or number"}
          </GT>
          <GT size={13} c={glass.soft}>
            {refState === "ok" ? "Ask who sent them and check the name matches. Both get wallet credit after this first visit is paid." : refState === "self" ? "A customer can't refer themselves. Clear the box." : "Check it with the customer, or clear the box to add them without a referral."}
          </GT>
        </View>
      ) : null}
      {refState === "ok" ? <WhatsAppCode phone={phone} purpose="join with your friend's referral" verified={refOk} onVerified={setRefOk} /> : null}
      <GT size={13.5} c={glass.soft}>
        Read this to the customer: we keep your name, number, visits and wallet only to serve you here. You can ask us to stop messages or delete your data at any time.
      </GT>
      <Tick on={minor} onPress={() => (setMinor(!minor), minor ? setGuardian(false) : null)} label="Customer is under 18" hint="Use the parent's or guardian's mobile number" />
      {minor ? <Tick on={guardian} onPress={() => setGuardian(!guardian)} label="Parent or guardian agrees" hint="They are here and the number is theirs" /> : null}
      <Tick on={consent} onPress={() => setConsent(!consent)} label="Agrees we keep their details for visits and wallet" hint="Needed to save the customer" />
      <Tick on={marketing} onPress={() => setMarketing(!marketing)} label="Wants WhatsApp reminders and offers" hint="Optional. They can reply STOP any time" />
      <Pressable onPress={() => nav.push({ name: "legal" })} accessibilityRole="link" hitSlop={6}>
        <GT size={14} c={glass.gold2} style={{ textDecorationLine: "underline" }}>
          Full privacy notice
        </GT>
      </Pressable>
      <GoldButton label="Add customer" onPress={add} disabled={!name.trim() || !consent || (minor && !guardian) || (ref !== "" && (refState !== "ok" || !refOk))} />
    </GlassCard>
  );
}

/** "Priya Patel" → "Priya P.": enough to confirm with the customer without reading out a full name. */
const maskName = (n: string) => {
  const [first, ...rest] = n.split(" ");
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first;
};

export function Field({ label, ...rest }: React.ComponentProps<typeof TextInput> & { label: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 5 }}>
      <GT size={13.5} w="semibold" c={glass.soft}>
        {label}
      </GT>
      <TextInput
        selectionColor={glass.gold}
        placeholderTextColor={glass.faint}
        accessibilityLabel={label}
        {...rest}
        onFocus={(e) => (setFocus(true), rest.onFocus?.(e))}
        onBlur={(e) => (setFocus(false), rest.onBlur?.(e))}
        style={[{ minHeight: 50, borderRadius: 14, paddingHorizontal: 14, fontFamily: type.semibold, fontSize: 16, color: glass.cream, backgroundColor: glass.shade(0.55), borderWidth: 1, borderColor: focus ? glass.gold : glass.line }, rest.style]}
      />
    </View>
  );
}

export function Tick({ on, onPress, label, hint }: { on: boolean; onPress: () => void; label: string; hint?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${label}${hint ? `. ${hint}` : ""}`} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
      <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: on ? glass.gold : glass.soft, backgroundColor: on ? glass.gold : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
        {on ? (
          <GT size={14} w="heavy" c={glass.ink}>
            ✓
          </GT>
        ) : null}
      </View>
      <View style={{ flex: 1 }}>
        <GT size={14} w="bold">
          {label}
        </GT>
        {hint ? (
          <GT size={13} c={glass.soft}>
            {hint}
          </GT>
        ) : null}
      </View>
    </Pressable>
  );
}

// ── Returning customer: start the visit ──────────────────────────────────────

type Pick = { serviceIds: string[]; addOnIds: string[]; staffId: string | null };
const inPick = (s: Suggestion, p: Pick) => !!s.add && ((!!s.add.serviceId && p.serviceIds.includes(s.add.serviceId)) || (!!s.add.addOnId && p.addOnIds.includes(s.add.addOnId)));

/** Two ideas at most. One that was tapped stays in its place, marked added, so nothing jumps under the finger. */
function useIdeas(customerId: string, pick: Pick) {
  const data = useData();
  const shown = useRef<Suggestion[]>([]);
  const fresh = useMemo(() => suggestToday(data, customerId, pick), [data, customerId, pick]);
  const kept = shown.current.map((s) => (inPick(s, pick) ? s : null));
  const rest = fresh.filter((f) => !kept.some((k) => k?.title === f.title));
  const next = [0, 1].map((i) => kept[i] ?? rest.shift() ?? null).filter((s): s is Suggestion => !!s);
  shown.current = next;
  return next;
}

function StartVisit({ customerId, bar, onTopUp }: { customerId: string; bar: React.ReactNode; onTopUp: () => void }) {
  const data = useData();
  const nav = useNav();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const me = useCurrentStaff();
  const found = E.findByPhone(data, data.customers.find((c) => c.id === customerId)!.phone).customer!;
  const past = useMemo(() => customerHistory(data, customerId), [data, customerId]);
  const same = useMemo(() => sameAsLast(data, customerId), [data, customerId]);
  const [pick, setPick] = useState<Pick>({ serviceIds: [], addOnIds: [], staffId: me?.id ?? null });
  const ideas = useIdeas(customerId, pick);
  const total = pick.serviceIds.length ? priceItems(pick.serviceIds, pick.addOnIds).total : 0;
  const first = found.name.split(" ")[0];
  const start = (p: Pick) => {
    try {
      commit((d) => E.startVisit(d, { customerId, serviceIds: p.serviceIds, addOnIds: p.addOnIds, staffId: p.staffId! }));
      toast(`${first} is in the chair`);
      nav.pop();
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't start the visit. Try again.", "error");
    }
  };
  const again = () => {
    if (!same) return;
    const p = { serviceIds: same.serviceIds, addOnIds: same.addOnIds, staffId: pick.staffId };
    // Something from last time has gone, or no stylist is chosen yet: fill it in and let staff check.
    if (same.gone || !p.staffId) {
      setPick(p);
      toast(same.gone ? "Part of the last visit isn't offered any more. Check the services, then start." : "Filled in. Pick the stylist, then start.");
    } else start(p);
  };
  const add = (s: Suggestion) => {
    const { serviceId, addOnId } = s.add!;
    const flip = (xs: string[], id?: string) => (!id ? xs : xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]);
    setPick((p) => ({ ...p, serviceIds: flip(p.serviceIds, serviceId), addOnIds: flip(p.addOnIds, addOnId) }));
  };
  const since = past.firstAt ? new Date(past.firstAt) : null;
  const open = found.openVisit;
  return (
    <>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: GUTTER, paddingBottom: open ? insets.bottom + 30 : 20, gap: 14 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {bar}
        <Title
          sub={found.visitCount ? `${found.visitCount} visit${found.visitCount === 1 ? "" : "s"} since ${since ? `${C.MONTHS[since.getMonth()].slice(0, 3)} ${since.getFullYear()}` : ""} · wallet ${inr(found.walletBalance)}` : `First visit · wallet ${inr(found.walletBalance)}`}
          right={<Round icon="person" label={`Open ${first}'s profile`} onPress={() => nav.push({ name: "profile", id: customerId })} />}
        >
          {found.name}
        </Title>

        <CardRail>
          {open ? <BigCard tone="hot" icon="counter" label="Already in the chair" note={`Since ${istTime(open.createdAt)}. Open the visit to add services or take payment.`} amount={E.visitTotal(open.serviceIds, open.addOnIds, open.extras ?? []).total} button="Open visit" onButton={() => nav.replace({ name: "visit", id: open.id })} /> : null}
          {past.last ? <LastVisitCard last={past.last} tone={open ? "third" : "hot"} button={!open && same ? "Same as last time" : undefined} onButton={again} /> : null}
          {past.last || found.walletBalance > 0 || !me ? (
            <BigCard tone="money" icon="wallet" label="Wallet" note={found.walletBalance > 0 ? "Can pay for today" : "Nothing in it yet"} amount={found.walletBalance} button={me ? undefined : "Top up"} onButton={onTopUp} />
          ) : null}
        </CardRail>
        <Usual usual={past.usual} />

        {open ? null : (
          <>
            {ideas.length ? (
              <View>
                <Head>Suggest today</Head>
                {ideas.map((s, i) => {
                  const on = inPick(s, pick);
                  return (
                    <View key={s.title} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
                      <View style={{ flex: 1 }}>
                        <GT size={16}>{s.title}</GT>
                        <GT size={14} c={glass.soft}>
                          {s.why}
                        </GT>
                      </View>
                      {s.add ? (
                        <Press onPress={() => add(s)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${s.title}, ${inr(s.price ?? 0)}. ${on ? "Added" : "Add to the visit"}`} hitSlop={5} style={{ height: 40, paddingHorizontal: 15, borderRadius: 20, flexDirection: "row", alignItems: "center", gap: 6, borderWidth: on ? 1.5 : 1, borderColor: on ? glass.chosenLine : glass.veil(0.45), backgroundColor: on ? glass.chosen : glass.card2 }}>
                          <Icon name={on ? "check" : "plus"} color={glass.cream} size={15} />
                          <GT size={14.5} style={{ fontVariant: ["tabular-nums"] }}>
                            {on ? "Added" : inr(s.price ?? 0)}
                          </GT>
                        </Press>
                      ) : (
                        <Tag>Tell them</Tag>
                      )}
                    </View>
                  );
                })}
              </View>
            ) : null}
            <Line />
            <ServicePicker {...pick} staff={data.staff} onChange={setPick} />
          </>
        )}
      </ScrollView>
      {open ? null : (
        <View style={{ paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: insets.bottom + 14, gap: 6, borderTopWidth: 1, borderColor: glass.hair }}>
          <GoldButton label={!pick.serviceIds.length ? "Pick a service" : !pick.staffId ? "Pick a stylist" : `Start visit · ${inr(total)}`} disabled={!pick.serviceIds.length || !pick.staffId} onPress={() => start(pick)} />
          <GT size={13} c={glass.soft} style={{ textAlign: "center" }}>
            Payment is taken after the service. You can add more then.
          </GT>
        </View>
      )}
    </>
  );
}
