/**
 * The salon's own logo: the round mark in the header and the full word on sign-in. Drawn from the
 * salon's private brand file (metro.config.js); with no file, the demo logo and the name in letters.
 */
import { useEffect } from "react";
import { Image, View } from "react-native";
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import Svg, { G, Path, Rect } from "react-native-svg";
import file from "../../assets/brand/brand.json";
import config from "../config/salon";
import { glass } from "../theme/tokens";
import { GT } from "./glass";

type BrandFile = {
  /** True when this salon has its own intro film; otherwise the app opens with the bulb mirror. */
  video: boolean;
  mark: { viewBox: string; bg: string; paths: { d: string; fill: string }[] } | null;
  word: { viewBox: string; width: number; height: number; parts: { id: string; d: string; fill: string }[]; turn?: { id: string; cx: number } } | null;
};
export const brand = file as unknown as BrandFile;

const DEMO_LOGO = require("../../assets/brand/logo-clean.png");
const AnimatedG = Animated.createAnimatedComponent(G);

export function BrandMark({ size = 42 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", backgroundColor: "#000" }} accessible accessibilityRole="image" accessibilityLabel={`${config.displayName} logo`}>
      {brand.mark ? (
        <Svg width={size} height={size} viewBox={brand.mark.viewBox}>
          <Rect x="-500" y="-500" width="2000" height="2000" fill={brand.mark.bg} />
          {brand.mark.paths.map((p, i) => (
            <Path key={i} d={p.d} fill={p.fill} fillRule="evenodd" />
          ))}
        </Svg>
      ) : (
        <Image source={DEMO_LOGO} style={{ width: size, height: size }} />
      )}
    </View>
  );
}

/**
 * The salon's name as it is drawn in its logo. When the logo has a letter that turns (the mirrored
 * R of MiRROR), it turns around once after `turnAfter` ms. Reduce Motion shows the finished logo.
 */
export function BrandWord({ width, color = glass.cream, turnAfter }: { width: number; color?: string; turnAfter?: number }) {
  const reduced = useReducedMotion();
  const w = brand.word;
  const p = useSharedValue(turnAfter === undefined || reduced ? 1 : -1);
  useEffect(() => {
    if (turnAfter !== undefined && !reduced) p.value = withDelay(turnAfter, withTiming(1, { duration: 760, easing: Easing.bezier(0.23, 1, 0.32, 1) }));
  }, [p, reduced, turnAfter]);
  const cx = w?.turn?.cx ?? 0;
  // Scaling about the letter's own middle: move it to 0, scale, move back.
  const turning = useAnimatedProps(() => ({ transform: [{ translateX: cx * (1 - p.value) }, { scaleX: p.value }] }) as object);
  if (!w)
    return (
      <GT size={34} c={color} accessibilityRole="header" style={{ fontFamily: glass.font.light, lineHeight: 42, textAlign: "center" }}>
        {config.displayName}
      </GT>
    );
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={config.displayName}>
      <Svg width={width} height={(width * w.height) / w.width} viewBox={w.viewBox}>
        {w.parts.map((x) =>
          x.id === w.turn?.id ? (
            <AnimatedG key={x.id} animatedProps={turning}>
              <Path d={x.d} fill={x.fill === "text" ? color : x.fill} fillRule="evenodd" />
            </AnimatedG>
          ) : (
            <Path key={x.id} d={x.d} fill={x.fill === "text" ? color : x.fill} fillRule="evenodd" />
          ),
        )}
      </Svg>
    </View>
  );
}
