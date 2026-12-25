/**
 * The round make-up mirror with bulbs around it: the salon's logo at sign-in, and the opening of the
 * app (BUILD-SPEC 2.1) for a salon without its own intro film. With `light`, the bulbs come on one
 * after another, then the letter that turns in the logo turns around. Reduce Motion shows it lit.
 */
import { useEffect, useRef } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import Animated, { runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { glass } from "../theme/tokens";
import { brand, BrandWord } from "./Brand";
import { Backdrop, easeOut } from "./glass";

const BULBS = 12;
const EACH = 62;
const DEMO_LOGO = require("../../assets/brand/logo-clean.png");
/** When the last bulb is on, and when the letter has finished turning. */
const LIT = 180 + BULBS * EACH + 160;
const TURNED = LIT + 780;

function Bulb({ size, x, y, i, light }: { size: number; x: number; y: number; i: number; light: boolean }) {
  const p = useSharedValue(light ? 0 : 1);
  useEffect(() => {
    if (light) p.value = withDelay(180 + i * EACH, withTiming(1, { duration: 200, easing: easeOut }));
  }, [i, light, p]);
  const on = useAnimatedStyle(() => ({ opacity: p.value }));
  const box = size * 0.2;
  return (
    <View style={{ position: "absolute", left: x - box / 2, top: y - box / 2, width: box, height: box }}>
      <Svg width={box} height={box} style={StyleSheet.absoluteFill}>
        <Circle cx={box / 2} cy={box / 2} r={size * 0.03} fill={glass.veil(0.2)} stroke={glass.veil(0.5)} strokeWidth={1} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, on]}>
        <Svg width={box} height={box}>
          <Defs>
            <RadialGradient id={`bulb${i}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={glass.bulbGlow} stopOpacity={0.95} />
              <Stop offset="0.45" stopColor={glass.bulbGlow} stopOpacity={0.4} />
              <Stop offset="1" stopColor={glass.bulbGlow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={box / 2} cy={box / 2} r={box / 2} fill={`url(#bulb${i})`} />
          <Circle cx={box / 2} cy={box / 2} r={size * 0.031} fill={glass.bulb} />
        </Svg>
      </Animated.View>
    </View>
  );
}

export function BulbMirror({ size, light }: { size: number; light?: boolean }) {
  const reduced = useReducedMotion();
  const go = !!light && !reduced;
  const c = size / 2;
  const inner = size * 0.78;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {Array.from({ length: BULBS }, (_, i) => {
        const a = (i / BULBS) * 2 * Math.PI - Math.PI / 2;
        return <Bulb key={i} size={size} i={i} light={go} x={c + size * 0.445 * Math.cos(a)} y={c + size * 0.445 * Math.sin(a)} />;
      })}
      <View style={{ width: inner, height: inner, borderRadius: inner / 2, overflow: "hidden", borderWidth: 1.4, borderColor: glass.veil(0.85), backgroundColor: glass.shade(0.62), alignItems: "center", justifyContent: "center" }}>
        {brand.word || brand.mark ? <BrandWord width={inner * 0.76} turnAfter={go ? LIT : undefined} /> : <Image source={DEMO_LOGO} style={{ width: inner, height: inner }} accessibilityLabel="Salon logo" />}
      </View>
    </View>
  );
}

/** Plays once over the app each time it opens; a tap anywhere skips it. */
export function Opening({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(1);
  const mirror = useSharedValue(1);
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    // The mirror goes first, so it is never seen on top of the login screen's own.
    mirror.value = withTiming(0, { duration: reduced ? 0 : 200, easing: easeOut });
    p.value = withDelay(reduced ? 0 : 160, withTiming(0, { duration: reduced ? 0 : 260, easing: easeOut }, (ok) => {
      if (ok) runOnJS(onDone)();
    }));
  };
  useEffect(() => {
    const t = setTimeout(finish, reduced ? 700 : TURNED + 420);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const s = useAnimatedStyle(() => ({ opacity: p.value }));
  const m = useAnimatedStyle(() => ({ opacity: mirror.value, transform: [{ scale: 0.9 + 0.1 * mirror.value }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, s]}>
      <Backdrop>
        <Pressable onPress={finish} accessibilityRole="button" accessibilityLabel="Skip the opening" style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Animated.View style={m}>
            <BulbMirror size={300} light />
          </Animated.View>
        </Pressable>
      </Backdrop>
    </Animated.View>
  );
}
