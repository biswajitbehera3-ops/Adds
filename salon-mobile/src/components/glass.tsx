/**
 * The app's building blocks, coloured by the salon's skin (theme/skins.ts): text, the plain dark
 * panel, switch with a sliding thumb, status chip, buttons and a bottom sheet that closes on a flick.
 * Motion follows MOTION.md: ease (0.23, 1, 0.32, 1), short, nothing loops; Reduce Motion
 * makes every change instant.
 */
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BookingState } from "../domain/calendar";
import { glass, GUTTER } from "../theme/tokens";
import { TopBar, Title } from "./parts";
import { Press } from "./Press";
import { Surface } from "./Surface";

export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);
/** iOS-sheet-like curve for things that rise from the bottom. */
export const drawer = Easing.bezier(0.32, 0.72, 0, 1);

type Weight = "regular" | "medium" | "semibold" | "bold" | "heavy";
/** Big text is drawn light, small text regular, and emphasis is one step up, never heavy. */
const face = (w: Weight, size: number) => (size >= 22 ? glass.font.light : w === "heavy" || w === "bold" || w === "semibold" ? glass.font.medium : glass.font.regular);

/** Text in the skin's font and main text colour unless told otherwise. */
export function GT({ size = 15, w = "medium", c = glass.cream, style, ...rest }: TextProps & { size?: number; w?: Weight; c?: string }) {
  return <Text {...rest} style={[{ fontFamily: face(w, size), fontSize: size, lineHeight: Math.round(size * 1.3), color: c }, style]} />;
}

/** One plain dark panel, for lists and forms that must stay easy to read. */
export function GlassCard({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  return <View style={[{ backgroundColor: glass.card, borderWidth: 1, borderColor: glass.veil(0.14), borderRadius: 24 }, style]}>{children}</View>;
}

/** A few options with a soft pill that slides to the chosen one. */
export function GlassSwitch<K extends string>({ options, value, onChange }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const [w, setW] = useState(0);
  const reduced = useReducedMotion();
  const idx = Math.max(0, options.findIndex((o) => o.key === value));
  const x = useSharedValue(idx);
  useEffect(() => {
    x.value = reduced ? idx : withTiming(idx, { duration: 240, easing: easeOut });
  }, [idx, reduced, x]);
  const seg = (w - 8) / options.length;
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * seg }] }));
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessibilityRole="tablist"
      style={{ flexDirection: "row", padding: 4, borderRadius: 999, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.line }}
    >
      {w ? <Animated.View style={[{ position: "absolute", top: 4, bottom: 4, left: 4, width: seg, borderRadius: 999, backgroundColor: glass.veil(0.2), borderWidth: 1, borderColor: glass.veil(0.5) }, thumb]} /> : null}
      {options.map((o) => (
        <Pressable key={o.key} onPress={() => onChange(o.key)} accessibilityRole="tab" accessibilityState={{ selected: o.key === value }} style={{ flex: 1, paddingVertical: 10, alignItems: "center" }}>
          <GT size={14} w={o.key === value ? "bold" : "medium"} c={o.key === value ? glass.cream : glass.soft}>
            {o.label}
          </GT>
        </Pressable>
      ))}
    </View>
  );
}

export const STATE_LABEL: Record<BookingState, string> = { booked: "Booked", late: "Late", inchair: "In chair", done: "Done", noshow: "No-show" };

export function StatusChip({ state, small }: { state: BookingState; small?: boolean }) {
  const dot = state === "inchair" ? glass.dotOk : state === "late" ? glass.dotLate : null;
  const quiet = state === "done" || state === "noshow";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, borderWidth: state === "inchair" ? 1.5 : 1, borderColor: state === "inchair" ? glass.chosenLine : glass.veil(quiet ? 0.2 : 0.4), backgroundColor: glass.shade(0.3), borderRadius: 999, paddingHorizontal: small ? 8 : 10, paddingVertical: small ? 2 : 3 }}>
      {dot ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dot }} /> : null}
      <GT size={small ? 11 : 12} w={quiet ? "medium" : "bold"} c={quiet ? glass.faint : glass.cream} style={state === "noshow" ? { textDecorationLine: "line-through" } : null}>
        {STATE_LABEL[state]}
      </GT>
    </View>
  );
}

/**
 * Bottom sheet over a dimmed screen. Rises on the drawer curve; a downward drag past 110px
 * or a quick flick closes it, otherwise it springs back. `top` makes it a tall sheet.
 */
export function GlassSheet({ open, onClose, top, label, children }: { open: boolean; onClose: () => void; top?: number; label: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  const p = useSharedValue(0);
  const drag = useSharedValue(0);
  const [h, setH] = useState(800);

  useEffect(() => {
    if (open) {
      setMounted(true);
      drag.value = 0;
      p.value = reduced ? 1 : withTiming(1, { duration: 420, easing: drawer });
    } else if (mounted) {
      p.value = withTiming(0, { duration: reduced ? 0 : 280, easing: easeOut }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
  }, [open, reduced, p, drag, mounted]);

  const pan = Gesture.Pan()
    .activeOffsetY(8)
    .onUpdate((e) => {
      drag.value = e.translationY > 0 ? e.translationY : e.translationY * 0.2;
    })
    .onEnd((e) => {
      if (drag.value > 110 || e.velocityY > 450) runOnJS(onClose)();
      else drag.value = withTiming(0, { duration: 220, easing: easeOut });
    });

  const scrim = useAnimatedStyle(() => ({ opacity: p.value * 0.62 }));
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - p.value) * (h + 40) + Math.max(drag.value, -20) }] }));
  if (!mounted) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? "auto" : "none"}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: glass.scrim }, scrim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        accessibilityLabel={label}
        onLayout={(e) => setH(e.nativeEvent.layout.height)}
        style={[
          {
            position: "absolute",
            left: 0,
            right: 0,
            // The extra 24 is below the screen: a pull upwards never shows a gap under the sheet.
            bottom: -24,
            top: top ?? undefined,
            maxHeight: top === undefined ? "88%" : undefined,
            backgroundColor: glass.sheet,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            borderTopWidth: 1,
            borderColor: glass.veil(0.18),
            paddingBottom: insets.bottom + 24,
            overflow: "hidden",
          },
          sheet,
        ]}
      >
        <GestureDetector gesture={pan}>
          <View style={{ paddingTop: 10, paddingBottom: 6, alignItems: "center" }} accessibilityLabel="Drag down to close">
            <View style={{ width: 40, height: 5, borderRadius: 9, backgroundColor: glass.veil(0.34) }} />
          </View>
        </GestureDetector>
        {children}
      </Animated.View>
    </View>
  );
}

/** The one thing to tap next: a white pill (gold in the brown look). `danger` for what can't be undone. */
export function GoldButton({ label, onPress, disabled, danger, style }: { label: string; onPress: () => void; disabled?: boolean; danger?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityState={{ disabled }} style={[{ backgroundColor: danger ? glass.danger : glass.action, borderRadius: 999, minHeight: 52, paddingHorizontal: 18, paddingVertical: 12, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.42 : 1 }, style]}>
      <GT size={16.5} w="bold" c={glass.ink} style={{ textAlign: "center" }}>
        {label}
      </GT>
    </Press>
  );
}

export function GhostButton({ label, onPress, tone = glass.cream, style }: { label: string; onPress: () => void; tone?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Press onPress={onPress} style={[{ backgroundColor: glass.card2, borderWidth: 1, borderColor: glass.veil(0.3), borderRadius: 999, minHeight: 46, paddingHorizontal: 14, paddingVertical: 10, alignItems: "center", justifyContent: "center" }, style]}>
      <GT size={14.5} w="bold" c={tone} style={{ textAlign: "center" }}>
        {label}
      </GT>
    </Press>
  );
}

/** The glow behind every screen. */
export function Backdrop({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: glass.deep }}>
      <Surface spec={glass.backdrop} />
      {children}
    </View>
  );
}

/** A scrolling screen: the top line (logo, or a round back button), a big light title, then the content. */
export function GlassScreen({ back, onBack, title, sub, role, right, titleRight, children, after }: { back?: string; onBack?: () => void; title: string; sub?: React.ReactNode; role?: string; right?: React.ReactNode; titleRight?: React.ReactNode; children: React.ReactNode; after?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Backdrop>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 110, gap: 14 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <TopBar back={back} onBack={onBack} role={role} right={right} />
        {title ? (
          <Title sub={sub} right={titleRight}>
            {title}
          </Title>
        ) : null}
        {children}
      </ScrollView>
      {after}
    </Backdrop>
  );
}

/** A section heading, open on the glow. */
export function SectionLabel({ children }: { children: string }) {
  return (
    <GT size={18.5} accessibilityRole="header" style={{ marginTop: 8 }}>
      {children}
    </GT>
  );
}

/** The round wallet badge: a thin ring with "WALLET" and the balance. */
export function WalletBadge({ amount, size = 76 }: { amount: number; size?: number }) {
  const text = `₹${Math.round(amount).toLocaleString("en-IN")}`;
  return (
    <View accessible accessibilityLabel={`Wallet ${text}`} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.3, borderColor: glass.veil(0.85), alignItems: "center", justifyContent: "center", backgroundColor: glass.shade(0.25) }}>
      <GT size={Math.max(11, size * 0.15)} c={glass.soft}>
        Wallet
      </GT>
      <GT size={text.length > 6 ? size * 0.21 : size * 0.26} style={{ fontVariant: ["tabular-nums"] }}>
        {text}
      </GT>
    </View>
  );
}
