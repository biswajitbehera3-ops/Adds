/**
 * Login and first-launch setup (BUILD-SPEC 2.2–2.5): the salon's logo in the lit bulb mirror,
 * "Welcome back" written letter by letter, the live date and time, mobile number + password,
 * Log in (turns into a spinner, then ✓: motion P1), "Owner? Sign in here", and a shake on a
 * wrong password. Reduce Motion stills the letters and the shake.
 */
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BulbMirror } from "../components/BulbMirror";
import { Backdrop, GT } from "../components/glass";
import { LetterReveal } from "../components/LetterReveal";
import { Press } from "../components/Press";
import { checkSecret, makeSecret } from "../domain/auth";
import * as E from "../domain/engine";
import { UserError } from "../domain/errors";
import { DEMO_OWNER_PASSWORD, DEMO_STAFF_PASSWORD } from "../domain/seed";
import { commit, setSession, useData } from "../domain/store";
import { useNav } from "../nav/Navigator";
import { hasher } from "../platform/hasher";
import { glass } from "../theme/tokens";

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  const local = new Date(now.getTime() + 330 * 60000);
  const day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][local.getUTCDay()];
  const month = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][local.getUTCMonth()];
  const h = local.getUTCHours();
  return { date: `${day}, ${local.getUTCDate()} ${month}`, time: `${((h + 11) % 12) + 1}:${String(local.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` };
}

/** The mirror on top, the form under it. The form shakes on a wrong password. */
function Form({ children, shake, mirror }: { children: React.ReactNode; shake?: SharedValue<number>; mirror: number }) {
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: shake?.value ?? 0 }] }));
  return (
    <View style={{ width: "100%", maxWidth: 340, alignSelf: "center", alignItems: "center", gap: 14 }}>
      <BulbMirror size={mirror} />
      <Animated.View style={[{ width: "100%", alignItems: "center" }, st]}>{children}</Animated.View>
    </View>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Backdrop>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20, gap: 14 }}>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Backdrop>
  );
}

function Input(props: React.ComponentProps<typeof TextInput>) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      placeholderTextColor={glass.faint}
      selectionColor={glass.cream}
      {...props}
      onFocus={(e) => (setFocus(true), props.onFocus?.(e))}
      onBlur={(e) => (setFocus(false), props.onBlur?.(e))}
      style={{ height: 54, borderRadius: 27, paddingHorizontal: 22, fontFamily: glass.font.regular, fontSize: 16, color: glass.cream, backgroundColor: glass.shade(focus ? 0.62 : 0.46), borderWidth: focus ? 1.5 : 1, borderColor: focus ? glass.chosenLine : glass.veil(0.4) }}
    />
  );
}

/** Log in → spinner → ✓ (P1). */
function LoginButton({ label, state, disabled, onPress }: { label: string; state: "idle" | "busy" | "ok"; disabled?: boolean; onPress: () => void }) {
  return (
    <Press onPress={onPress} disabled={disabled || state !== "idle"} accessibilityLabel={label} accessibilityState={{ disabled, busy: state === "busy" }} style={{ height: 54, borderRadius: 27, backgroundColor: glass.action, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.5 : 1 }}>
      {state === "busy" ? (
        <ActivityIndicator color={glass.ink} />
      ) : state === "ok" ? (
        <GT size={20} w="heavy" c={glass.ink}>
          ✓
        </GT>
      ) : (
        <GT size={16.5} w="bold" c={glass.ink}>
          {label}
        </GT>
      )}
    </Press>
  );
}

export function Login() {
  const data = useData();
  const nav = useNav();
  const reduced = useReducedMotion();
  const clock = useClock();
  const [owner, setOwner] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");
  const [msg, setMsg] = useState("");
  const shake = useSharedValue(0);

  const fail = (text: string) => {
    setMsg(text);
    setState("idle");
    setPassword("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    if (!reduced) shake.value = withSequence(withTiming(-8, { duration: 60 }), withTiming(7, { duration: 70 }), withTiming(-4, { duration: 70 }), withTiming(0, { duration: 60 }));
  };
  const submit = async () => {
    setState("busy");
    setMsg("");
    try {
      if (owner) {
        if (!data.owner || !(await checkSecret(data.owner.secret, password, hasher))) throw new UserError("Wrong owner password");
        setState("ok");
        setTimeout(() => setSession({ role: "owner" }), 350);
      } else {
        const staff = E.findStaffByPhone(data, phone);
        if (!staff || !staff.active || !(await checkSecret(staff.secret, password, hasher))) throw new UserError("Wrong number or password");
        setState("ok");
        setTimeout(() => setSession({ role: "staff", staffId: staff.id }), 350);
      }
    } catch (e) {
      fail(e instanceof UserError ? e.message : "Couldn't sign in. Try again.");
    }
  };

  return (
    <Shell>
      <Form shake={shake} mirror={222}>
        <LetterReveal text="Welcome back" style={{ fontFamily: glass.font.light, fontSize: 34, lineHeight: 42, color: glass.cream }} />
        <GT size={15} c={glass.soft} style={{ textAlign: "center", marginTop: 2 }}>
          {owner ? "Owner sign in" : `${clock.date} · ${clock.time}`}
        </GT>
        <View style={{ width: "100%", gap: 10, marginTop: 18 }}>
          {!owner ? <Input value={phone} onChangeText={(t) => setPhone(t.replace(/[^\d+ ]/g, ""))} keyboardType="phone-pad" autoComplete="tel" placeholder="Mobile number" accessibilityLabel="Mobile number" maxLength={14} /> : null}
          <Input value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder={owner ? "Owner password" : "Password"} accessibilityLabel={owner ? "Owner password" : "Password"} onSubmitEditing={submit} />
          <GT size={14} w="bold" style={{ minHeight: 19, textAlign: "center" }} accessibilityLiveRegion="polite">
            {msg}
          </GT>
          <LoginButton label="Log in" state={state} disabled={!password || (!owner && phone.replace(/\D/g, "").length < 10)} onPress={submit} />
        </View>
        <Pressable onPress={() => (setOwner(!owner), setPassword(""), setMsg(""))} accessibilityRole="button" hitSlop={8} style={{ minHeight: 44, justifyContent: "center", marginTop: 6 }}>
          <GT size={15}>
            {owner ? "Staff? " : "Owner? "}
            <GT size={15} w="bold" style={{ textDecorationLine: "underline" }}>
              {owner ? "Sign in with your number" : "Sign in here"}
            </GT>
          </GT>
        </Pressable>
      </Form>
      {data.demo ? (
        <GT size={13} c={glass.soft} style={{ textAlign: "center" }}>
          Demo logins · Staff 98111 00001 / {DEMO_STAFF_PASSWORD} · Owner {DEMO_OWNER_PASSWORD}
        </GT>
      ) : null}
      <Pressable onPress={() => nav.push({ name: "legal" })} accessibilityRole="link" style={{ alignItems: "center", minHeight: 40, justifyContent: "center" }}>
        <GT size={13.5} c={glass.soft} style={{ textDecorationLine: "underline" }}>
          Privacy & terms
        </GT>
      </Pressable>
    </Shell>
  );
}

/** First launch on a salon's phone: the owner sets their password. Staff are added from the owner area. */
export function Setup() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");
  const [msg, setMsg] = useState("");
  const save = async () => {
    setState("busy");
    try {
      if (a !== b) throw new UserError("The two passwords don't match");
      const secret = await makeSecret(a, hasher);
      commit((d) => E.setOwnerSecret(d, secret));
      setState("ok");
      setTimeout(() => setSession({ role: "owner" }), 350);
    } catch (e) {
      setMsg(e instanceof UserError ? e.message : "Couldn't save. Try again.");
      setState("idle");
    }
  };
  return (
    <Shell>
      <Form mirror={190}>
        <GT size={14} c={glass.soft}>
          First time on this phone
        </GT>
        <GT size={28} accessibilityRole="header" style={{ textAlign: "center", marginTop: 2 }}>
          Set the owner password
        </GT>
        <GT size={14.5} c={glass.soft} style={{ textAlign: "center", marginTop: 6 }}>
          Only the owner can open the owner area, see attendance and manage staff. Keep it private.
        </GT>
        <View style={{ width: "100%", gap: 10, marginTop: 16 }}>
          <Input value={a} onChangeText={setA} secureTextEntry autoCapitalize="none" placeholder="Owner password (4+ characters)" accessibilityLabel="Owner password" />
          <Input value={b} onChangeText={setB} secureTextEntry autoCapitalize="none" placeholder="Type it again" accessibilityLabel="Type it again" onSubmitEditing={save} />
          <GT size={14} w="bold" style={{ minHeight: 19, textAlign: "center" }} accessibilityLiveRegion="polite">
            {msg}
          </GT>
          <LoginButton label="Save and continue" state={state} disabled={!a || !b} onPress={save} />
        </View>
      </Form>
    </Shell>
  );
}
