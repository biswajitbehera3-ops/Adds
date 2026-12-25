/**
 * The stylist's bottom bar (BUILD-SPEC 4.9): Home · Customers · white + (customer walked in) ·
 * Calendar · Profile. Each tab stays mounted once opened, so switching back keeps its place.
 * Tab switches are instant on purpose: staff switch tabs all day (MOTION.md, frequency rule).
 * Each tab screen draws the dock itself, under its own sheets, so a sheet always covers it.
 */
import { createContext, useContext, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GT } from "../components/glass";
import { Icon, type IconName } from "../components/Icon";
import { Press } from "../components/Press";
import * as E from "../domain/engine";
import { useData } from "../domain/store";
import { Calendar } from "../screens/Calendar";
import { useCurrentStaff } from "../screens/Attendance";
import { Customers } from "../screens/Customers";
import { Home } from "../screens/Home";
import { MyProfile } from "../screens/Me";
import { glass } from "../theme/tokens";
import { useNav } from "./Navigator";

export type StaffTab = "home" | "customers" | "calendar" | "me";
type Tabs = { tab: StaffTab; go: (t: StaffTab) => void };
const Ctx = createContext<Tabs | null>(null);

/** The tab bar, when the screen is one of the staff tabs; null when it was pushed on its own. */
export const useStaffTabs = () => useContext(Ctx);

/** Height the dock covers at the bottom of a tab screen, for its scroll padding. */
export const DOCK_SPACE = 96;

export function StaffTabs() {
  const [tab, setTab] = useState<StaffTab>("home");
  const [seen, setSeen] = useState<Set<StaffTab>>(() => new Set(["home"]));
  const value = useMemo(
    () => ({
      tab,
      go: (t: StaffTab) => {
        setSeen((s) => (s.has(t) ? s : new Set(s).add(t)));
        setTab(t);
      },
    }),
    [tab],
  );
  const screens: Record<StaffTab, React.ReactNode> = { home: <Home />, customers: <Customers />, calendar: <Calendar />, me: <MyProfile /> };
  return (
    <Ctx.Provider value={value}>
      {(Object.keys(screens) as StaffTab[]).map((k) =>
        seen.has(k) ? (
          <View key={k} style={[StyleSheet.absoluteFill, { display: k === tab ? "flex" : "none" }]} accessibilityElementsHidden={k !== tab} importantForAccessibility={k === tab ? "auto" : "no-hide-descendants"}>
            {screens[k]}
          </View>
        ) : null,
      )}
    </Ctx.Provider>
  );
}

/** The dock. Rendered by each tab screen; draws nothing outside the tabs. */
export function StaffDock() {
  const tabs = useStaffTabs();
  const nav = useNav();
  const data = useData();
  const me = useCurrentStaff();
  const insets = useSafeAreaInsets();
  const toRemind = useMemo(() => E.overdueReminders(data).filter((r) => E.reminderIsMine(r, me?.id ?? null)).length, [data, me]);
  const updates = me ? E.leaveUpdates(data, me.id).length : 0;
  if (!tabs) return null;
  const item = (k: StaffTab, icon: IconName, label: string, badge?: number) => {
    const on = tabs.tab === k;
    return (
      <Press
        key={k}
        onPress={() => tabs.go(k)}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${label}${badge ? `, ${badge} new` : ""}`}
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
      {item("home", "home", "Home")}
      {item("customers", "customers", "Customers", toRemind)}
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Press
          onPress={() => nav.push({ name: "counter" })}
          accessibilityLabel="Customer walked in: enter their mobile number"
          scaleTo={0.92}
          style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: glass.action, alignItems: "center", justifyContent: "center" }}
        >
          <Icon name="plus" color={glass.ink} size={23} strokeWidth={1.7} />
        </Press>
      </View>
      {item("calendar", "calendar", "Calendar")}
      {item("me", "person", "Profile", updates)}
    </View>
  );
}
