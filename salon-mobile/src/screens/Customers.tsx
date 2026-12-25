import { useMemo, useRef, useState } from "react";
import { FlatList, TextInput, View } from "react-native";
import Animated, { FadeInDown, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Backdrop, GT } from "../components/glass";
import { Icon } from "../components/Icon";
import { Press } from "../components/Press";
import { Chip, ChipRow, Initials, Round, Strip, Title, TopBar } from "../components/parts";
import * as C from "../domain/calendar";
import * as E from "../domain/engine";
import { istDate } from "../domain/rules";
import { useData } from "../domain/store";
import { inr, shortDate } from "../format";
import { useNav } from "../nav/Navigator";
import { glass, GUTTER, type } from "../theme/tokens";
import { OwnerDock, useOwnerTabs } from "../nav/OwnerTabs";
import { DOCK_SPACE, StaffDock, useStaffTabs } from "../nav/StaffTabs";
import { useCurrentStaff } from "./Attendance";

type Row = ReturnType<typeof E.customerDirectory>["rows"][number];
const SORTS: { key: E.CustomerSort; label: string }[] = [
  { key: "spend", label: "Highest spending" },
  { key: "recent", label: "Recent visit" },
  { key: "name", label: "Name A–Z" },
];

/**
 * Customers tab (BUILD-SPEC 4.17): every customer of the salon with their
 * spending, for staff and owner alike. Reminders to do sit on top; "My customers" narrows
 * it to the ones this stylist has served.
 */
export function Customers() {
  const data = useData();
  const me = useCurrentStaff();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<E.CustomerFilter>("all");
  const [sort, setSort] = useState<E.CustomerSort>("spend");
  const { rows, counts } = useMemo(() => E.customerDirectory(data, { q, filter, sort, staffId: me?.id ?? null }), [data, q, filter, sort, me]);
  const toRemind = useMemo(() => E.overdueReminders(data).filter((r) => E.reminderIsMine(r, me?.id ?? null)).length, [data, me]);
  const today = new Date();
  const staffTabs = useStaffTabs();
  const ownerTabs = useOwnerTabs();
  const tabs = staffTabs ?? ownerTabs;
  const filters: { key: E.CustomerFilter; label: string }[] = [
    { key: "all", label: "All" },
    ...(me ? [{ key: "mine" as const, label: `My customers · ${counts.mine}` }] : []),
    { key: "top", label: "Top spenders" },
    { key: "regular", label: "Regulars" },
    { key: "lapsed", label: "Not seen 30+" },
    { key: "wallet", label: "Wallet balance" },
    { key: "new", label: "New" },
  ];

  const header = (
    <View style={{ gap: 13, paddingBottom: 12 }}>
      <TopBar {...(tabs ? { role: me ? me.chair : "Owner" } : { back: "Back", onBack: nav.pop })} right={<Round icon="plus" label="Customer walked in: enter their mobile number" onPress={() => nav.push({ name: "counter" })} />} />
      <Title sub={`${counts.all} customers · ${counts.newThisMonth} new this month · ${counts.lapsed} not seen 30+ days`}>Customers</Title>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 17, borderRadius: 999, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine }}>
        <Icon name="search" color={glass.cream} size={19} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search name or mobile"
          placeholderTextColor={glass.faint}
          accessibilityLabel="Search customers"
          autoCorrect={false}
          selectionColor={glass.gold}
          style={{ flex: 1, minHeight: 50, fontFamily: type.regular, fontSize: 16, color: glass.cream }}
        />
      </View>
      {toRemind ? (
        <Press onPress={() => nav.push({ name: "reminders" })} accessibilityLabel={`${toRemind} reminders to do. Open`} scaleTo={0.985}>
          <Strip tone="hot">
            <View style={{ flex: 1 }}>
              <GT size={17}>
                {toRemind} customer{toRemind === 1 ? "" : "s"} to remind
              </GT>
              <GT size={14} c={glass.soft}>
                They're due back. Send the next message.
              </GT>
            </View>
            <Round icon="go" kind="next" label="" />
          </Strip>
        </Press>
      ) : null}
      <ChipRow>
        {filters.map((f) => (
          <Chip key={f.key} label={f.label} on={f.key === filter} onPress={() => (f.key === "top" && !me ? nav.push({ name: "topSpenders" }) : setFilter(f.key))} />
        ))}
      </ChipRow>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 34 }}>
        <GT size={14} c={glass.soft}>
          {q || filter !== "all" ? `${rows.length} of ${counts.all}` : "Everyone"}
        </GT>
        {filter !== "top" ? (
          <Press onPress={() => setSort((s) => SORTS[(SORTS.findIndex((x) => x.key === s) + 1) % SORTS.length].key)} accessibilityLabel={`Sort: ${SORTS.find((x) => x.key === sort)!.label}. Change`} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <GT size={14}>{SORTS.find((x) => x.key === sort)!.label}</GT>
            <GT size={11}>▼</GT>
          </Press>
        ) : (
          <GT size={14} c={glass.soft}>
            By spending
          </GT>
        )}
      </View>
    </View>
  );

  return (
    <Backdrop>
      <FlatList
        data={rows}
        keyExtractor={(r) => r.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 40 + (tabs ? DOCK_SPACE : 0) }}
        renderItem={({ item, index }) => (
          <Animated.View entering={reduced || q || index > 8 ? undefined : FadeInDown.duration(300).delay(index * 30)}>
            <GlassCustomerRow r={item} first={index === 0} last={index === rows.length - 1} rank={filter === "top" ? index + 1 : undefined} />
          </Animated.View>
        )}
        ListEmptyComponent={
          <View style={{ paddingVertical: 32, gap: 6 }}>
            <GT size={18} w="heavy">
              {q ? `No one matches “${q}”` : "No customers here yet"}
            </GT>
            <GT size={14} c={glass.soft}>
              {q ? "Check the spelling, or add them at the counter when they visit." : "Try another filter."}
            </GT>
          </View>
        }
      />
      <StaffDock />
      <OwnerDock />
    </Backdrop>
  );
}

function lastSeen(r: Row): string {
  if (!r.lastVisitAt) return "No visits yet";
  const d = r.daysSinceLast ?? 0;
  return d <= 0 ? "Today" : d === 1 ? "Yesterday" : shortDate(r.lastVisitAt);
}

function GlassCustomerRow({ r, first, last, rank }: { r: Row; first: boolean; last: boolean; rank?: number }) {
  const nav = useNav();
  const ref = useRef<View>(null);
  const tag = r.tag === "regular" ? "Regular" : r.tag === "lapsed" ? `Not seen ${r.daysSinceLast} days` : r.tag === "new" ? "New" : null;
  return (
    <Press
      onPress={() => nav.push({ name: "profile", id: r.id }, { from: ref, fromColor: glass.dock, toColor: glass.deep })}
      accessibilityLabel={`${r.name}, spent ${inr(r.spent)}, ${r.visits} visits${r.walletBalance ? `, wallet ${inr(r.walletBalance)}` : ""}`}
      scaleTo={0.985}
    >
      <View
        ref={ref}
        collapsable={false}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
          backgroundColor: glass.card,
          borderColor: glass.veil(0.14),
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderTopWidth: first ? 1 : 0,
          borderBottomWidth: last ? 1 : 0,
          borderTopLeftRadius: first ? 24 : 0,
          borderTopRightRadius: first ? 24 : 0,
          borderBottomLeftRadius: last ? 24 : 0,
          borderBottomRightRadius: last ? 24 : 0,
        }}
      >
        {!first ? <View style={{ position: "absolute", top: 0, left: 14, right: 14, height: 1, backgroundColor: glass.hair }} /> : null}
        <Initials name={r.name} text={rank ? `${rank}` : undefined} />
        <View style={{ flex: 1, gap: 2 }}>
          <GT size={16} numberOfLines={1}>
            {r.name}
          </GT>
          <GT size={14} c={glass.soft} numberOfLines={1}>
            {[lastSeen(r), r.lastStylist?.split(" ")[0], `${r.visits} visit${r.visits === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}
          </GT>
          {tag ? <GT size={13.5}>{tag}</GT> : null}
        </View>
        <View style={{ alignItems: "flex-end", gap: 2 }}>
          <GT size={16} style={{ fontVariant: ["tabular-nums"] }}>
            {inr(r.spent)}
          </GT>
          {r.walletBalance ? (
            <GT size={13.5} c={glass.soft}>
              Wallet {inr(r.walletBalance)}
            </GT>
          ) : null}
        </View>
      </View>
    </Press>
  );
}

