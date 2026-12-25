/**
 * One stylist's month: the day grid with a dot under each day that needs one, and its key. Used by
 * the stylist's own Attendance and by the owner's. The colour is only in the small dots; every
 * day also says its state to a screen reader.
 */
import { Pressable, View } from "react-native";
import * as C from "../domain/calendar";
import type * as E from "../domain/engine";
import { glass } from "../theme/tokens";
import { GlassCard, GT } from "./glass";
import { Icon } from "./Icon";

type Cells = ReturnType<typeof E.myAttendance>["cells"];
const SAY: Record<string, string> = { off: "weekly off", future: "to come", before: "before joining" };
const DOT: Record<string, string> = { present: glass.dotOk, late: glass.dotLate, leave: glass.dotLeave, absent: glass.dotWarn };

function Step({ back, disabled, onPress }: { back?: boolean; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={back ? "Previous month" : "Next month"} accessibilityState={{ disabled }} hitSlop={6} style={{ width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: glass.round, borderWidth: 1, borderColor: glass.veil(0.22), opacity: disabled ? 0.35 : 1, transform: [{ rotate: back ? "180deg" : "0deg" }] }}>
      <Icon name="chevron" color={glass.cream} size={16} />
    </Pressable>
  );
}

export function AttendanceMonth({ cells, month, onMonth, first, today }: { cells: Cells; month: string; onMonth: (m: string) => void; first: string; today: string }) {
  const grid = C.monthGrid(month);
  return (
    <GlassCard style={{ padding: 12, gap: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Step back disabled={month <= first} onPress={() => onMonth(C.addMonths(month, -1))} />
        <GT size={16} w="bold">
          {C.monthName(month)}
        </GT>
        <Step disabled={month >= today.slice(0, 7)} onPress={() => onMonth(C.addMonths(month, 1))} />
      </View>
      <View style={{ flexDirection: "row" }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <GT key={i} size={12.5} c={glass.soft} style={{ flex: 1, textAlign: "center" }}>
            {d}
          </GT>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {Array.from({ length: grid.lead }, (_, i) => (
          <View key={`b${i}`} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />
        ))}
        {cells.map((c) => {
          const quiet = c.kind === "off" || c.kind === "before" || c.kind === "future";
          return (
            <View key={c.date} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 2 }} accessible accessibilityLabel={`${C.shortDay(c.date)}: ${SAY[c.kind] ?? c.kind}`}>
              <View style={{ flex: 1, borderRadius: 11, alignItems: "center", justifyContent: "center", gap: 3, backgroundColor: quiet ? "transparent" : glass.veil(0.1), borderWidth: c.date === today ? 1.5 : 0, borderColor: glass.chosenLine }}>
                <GT size={13.5} c={quiet ? glass.veil(0.7) : glass.cream}>
                  {C.dayNum(c.date)}
                </GT>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: DOT[c.kind] ?? "transparent" }} />
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 6, marginTop: 2 }}>
        {(["present", "late", "leave", "absent"] as const).map((k) => (
          <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: DOT[k] }} />
            <GT size={13} c={glass.soft}>
              {k[0].toUpperCase() + k.slice(1)}
            </GT>
          </View>
        ))}
        <GT size={13} c={glass.soft}>
          No dot: weekly off
        </GT>
      </View>
    </GlassCard>
  );
}
