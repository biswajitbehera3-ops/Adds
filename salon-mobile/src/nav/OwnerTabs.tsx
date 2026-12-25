/**
 * The owner's bottom bar (BUILD-SPEC 6.1): Live · Earnings · Staff · Customers.
 * Same mechanics as the staff bar: tabs stay mounted once opened, switches are instant,
 * and each tab screen draws the dock itself so its sheets cover it.
 */
import { createContext, useContext, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GT } from "../components/glass";
import { Icon, type IconName } from "../components/Icon";
import { Press } from "../components/Press";
import * as K from "../domain/checks";
import * as E from "../domain/engine";
import { useData } from "../domain/store";
import { Customers } from "../screens/Customers";
import { Earnings } from "../screens/owner/Earnings";
import { Live } from "../screens/owner/Live";
import { StaffTab } from "../screens/owner/Staff";
import { glass } from "../theme/tokens";

export type OwnerTab = "live" | "earnings" | "staff" | "customers";
type Tabs = { tab: OwnerTab; go: (t: OwnerTab) => void };
const Ctx = createContext<Tabs | null>(null);

/** The owner's tab bar, when the screen is one of the owner tabs; null otherwise. */
export const useOwnerTabs = () => useContext(Ctx);

export function OwnerTabs() {
  const [tab, setTab] = useState<OwnerTab>("live");
  const [seen, setSeen] = useState<Set<OwnerTab>>(() => new Set(["live"]));
  const value = useMemo(
    () => ({
      tab,
      go: (t: OwnerTab) => {
        setSeen((s) => (s.has(t) ? s : new Set(s).add(t)));
        setTab(t);
      },
    }),
    [tab],
  );
  const screens: Record<OwnerTab, React.ReactNode> = { live: <Live />, earnings: <Earnings />, staff: <StaffTab />, customers: <Customers /> };
  return (
    <Ctx.Provider value={value}>
      {(Object.keys(screens) as OwnerTab[]).map((k) =>
        seen.has(k) ? (
          <View key={k} style={[StyleSheet.absoluteFill, { display: k === tab ? "flex" : "none" }]} accessibilityElementsHidden={k !== tab} importantForAccessibility={k === tab ? "auto" : "no-hide-descendants"}>
            {screens[k]}
          </View>
        ) : null,
      )}
    </Ctx.Provider>
  );
}

/** The owner's dock. Rendered by each owner tab screen; draws nothing outside the owner tabs. */
export function OwnerDock() {
  const tabs = useOwnerTabs();
  const data = useData();
  const insets = useSafeAreaInsets();
  const waiting = E.leaveRequestsWaiting(data).length;
  const toCheck = useMemo(() => K.ownerChecks(data, new Date()).items.length > 0, [data]);
  if (!tabs) return null;
  const item = (k: OwnerTab, icon: IconName, label: string, badge?: number, dot?: boolean) => {
    const on = tabs.tab === k;
    return (
      <Press
        key={k}
        onPress={() => tabs.go(k)}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${label}${badge ? `, ${badge} waiting` : dot ? ", something to check" : ""}`}
        scaleTo={0.94}
        style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 1 }}
      >
        <View style={{ width: 50, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: on ? glass.dockOn : "transparent" }}>
          <Icon name={icon} color={glass.cream} size={21} strokeWidth={1.45} />
          {badge ? (
            <View style={{ position: "absolute", top: -3, right: 2, minWidth: 17, height: 17, paddingHorizontal: 4, borderRadius: 9, backgroundColor: glass.badge, alignItems: "center", justifyContent: "center" }}>
              <GT size={10.5} w="bold" c={glass.badgeInk}>
                {badge > 99 ? "99+" : badge}
              </GT>
            </View>
          ) : dot ? (
            <View style={{ position: "absolute", top: 0, right: 8, width: 9, height: 9, borderRadius: 5, backgroundColor: glass.badge }} />
          ) : null}
        </View>
        <GT size={11.5} w={on ? "bold" : "medium"} c={on ? glass.cream : glass.soft} numberOfLines={1}>
          {label}
        </GT>
      </Press>
    );
  };
  return (
    <View
      accessibilityRole="tablist"
      style={{ position: "absolute", left: 11, right: 11, bottom: Math.max(insets.bottom, 12), height: 62, flexDirection: "row", alignItems: "stretch", paddingHorizontal: 6, borderRadius: 31, backgroundColor: glass.dock, shadowColor: "#000", shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 10 }}
    >
      {item("live", "live", "Live")}
      {item("earnings", "rupee", "Earnings", undefined, toCheck)}
      {item("staff", "customers", "Staff", waiting)}
      {item("customers", "person", "Customers")}
    </View>
  );
}
