/**
 * Owner Customers tab extras (BUILD-SPEC 6.7): the ⭐ Top spenders ranking, and a single bill
 * with the owner's Cancel bill (6.6 moved here). Staff can open a bill but only read it; their
 * own 2-minute undo stays on the receipt.
 */
import { useEffect, useMemo, useState } from "react";
import { TextInput, View } from "react-native";
import Animated, { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { easeOut, GlassCard, GlassScreen, GlassSheet, GlassSwitch, GoldButton, GT, SectionLabel } from "../../components/glass";
import { BillLines } from "../../components/History";
import { BigCard, Chip, ChipRow, Initials, Line } from "../../components/parts";
import { Press } from "../../components/Press";
import { useToast } from "../../components/Toast";
import * as C from "../../domain/calendar";
import { billOf, topSpenders, type SpendPeriod } from "../../domain/customers";
import * as E from "../../domain/engine";
import { UserError } from "../../domain/errors";
import { istDate } from "../../domain/rules";
import { commit, useData, useSession } from "../../domain/store";
import { inr } from "../../format";
import { useNav } from "../../nav/Navigator";
import { glass, type } from "../../theme/tokens";
import { istTime } from "../Attendance";

const PERIODS: { key: SpendPeriod; label: string }[] = [
  { key: "all", label: "All time" },
  { key: "year", label: "This year" },
  { key: "3m", label: "Last 3 months" },
];

export function TopSpenders() {
  const nav = useNav();
  const data = useData();
  const reduced = useReducedMotion();
  const [take, setTake] = useState<"20" | "30">("20");
  const [period, setPeriod] = useState<SpendPeriod>("all");
  const t = useMemo(() => topSpenders(data, { take: Number(take), period }), [data, take, period]);
  const max = t.rows[0]?.spent ?? 1;

  return (
    <GlassScreen title="Top spenders" back="Customers" onBack={nav.pop}>
      <GlassSwitch
        options={[
          { key: "20", label: "Top 20" },
          { key: "30", label: "Top 30" },
        ]}
        value={take}
        onChange={setTake}
      />
      <ChipRow>
        {PERIODS.map((p) => (
          <Chip key={p.key} label={p.label} on={p.key === period} onPress={() => setPeriod(p.key)} />
        ))}
      </ChipRow>
      <BigCard tone="hot" icon="rupee" label={`Top ${take} customers spent`} note={`${Math.round(t.share * 100)}% of all earnings, ${PERIODS.find((p) => p.key === period)!.label.toLowerCase()}`} amount={t.total}>
        <View style={{ marginTop: 10 }}>
          <Bar value={t.share} height={7} track={glass.veil(0.2)} />
        </View>
      </BigCard>
      {t.rows.length ? (
        <GlassCard style={{ overflow: "hidden" }}>
          {t.rows.map((r, i) => (
            <Animated.View key={`${period}-${take}-${r.id}`} entering={reduced ? undefined : FadeInDown.duration(320).delay(Math.min(i, 12) * 35).easing(easeOut)}>
              <Press
                onPress={() => nav.push({ name: "profile", id: r.id })}
                accessibilityLabel={`Number ${i + 1}, ${r.name}, spent ${inr(r.spent)}, ${r.visits} visits. Open profile`}
                scaleTo={0.985}
                style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 11, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}
              >
                <GT size={15} c={i < 3 ? glass.cream : glass.soft} style={{ width: 24, textAlign: "center", fontVariant: ["tabular-nums"] }}>
                  {i + 1}
                </GT>
                <Initials name={r.name} size={38} />
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <GT size={15.5} numberOfLines={1}>
                    {r.name}
                  </GT>
                  <GT size={13.5} c={glass.soft} numberOfLines={1}>
                    {r.visits} visit{r.visits === 1 ? "" : "s"}
                    {r.mainStylist ? ` · mostly ${r.mainStylist.split(" ")[0]}` : ""}
                  </GT>
                  <Bar value={r.spent / max} height={4} track={glass.veil(0.16)} delay={Math.min(i, 12) * 35} />
                </View>
                <GT size={15.5} style={{ fontVariant: ["tabular-nums"] }}>
                  {inr(r.spent)}
                </GT>
              </Press>
            </Animated.View>
          ))}
        </GlassCard>
      ) : (
        <GT size={14} c={glass.soft}>
          No paid visits in this period yet.
        </GT>
      )}
    </GlassScreen>
  );
}

/** A thin bar that grows to its value. */
function Bar({ value, height, track, delay = 0 }: { value: number; height: number; track: string; delay?: number }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(reduced ? value : 0);
  useEffect(() => {
    p.value = reduced ? value : withDelay(120 + delay, withTiming(value, { duration: 600, easing: easeOut }));
  }, [value, reduced, delay, p]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, p.value)) * 100}%` }));
  return (
    <View style={{ height, borderRadius: 999, backgroundColor: track, overflow: "hidden", marginTop: 3 }}>
      <Animated.View style={[{ height: "100%", borderRadius: 999, backgroundColor: glass.gold }, fill]} />
    </View>
  );
}

// ── A bill ───────────────────────────────────────────────────────────────────

const METHOD: Record<string, string> = { CASH: "cash", UPI: "UPI", CARD: "card" };
const REASONS = ["Wrong customer", "Wrong service", "Entered twice", "Customer didn't pay", "Other"];

export function Bill({ visitId }: { visitId: string }) {
  const nav = useNav();
  const data = useData();
  const session = useSession();
  const reduced = useReducedMotion();
  const [asking, setAsking] = useState(false);
  const b = useMemo(() => billOf(data, visitId), [data, visitId]);
  const owner = session?.role === "owner";
  if (!b) {
    return (
      <GlassScreen title="Bill" back="Back" onBack={nav.pop}>
        <GT size={14} c={glass.soft}>
          This bill isn't on this phone any more.
        </GT>
      </GlassScreen>
    );
  }
  const v = b.visit;
  const voided = v.status === "VOID";
  const open = v.status === "OPEN";
  const when = v.paidAt ?? v.createdAt;
  const payLine = open
    ? `In the chair since ${istTime(v.createdAt)} · not paid yet`
    : [v.walletPaid ? `${inr(v.walletPaid)} from wallet` : null, v.directPaid ? `${inr(v.directPaid)} ${METHOD[v.paymentMethod ?? "CASH"]}` : null].filter(Boolean).join(" + ") || "Paid";

  return (
    <GlassScreen
      title={`Bill #${b.number}`}
      sub={`${C.shortDay(istDate(when))}, ${istTime(when)}${b.stylist ? ` · ${b.stylist.name.split(" ")[0]}` : ""}`}
      back={b.customer?.name ?? "Back"}
      onBack={nav.pop}
      after={owner && v.status === "PAID" ? <CancelSheet open={asking} onClose={() => setAsking(false)} visitId={v.id} total={v.total} stylist={b.stylist?.name.split(" ")[0] ?? "the stylist"} /> : null}
    >
      <Animated.View entering={reduced ? undefined : FadeInDown.duration(380).easing(easeOut)} style={{ gap: 14 }}>
        <View>
          <BigCard tone={voided ? "third" : "hot"} icon="rupee" height={186} label={b.customer?.name ?? "Customer deleted"} note={`${payLine}${!open && b.stylist ? ` · entered by ${b.stylist.name.split(" ")[0]} at ${istTime(when)}` : ""}`} amount={v.total} />
          {voided ? (
            <View style={{ position: "absolute", right: 16, bottom: 24, borderWidth: 2, borderColor: glass.cream, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3, transform: [{ rotate: "-6deg" }] }}>
              <GT size={15} w="bold" style={{ letterSpacing: 1.5 }}>
                CANCELLED
              </GT>
            </View>
          ) : null}
        </View>
        <GlassCard style={{ padding: 16, gap: 9 }}>
          <BillLines lines={E.billLines(v)} size={15.5} struck={voided} />
          <Line style={{ marginVertical: 2 }} />
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <GT size={15.5}>Total</GT>
            <GT size={15.5} style={[{ fontVariant: ["tabular-nums"] }, voided ? { textDecorationLine: "line-through" } : null]}>
              {inr(v.total)}
            </GT>
          </View>
          {!b.exact ? (
            <GT size={13.5} c={glass.soft}>
              This bill is from before the app kept each price: the line prices are today's, the total is what was paid.
            </GT>
          ) : null}
          {b.reward ? (
            <GT size={14} c={glass.soft}>
              Referral reward {inr(b.reward)} paid to {b.rewardTo ?? "the referrer"}
              {voided ? " (taken back)" : ""}
            </GT>
          ) : null}
        </GlassCard>
      </Animated.View>

      {voided ? (
        <GlassCard style={{ padding: 16, gap: 4 }}>
          <GT size={17}>
            Cancelled{v.voidedAt ? ` · ${C.shortDay(istDate(v.voidedAt))}, ${istTime(v.voidedAt)}` : ""}
          </GT>
          <GT size={15}>{v.voidReason ?? ""}</GT>
          {v.voidedBy ? (
            <GT size={13.5} c={glass.soft}>
              {v.voidedBy === "owner" ? "Cancelled by the owner" : `Undone by ${data.staff.find((x) => x.id === v.voidedBy)?.name ?? "staff"}`}
            </GT>
          ) : null}
          <GT size={13.5} c={glass.soft}>
            Not counted in earnings. Any wallet money used went back to the wallet.
          </GT>
        </GlassCard>
      ) : null}

      {v.status === "PAID" ? (
        owner ? (
          <Press onPress={() => setAsking(true)} accessibilityLabel="Cancel this bill" scaleTo={0.98} style={{ height: 50, borderRadius: 999, alignItems: "center", justifyContent: "center", borderWidth: 1.3, borderColor: glass.dotWarn, backgroundColor: glass.dangerWash }}>
            <GT size={16} c={glass.warn}>
              Cancel bill
            </GT>
          </Press>
        ) : (
          <GT size={13.5} c={glass.soft}>
            Wrong bill? Ask the owner: only the owner can cancel a bill after the 2-minute undo.
          </GT>
        )
      ) : null}
    </GlassScreen>
  );
}

function CancelSheet({ open, onClose, visitId, total, stylist }: { open: boolean; onClose: () => void; visitId: string; total: number; stylist: string }) {
  const toast = useToast();
  const [reason, setReason] = useState(REASONS[0]);
  const [other, setOther] = useState("");
  const text = reason === "Other" ? other.trim() : reason;
  const cancel = () => {
    try {
      commit((d) => E.voidVisit(d, { visitId, by: "owner", reason: text }));
      toast("Bill cancelled");
      onClose();
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't cancel the bill.", "error");
    }
  };
  const effects = [
    `${inr(total)} is taken out of today's earnings and ${stylist}'s earnings`,
    "Any wallet money used on this bill goes back to the wallet",
    "A referral reward from this visit is taken back",
    "The bill stays in the history, marked cancelled with the reason",
  ];
  return (
    <GlassSheet open={open} onClose={onClose} label="Cancel this bill">
      <View style={{ paddingHorizontal: 20, paddingBottom: 20, gap: 12 }}>
        <GT size={22} w="heavy">
          Cancel this bill?
        </GT>
        <SectionLabel>Reason</SectionLabel>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {REASONS.map((r) => (
            <Chip key={r} label={r} on={r === reason} onPress={() => setReason(r)} />
          ))}
        </View>
        {reason === "Other" ? (
          <TextInput
            value={other}
            onChangeText={setOther}
            placeholder="What went wrong?"
            placeholderTextColor={glass.faint}
            accessibilityLabel="Reason"
            selectionColor={glass.gold}
            style={{ minHeight: 46, paddingHorizontal: 14, borderRadius: 14, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine, fontFamily: type.medium, fontSize: 15, color: glass.cream }}
          />
        ) : null}
        <SectionLabel>What happens</SectionLabel>
        <View style={{ gap: 6 }}>
          {effects.map((e) => (
            <View key={e} style={{ flexDirection: "row", gap: 8 }}>
              <GT size={13} c={glass.gold2}>
                ●
              </GT>
              <GT size={14} c={glass.soft} style={{ flex: 1 }}>
                {e}
              </GT>
            </View>
          ))}
        </View>
        <GoldButton label="Cancel bill" danger disabled={!text} onPress={cancel} style={{ marginTop: 6 }} />
      </View>
    </GlassSheet>
  );
}
