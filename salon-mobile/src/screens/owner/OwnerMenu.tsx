/** The owner's menu: leave requests, prices, limits, privacy, the data on this phone, sign out. */
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { GhostButton, GlassSheet, GoldButton, GT } from "../../components/glass";
import { Icon } from "../../components/Icon";
import { useToast } from "../../components/Toast";
import { checkSecret } from "../../domain/auth";
import { clearAll, getData, resetToDemo, setSession } from "../../domain/store";
import { useNav } from "../../nav/Navigator";
import { hasher } from "../../platform/hasher";
import { glass, type } from "../../theme/tokens";
import { backUp, readBackupFile } from "./Guard";

export function OwnerMenu({ open, onClose, demo, onWatch }: { open: boolean; onClose: () => void; demo: boolean; onWatch?: () => void }) {
  const nav = useNav();
  const toast = useToast();
  const [confirm, setConfirm] = useState<"clear" | "demo" | "out" | "restore" | null>(null);
  const [pending, setPending] = useState<Awaited<ReturnType<typeof readBackupFile>>>(null);
  // Replacing or wiping the salon's data asks for the owner password again (SECURITY-LESSONS R1-2).
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");
  const close = () => {
    setConfirm(null);
    setPw("");
    setPwError("");
    onClose();
  };
  const row = (label: string, onPress: () => void, tone: string = glass.cream) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14, borderBottomWidth: 1, borderColor: glass.hair }}>
      <GT size={16} c={tone}>
        {label}
      </GT>
      <Icon name="chevron" color={glass.soft} size={16} />
    </Pressable>
  );
  return (
    <GlassSheet open={open} onClose={close} label="Owner menu">
      <View style={{ gap: 4, paddingHorizontal: 20, paddingBottom: 20 }}>
        <GT size={24} style={{ marginBottom: 4 }}>
          Owner
        </GT>
        {confirm ? (
          <View style={{ gap: 12, paddingVertical: 8 }}>
            <GT size={16} w="bold">
              {confirm === "out"
                ? "Sign out of the owner area on this phone?"
                : confirm === "restore"
                  ? `Replace everything on this phone with the backup (${pending?.customers ?? 0} customers, ${pending?.visits ?? 0} visits)? Your owner password stays the same, customers deleted on this phone stay deleted, and everyone signs in again.`
                : confirm === "clear"
                  ? "Delete every customer, visit, wallet, staff account and attendance record on this phone, and the owner password? The app goes back to first-time setup. This can't be undone."
                  : "Replace everything with demo data? Real data will be lost."}
            </GT>
            {confirm !== "out" ? (
              <View style={{ gap: 6 }}>
                <TextInput
                  value={pw}
                  onChangeText={(t) => (setPw(t), setPwError(""))}
                  secureTextEntry
                  placeholder="Owner password"
                  placeholderTextColor={glass.faint}
                  accessibilityLabel="Owner password to confirm"
                  style={{ minHeight: 48, borderRadius: 14, paddingHorizontal: 14, fontFamily: type.medium, fontSize: 16, color: glass.cream, backgroundColor: glass.shade(0.5), borderWidth: 1, borderColor: pwError ? glass.late : glass.line }}
                />
                {pwError ? (
                  <GT size={13} c={glass.late}>
                    {pwError}
                  </GT>
                ) : null}
              </View>
            ) : null}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <GhostButton label="Keep" style={{ flex: 1 }} onPress={() => (setConfirm(null), setPw(""), setPwError(""))} />
              <GoldButton
                label={confirm === "out" ? "Sign out" : confirm === "restore" ? "Restore" : confirm === "clear" ? "Delete all" : "Load demo"}
                danger
                style={{ flex: 1, minHeight: 46 }}
                onPress={async () => {
                  if (confirm !== "out") {
                    const owner = getData().owner;
                    const ok = !!owner && (await checkSecret(owner.secret, pw, hasher));
                    if (!ok) return setPwError("Wrong owner password");
                  }
                  if (confirm === "out") setSession(null);
                  else if (confirm === "restore") pending?.apply();
                  else if (confirm === "clear") clearAll();
                  else resetToDemo();
                  if (confirm !== "out") toast(confirm === "restore" ? "Backup restored" : confirm === "clear" ? "All data cleared" : "Demo data loaded");
                  close();
                }}
              />
            </View>
          </View>
        ) : (
          <>
            {row("Leave requests", () => (close(), nav.push({ name: "leaveRequests" })))}
            {row("Services & prices", () => (close(), nav.push({ name: "services" })))}
            {row("Check limits", () => (close(), nav.push({ name: "checkRules" })))}
            {row("Privacy & terms", () => (close(), nav.push({ name: "legal" })))}
            {row("Back up data", () => backUp(toast))}
            {row("Restore from a backup", async () => {
              const b = await readBackupFile(toast);
              if (b) (setPending(b), setConfirm("restore"));
            })}
            <GT size={13} c={glass.soft} style={{ paddingTop: 12 }}>
              {demo ? "You're looking at demo data. Clear it before the salon starts using the app; you'll then set a new owner password and add your staff." : "All customer data lives only on this phone."}
            </GT>
            {row("Clear all data", () => setConfirm("clear"), glass.danger)}
            {row("Load demo data", () => setConfirm("demo"))}
            {demo && onWatch ? row("Demo: watch a customer come and pay", () => (close(), onWatch())) : null}
            {row("Sign out", () => setConfirm("out"))}
          </>
        )}
      </View>
    </GlassSheet>
  );
}
