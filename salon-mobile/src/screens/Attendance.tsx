import { useEffect, useState } from "react";
import { Image, Pressable, View } from "react-native";
import Animated, { FadeInDown, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Backdrop, easeOut, GhostButton, GoldButton, GT } from "../components/glass";
import { Icon } from "../components/Icon";
import { Arch, Tag, Title, TopBar } from "../components/parts";
import { useToast } from "../components/Toast";
import config from "../config/salon";
import * as E from "../domain/engine";
import { UserError } from "../domain/errors";
import { istDate } from "../domain/rules";
import { commit, setSession, useData, useSession } from "../domain/store";
import type { Staff } from "../domain/types";
import { longDate } from "../format";
import { savePhoto, takeSelfie } from "../platform/photos";
import { glass, GUTTER } from "../theme/tokens";

/** Salon-local clock, HH:MM. */
export function istTime(at: Date | string): string {
  const d = new Date(new Date(at).getTime() + 330 * 60000);
  const h = d.getUTCHours();
  return `${((h + 11) % 12) + 1}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function useCurrentStaff(): Staff | null {
  const data = useData();
  const session = useSession();
  return session?.role === "staff" ? (data.staff.find((s) => s.id === session.staffId) ?? null) : null;
}

/** The first thing staff see after signing in (BUILD-SPEC 2.3): a selfie in a lit arched mirror. */
export function Attendance() {
  const staff = useCurrentStaff();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const reduced = useReducedMotion();
  const [now, setNow] = useState(new Date());
  const [shot, setShot] = useState<{ uri: string; at: Date } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  if (!staff) return null;
  const late = E.staffLate(staff, shot?.at ?? now);

  const capture = async () => {
    try {
      const uri = await takeSelfie();
      if (uri) setShot({ uri, at: new Date() });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't open the camera", "error");
    }
  };

  const confirm = async () => {
    if (!shot || busy) return;
    setBusy(true);
    try {
      const key = `${staff.id}-${istDate(shot.at)}`;
      const saved = await savePhoto(key, shot.uri);
      commit((d) => E.markAttendance(d, { staffId: staff.id, photoKey: saved || null }, shot.at));
      toast(`Checked in at ${istTime(shot.at)}${late ? " (late)" : ""}`);
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't save attendance. Try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  const enter = (i: number) => (reduced ? undefined : FadeInDown.duration(420).delay(i * 90).easing(easeOut));
  return (
    <Backdrop>
      <View style={{ flex: 1, paddingTop: insets.top + 8, paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 20, gap: 10 }}>
        <Animated.View entering={enter(0)} style={{ gap: 14 }}>
          <TopBar
            role="Check in"
            right={
              <Pressable onPress={() => setSession(null)} accessibilityRole="button" accessibilityLabel="Sign out" hitSlop={10} style={{ minHeight: 44, justifyContent: "center" }}>
                <GT size={14.5} w="bold">
                  Sign out
                </GT>
              </Pressable>
            }
          />
          <Title sub={`First login today · ${longDate(now)}`}>Hi {staff.name.split(" ")[0]}, check in</Title>
        </Animated.View>

        <Animated.View entering={enter(1)} style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16 }}>
          <Arch width={210} height={264}>
            {shot ? (
              <Image source={{ uri: shot.uri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" accessibilityLabel="Your selfie" />
            ) : (
              <View style={{ alignItems: "center", gap: 12, paddingHorizontal: 26, paddingTop: 26 }}>
                <Icon name="person" color={glass.cream} size={46} strokeWidth={1.3} />
                <GT size={14.5} c={glass.soft} style={{ textAlign: "center" }}>
                  Take a selfie at the counter to mark today's attendance
                </GT>
              </View>
            )}
            {shot ? <Tag style={{ position: "absolute", bottom: 14, alignSelf: "center" }}>{`${istTime(shot.at)} · ${istDate(shot.at)}`}</Tag> : null}
          </Arch>
          <View style={{ alignItems: "center", gap: 8 }}>
            <GT size={47} style={{ lineHeight: 54, fontVariant: ["tabular-nums"] }}>
              {istTime(shot?.at ?? now)}
            </GT>
            <Tag dot={late ? glass.dotLate : glass.dotOk} style={{ alignSelf: "center", height: 32, borderRadius: 16, paddingHorizontal: 14 }}>
              {`${late ? "Late" : "On time"} · shift starts ${staff.shiftStart ?? config.shift.start}`}
            </Tag>
          </View>
        </Animated.View>

        <Animated.View entering={enter(2)} style={{ gap: 10 }}>
          {shot ? (
            <>
              <GoldButton label={busy ? "Saving…" : "Confirm attendance"} disabled={busy} onPress={confirm} />
              <GhostButton label="Retake" onPress={capture} />
            </>
          ) : (
            <GoldButton label="Take selfie" onPress={capture} />
          )}
        </Animated.View>
      </View>
    </Backdrop>
  );
}
