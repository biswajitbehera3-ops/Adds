/** The chairs in words: the list on Earnings, and the sheets the wordless Live floor opens on a tap. */
import { Pressable, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { GlassSheet, GoldButton, GT } from "../../components/glass";
import { Money } from "../../components/parts";
import config from "../../config/salon";
import { shortDay } from "../../domain/calendar";
import type { Chair, liveFloor } from "../../domain/live";
import { inr } from "../../format";
import { useNav } from "../../nav/Navigator";
import { useOwnerTabs } from "../../nav/OwnerTabs";
import { glass } from "../../theme/tokens";

const first = (c: Chair) => c.staff.name.split(" ")[0];
export const minutesLeft = (c: Chair) => Math.max(0, Math.ceil(c.minutesTotal - c.minutesDone));

/** Who is in a chair, in two short lines. */
export function chairWords(c: Chair) {
  const title = c.state === "busy" ? c.customerName : c.state === "free" ? (c.next ? `Free · next ${c.next.name.split(" ")[0]} ${c.next.time}` : "Free") : c.state === "off" ? "Off today" : "Not in yet";
  const sub = c.state === "busy" ? `${c.services} · ${first(c)}` : c.state === "free" ? `${first(c)} · ready${c.late ? " · came in late" : ""}` : c.state === "off" ? `${first(c)} · ${c.offReason === "leave" ? "on leave" : "weekly off"}` : `${first(c)} · no check-in yet`;
  return { title, sub };
}

function Ring({ chair, n, size = 44 }: { chair: Chair; n: number; size?: number }) {
  const p = chair.state === "busy" ? Math.min(1, chair.minutesDone / (chair.minutesTotal || 1)) : 0;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} viewBox="0 0 44 44" style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={22} cy={22} r={19.5} fill="none" stroke={glass.veil(0.3)} strokeWidth={1.4} />
        {p ? <Circle cx={22} cy={22} r={19.5} fill="none" stroke={glass.gold} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={`${(p * 122.5).toFixed(1)} 122.5`} /> : null}
      </Svg>
      <GT size={15}>{n}</GT>
    </View>
  );
}

export function ChairLine({ chair, n, divide }: { chair: Chair; n: number; divide: boolean }) {
  const nav = useNav();
  const { title, sub } = chairWords(chair);
  const visit = chair.visit;
  return (
    <Pressable disabled={!visit} onPress={() => visit && nav.push({ name: "profile", id: visit.customerId })} accessibilityRole={visit ? "button" : "text"} accessibilityLabel={`Chair ${n}: ${title}. ${sub}`} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderTopWidth: divide ? 1 : 0, borderColor: glass.hair }}>
      <Ring chair={chair} n={n} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <GT size={16} numberOfLines={1}>
          {title}
        </GT>
        <GT size={14} c={glass.soft} numberOfLines={1}>
          {sub}
        </GT>
      </View>
      {chair.state === "busy" ? (
        <View style={{ alignItems: "flex-end" }}>
          <GT size={16} style={{ fontVariant: ["tabular-nums"] }}>
            {inr(chair.amount)}
          </GT>
          <GT size={14} c={glass.soft} style={{ fontVariant: ["tabular-nums"] }}>
            {minutesLeft(chair)} min left
          </GT>
        </View>
      ) : null}
    </Pressable>
  );
}

/** What a tap on a chair says: the only words on the Live tab. */
export function ChairSheet({ chair, n, onClose }: { chair: Chair | null; n: number; onClose: () => void }) {
  const nav = useNav();
  const visit = chair?.visit ?? null;
  const words = chair ? chairWords(chair) : null;
  return (
    <GlassSheet open={!!chair} onClose={onClose} label={`Chair ${n}`}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 20, gap: 14 }}>
        {chair && words ? (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <Ring chair={chair} n={n} size={52} />
              <View style={{ flex: 1 }}>
                <GT size={24} accessibilityRole="header">
                  {words.title}
                </GT>
                <GT size={14.5} c={glass.soft}>
                  {words.sub}
                </GT>
              </View>
            </View>
            {chair.state === "busy" ? (
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
                <Money value={chair.amount} />
                <GT size={15} c={glass.soft} style={{ marginBottom: 8 }}>
                  {minutesLeft(chair)} min left
                </GT>
              </View>
            ) : null}
            {visit ? <GoldButton label="Open customer" onPress={() => (onClose(), nav.push({ name: "profile", id: visit.customerId }))} /> : null}
          </>
        ) : null}
      </View>
    </GlassSheet>
  );
}

/** Why the floor is dark, in words, when the owner taps it. */
export function FloorSheet({ open, floor, onClose }: { open: boolean; floor: ReturnType<typeof liveFloor>; onClose: () => void }) {
  const tabs = useOwnerTabs();
  const none = floor.chairs.length === 0;
  return (
    <GlassSheet open={open} onClose={onClose} label="Salon floor">
      <View style={{ paddingHorizontal: 20, paddingBottom: 20, gap: 10 }}>
        <GT size={24} accessibilityRole="header">
          {none ? "No stylists yet" : floor.closed ? "Closed today" : "No one in yet"}
        </GT>
        <GT size={15} c={glass.soft}>
          {none ? "Add your stylists in the Staff tab; each one appears at a chair once they check in." : floor.closed ? `The salon is closed on ${shortDay(floor.today).split(" ")[0]}s.` : `Shift starts ${config.shift.start}. Each stylist appears at their chair once they check in.`}
        </GT>
        <GoldButton label="Open Staff" onPress={() => (onClose(), tabs?.go("staff"))} style={{ marginTop: 6 }} />
      </View>
    </GlassSheet>
  );
}
