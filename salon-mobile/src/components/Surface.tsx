/** Paints one of the skin's surfaces (the glow behind a screen, or a card): a gradient with soft lights over it. */
import { LinearGradient } from "expo-linear-gradient";
import { memo, useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import type { Surface as SurfaceSpec } from "../theme/skins";

export const Surface = memo(function Surface({ spec }: { spec: SurfaceSpec }) {
  const id = useId().replace(/\W/g, "");
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={spec.colors} locations={spec.at} start={{ x: 0.47, y: 0 }} end={{ x: 0.53, y: 1 }} style={StyleSheet.absoluteFill} />
      {spec.lights.length ? (
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            {spec.lights.map((l, i) => (
              <RadialGradient key={i} id={`${id}${i}`} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={l.color} stopOpacity={1} />
                <Stop offset={l.midAt} stopColor={l.color} stopOpacity={l.mid} />
                <Stop offset={(1 + l.midAt) / 2} stopColor={l.color} stopOpacity={l.mid * 0.42} />
                <Stop offset="1" stopColor={l.color} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          {spec.lights.map((l, i) => (
            <Ellipse key={i} cx={`${l.x * 100}%`} cy={`${l.y * 100}%`} rx={`${l.rx * 100}%`} ry={`${l.ry * 100}%`} fill={`url(#${id}${i})`} />
          ))}
        </Svg>
      ) : null}
    </View>
  );
});
