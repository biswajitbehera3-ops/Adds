/**
 * Shown when the salon's saved data can't be read (SECURITY-LESSONS R1-1). The app never falls back to
 * demo data here: that would put a known password in charge and overwrite the real records. Nothing is
 * saved until the data loads again or the owner restores a backup.
 */
import { useState } from "react";
import { TextInput, View } from "react-native";
import { Backdrop, GhostButton, GoldButton, GT } from "../components/glass";
import config from "../config/salon";
import { readBackup } from "../domain/checks";
import { UserError } from "../domain/errors";
import { canRestoreAfterLoadFailure, loadStore, restoreAfterLoadFailure } from "../domain/store";
import { hasher } from "../platform/hasher";
import { pickTextFile } from "../platform/share";
import { glass, type } from "../theme/tokens";

export function LoadFailed() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState("");
  const canRestore = canRestoreAfterLoadFailure();
  const retry = async () => {
    setBusy(true);
    setMessage("");
    await loadStore();
    setBusy(false);
    setMessage("Still can't read it. Restart the phone and try again, or restore your latest backup.");
  };
  const restore = async () => {
    if (!pw) return setMessage("Type the owner password first.");
    try {
      const text = await pickTextFile();
      if (!text) return;
      await restoreAfterLoadFailure(readBackup(text), pw, hasher);
    } catch (e) {
      setMessage(e instanceof UserError ? e.message : "Couldn't read that file");
    }
  };
  return (
    <Backdrop>
      <View style={{ flex: 1, justifyContent: "center", gap: 14, padding: 24 }}>
      <GT size={29} style={{ lineHeight: 35 }} accessibilityRole="header">
        The salon's data couldn't be opened
      </GT>
      <GT size={15} c={glass.soft}>
        Nothing has been changed or deleted. Try again first. If it still doesn't open, restore your latest backup file, then call {config.business.grievance.name} on {config.business.grievance.phone}.
      </GT>
      <GoldButton label={busy ? "Trying…" : "Try again"} onPress={retry} disabled={busy} />
      {canRestore ? (
        <>
          <TextInput
            value={pw}
            onChangeText={(t) => (setPw(t), setMessage(""))}
            placeholder="Owner password"
            placeholderTextColor={glass.faint}
            secureTextEntry
            autoCapitalize="none"
            accessibilityLabel="Owner password to restore a backup"
            style={{ minHeight: 54, borderRadius: 27, paddingHorizontal: 22, fontFamily: type.medium, fontSize: 16, color: glass.cream, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine }}
          />
          <GhostButton label="Restore from a backup file" onPress={restore} />
        </>
      ) : (
        <GT size={14.5} c={glass.soft}>
          A backup can't be restored on this screen because the owner password isn't saved on this phone. Call support before doing anything else.
        </GT>
      )}
      {message ? (
        <GT size={14.5} w="bold">
          {message}
        </GT>
      ) : null}
      </View>
    </Backdrop>
  );
}
