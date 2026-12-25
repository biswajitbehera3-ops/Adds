/**
 * The pieces every screen is built from (design-studies/mirror/BUILD-PLAN.md, sections 2 and 3):
 * the header, sliding cards, open numbers, the dot chart, round buttons, pills and filter chips.
 * Sizes are for a phone 390 wide. Nothing here knows about the salon's data.
 */
import { Children, cloneElement, isValidElement, useState } from "react";
import { Pressable, ScrollView, type StyleProp, StyleSheet, useWindowDimensions, View, type ViewStyle } from "react-native";
import Svg, { Circle as Dot, G } from "react-native-svg";
import config from "../config/salon";
import type { CardTone } from "../theme/skins";
import { APP_MAX_WIDTH, glass, GUTTER } from "../theme/tokens";
import { BrandMark } from "./Brand";
import { GT } from "./glass";
import { Icon, type IconName } from "./Icon";
import { NumberRoll } from "./NumberRoll";
import { Press } from "./Press";
import { Surface } from "./Surface";

const grouped = (n: number) => Math.round(Math.abs(n)).toLocaleString("en-IN");
/** 80.2k, 2.9L: for cards where the full figure is shown elsewhere. */
export const compact = (n: number) => (n >= 100000 ? `${(n / 100000).toFixed(n >= 1000000 ? 1 : 2).replace(/\.?0+$/, "")}L` : n >= 10000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : grouped(n));

/** A large amount with a small raised ₹. `roll` counts up when it changes. */
export function Money({ value, size = 47, c = glass.cream, roll, short, style }: { value: number; size?: number; c?: string; roll?: boolean; short?: boolean; style?: StyleProp<ViewStyle> }) {
  const line = Math.round(size * 1.08);
  return (
    <View accessible accessibilityLabel={`₹${grouped(value)}`} style={[{ flexDirection: "row", alignItems: "flex-start" }, style]}>
      <GT size={size * 0.46} c={c} style={{ lineHeight: Math.round(size * 0.56), marginRight: size * 0.04, marginTop: size * 0.08 }}>
        {value < 0 ? "−₹" : "₹"}
      </GT>
      {roll && !short ? (
        <NumberRoll value={Math.abs(value)} rupees={false} c={c} style={{ fontFamily: glass.font.light, fontSize: size, lineHeight: line, letterSpacing: -size * 0.01 }} />
      ) : (
        <GT size={size} c={c} numberOfLines={1} style={{ fontFamily: glass.font.light, lineHeight: line, letterSpacing: -size * 0.01, fontVariant: ["tabular-nums"] }}>
          {short ? compact(value) : grouped(value)}
        </GT>
      )}
    </View>
  );
}

/** A count drawn like Money, without the ₹. */
export function Figure({ value, size = 47, c = glass.cream }: { value: number | string; size?: number; c?: string }) {
  return (
    <GT size={size} c={c} style={{ fontFamily: glass.font.light, lineHeight: Math.round(size * 1.08), letterSpacing: -size * 0.01, fontVariant: ["tabular-nums"] }}>
      {value}
    </GT>
  );
}

/** A round button: white = tap this next, orange = opens more, dark = everything else. */
export function Round({ icon, label, onPress, kind = "dark", size, disabled, children, style }: { icon?: IconName; label: string; onPress?: () => void; kind?: "next" | "more" | "dark"; size?: number; disabled?: boolean; children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = size ?? (kind === "next" ? 44 : kind === "more" ? 43 : 40);
  const bg = kind === "next" ? glass.action : kind === "more" ? glass.more : glass.round;
  const ink = kind === "next" ? glass.ink : kind === "more" ? glass.moreInk : glass.cream;
  const box: StyleProp<ViewStyle> = [{ width: s, height: s, borderRadius: s / 2, backgroundColor: bg, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.4 : 1 }, style];
  const inner = children ?? (icon ? <Icon name={icon} color={ink} size={Math.round(s * 0.45)} strokeWidth={kind === "next" ? 1.9 : 1.6} /> : null);
  if (!onPress)
    return (
      <View style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {inner}
      </View>
    );
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityLabel={label} accessibilityState={{ disabled }} hitSlop={4} scaleTo={0.93} style={box}>
      {inner}
    </Press>
  );
}

/**
 * The line at the top of a screen. On a tab: the salon's round logo, its name, who is signed in,
 * and one round button. On a pushed screen: a round back button and where it goes back to.
 */
export function TopBar({ role, back, onBack, right }: { role?: string; back?: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 }}>
      {back && onBack ? (
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={`Back to ${back}`} hitSlop={10} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44, flexShrink: 1 }}>
          <Round icon="back" label="" size={42} style={{ borderWidth: 1, borderColor: glass.veil(0.3) }} />
          <GT size={14} numberOfLines={1} style={{ flexShrink: 1 }}>
            {back}
          </GT>
        </Pressable>
      ) : (
        <>
          <BrandMark size={42} />
          <GT size={17} w="bold" numberOfLines={1} style={{ flexShrink: 1 }}>
            {config.displayName}
          </GT>
          {role ? (
            <>
              <GT size={17} c={glass.veil(0.5)} accessibilityElementsHidden importantForAccessibility="no">
                |
              </GT>
              <GT size={14} c={glass.soft} numberOfLines={1}>
                {role}
              </GT>
            </>
          ) : null}
        </>
      )}
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

export function Title({ children, sub, right }: { children: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={{ gap: 4, marginTop: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <GT size={29} accessibilityRole="header" style={{ fontFamily: glass.font.light, lineHeight: 35, letterSpacing: -0.3, flexShrink: 1 }}>
          {children}
        </GT>
        {right}
      </View>
      {typeof sub === "string" ? (
        <GT size={14} c={glass.soft}>
          {sub}
        </GT>
      ) : (
        sub
      )}
    </View>
  );
}

type CardProps = {
  tone?: CardTone;
  icon?: IconName;
  label: string;
  note?: React.ReactNode;
  /** The figure at the bottom left: an amount, a count, or anything drawn. */
  amount?: number;
  short?: boolean;
  figure?: React.ReactNode;
  /** Tap the whole card. */
  onPress?: () => void;
  a11y?: string;
  /** A white pill with words instead of the white arrow. */
  button?: string;
  onButton?: () => void;
  /** Marks this card as the chosen one (period cards). */
  chosen?: boolean;
  width?: number;
  height?: number;
  top?: React.ReactNode;
  children?: React.ReactNode;
  /** Set by CardRail: which card this is, of how many. */
  bar?: [number, number];
};

/** One of the big colour cards. Red for what needs someone now, gold for money, copper for a third. */
export function BigCard({ tone = "hot", icon, label, note, amount, short, figure, onPress, a11y, button, onButton, chosen, width, height = 206, top, children, bar }: CardProps) {
  const body = (
    <View style={{ width: width ?? "100%", minHeight: height, flexGrow: onPress ? 1 : 0, borderRadius: 27, overflow: "hidden", borderWidth: chosen ? 1.5 : 1, borderColor: glass.veil(chosen ? 0.8 : 0.2), backgroundColor: glass.cards[tone].colors[1] }}>
      <Surface spec={glass.cards[tone]} />
      <View style={{ flex: 1, padding: 16, justifyContent: "space-between", gap: 12 }}>
        <View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 44 }}>
            {icon ? (
              <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.3, borderColor: glass.veil(0.85), alignItems: "center", justifyContent: "center" }}>
                <Icon name={icon} color={glass.cream} size={21} strokeWidth={1.5} />
              </View>
            ) : (
              <View />
            )}
            {top}
            {button && onButton ? (
              <Press onPress={onButton} accessibilityLabel={button} style={{ height: 44, paddingHorizontal: 22, borderRadius: 22, backgroundColor: glass.action, alignItems: "center", justifyContent: "center" }}>
                <GT size={16} w="bold" c={glass.ink}>
                  {button}
                </GT>
              </Press>
            ) : onPress ? (
              <Round icon="go" kind="next" label="" />
            ) : null}
          </View>
          <GT size={17} style={{ marginTop: 14 }} numberOfLines={1}>
            {label}
          </GT>
          {typeof note === "string" ? (
            <GT size={14} c={glass.soft} numberOfLines={2} style={{ marginTop: 1 }}>
              {note}
            </GT>
          ) : (
            note
          )}
          {children}
        </View>
        {amount !== undefined || figure || (bar && bar[1] > 1) ? (
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
            {figure ?? (amount !== undefined ? <Money value={amount} size={52} roll short={short} /> : <View />)}
            {bar && bar[1] > 1 ? (
              <View style={{ flexDirection: "row", gap: 3, marginBottom: 11 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                {Array.from({ length: bar[1] }, (_, i) => (
                  <View key={i} style={{ width: 21, height: 8, borderRadius: 5, backgroundColor: glass.veil(i === bar[0] ? 1 : 0.42) }} />
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
  return onPress ? (
    <Press onPress={onPress} scaleTo={0.985} accessibilityLabel={a11y ?? label} accessibilityState={chosen === undefined ? undefined : { selected: chosen }}>
      {body}
    </Press>
  ) : (
    body
  );
}

/** Cards that slide sideways with the next one peeking in. One card alone takes the full width. */
export function CardRail({ children, onSettle }: { children: React.ReactNode; onSettle?: (i: number) => void }) {
  const cards = Children.toArray(children).filter(isValidElement) as React.ReactElement<CardProps>[];
  const win = useWindowDimensions();
  const w = Math.min(win.width, APP_MAX_WIDTH);
  const cw = Math.min(330, Math.round(w * 0.764));
  if (cards.length < 2) return <>{cards[0] ?? null}</>;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={cw + 8}
      decelerationRate="fast"
      onMomentumScrollEnd={(e) => onSettle?.(Math.min(cards.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / (cw + 8)))))}
      style={{ marginHorizontal: -GUTTER }}
      contentContainerStyle={{ gap: 8, paddingHorizontal: GUTTER }}
    >
      {cards.map((c, i) => cloneElement(c, { key: c.key ?? i, width: cw, bar: [i, cards.length] }))}
    </ScrollView>
  );
}

/** A low, full-width card in one of the card colours: gold for the wallet, red for one thing to look at. */
export function Strip({ tone = "money", children, style }: { tone?: CardTone; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={{ borderRadius: 24, overflow: "hidden", borderWidth: 1, borderColor: glass.veil(0.2), backgroundColor: glass.cards[tone].colors[1] }}>
      <Surface spec={glass.cards[tone]} />
      {/* A strip's words sit where a card has its bright corner, so the strip is a shade deeper. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: glass.shade(0.2) }]} />
      <View style={[{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 13 }, style]}>{children}</View>
    </View>
  );
}

/** An on/off switch: white and to the right when on. */
export function Knob({ on }: { on: boolean }) {
  return (
    <View style={{ width: 48, height: 29, borderRadius: 15, padding: 3, borderWidth: 1, borderColor: glass.veil(0.55), backgroundColor: on ? glass.veil(0.92) : glass.shade(0.35), alignItems: on ? "flex-end" : "flex-start", justifyContent: "center" }}>
      <View style={{ width: 21, height: 21, borderRadius: 11, backgroundColor: on ? glass.ink : glass.veil(0.85) }} />
    </View>
  );
}

/** A heading that sits open on the glow, with the orange circle when it opens more. */
export function Head({ children, onMore, a11y, note }: { children: string; onMore?: () => void; a11y?: string; note?: string }) {
  const line = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: onMore ? 44 : 30, marginTop: 6, gap: 10 }}>
      <GT size={18.5} style={{ flexShrink: 1 }} accessibilityRole="header">
        {children}
      </GT>
      {onMore ? (
        <Round icon="go" kind="more" label="" />
      ) : note ? (
        <GT size={14} c={glass.soft}>
          {note}
        </GT>
      ) : null}
    </View>
  );
  return onMore ? (
    <Press onPress={onMore} scaleTo={0.99} accessibilityLabel={a11y ?? children}>
      {line}
    </Press>
  ) : (
    line
  );
}

/** Two to four counts in a row, open on the glow. */
export function Counts({ items, size = 47 }: { items: { n: number | string; label: string }[]; size?: number }) {
  return (
    <View style={{ flexDirection: "row" }}>
      {items.map((x) => (
        <View key={x.label} style={{ flex: 1 }} accessible accessibilityLabel={`${x.n} ${x.label}`}>
          <Figure value={x.n} size={size} />
          <GT size={14} c={glass.soft} numberOfLines={1}>
            {x.label}
          </GT>
        </View>
      ))}
    </View>
  );
}

/** Thin line between sections. */
export function Line({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: glass.hair }, style]} />;
}

/** Someone's initials in a quiet round frame; the customer lists stay one colour. */
export function Initials({ name, size = 42, text }: { name: string; size?: number; text?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.2, borderColor: glass.veil(0.55), backgroundColor: glass.shade(0.35), alignItems: "center", justifyContent: "center" }}>
      <GT size={Math.round(size * 0.34)}>
        {text ??
          name
            .split(" ")
            .map((x) => x[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
      </GT>
    </View>
  );
}

/** One line of a menu: an icon in a thin ring, a title with a line under it, a value or a count of what waits. */
export function MenuRow({ icon, title, sub, value, badge, danger, onPress, first }: { icon: IconName; title: string; sub?: string; value?: string; badge?: number; danger?: boolean; onPress: () => void; first?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}${sub ? `. ${sub}` : ""}${value ? `. ${value}` : ""}${badge ? `. ${badge} new` : ""}`} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: first ? 0 : 1, borderColor: glass.veil(0.14) }}>
      <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", borderWidth: 1.2, borderColor: danger ? glass.danger : glass.veil(0.55) }}>
        <Icon name={icon} color={danger ? glass.danger : glass.cream} size={18} strokeWidth={1.6} />
      </View>
      <View style={{ flex: 1 }}>
        <GT size={16} w="bold" c={danger ? glass.warn : glass.cream}>
          {title}
        </GT>
        {sub ? (
          <GT size={13.5} c={glass.soft} numberOfLines={2}>
            {sub}
          </GT>
        ) : null}
      </View>
      {badge ? (
        <View style={{ minWidth: 22, paddingHorizontal: 6, height: 22, borderRadius: 11, backgroundColor: glass.badge, alignItems: "center", justifyContent: "center" }}>
          <GT size={12.5} w="bold" c={glass.badgeInk}>
            {badge}
          </GT>
        </View>
      ) : value ? (
        <GT size={14} c={glass.soft}>
          {value}
        </GT>
      ) : null}
      <Icon name="chevron" color={glass.soft} size={15} />
    </Pressable>
  );
}

/** A lit arched mirror, as on the salon's wall: a person's photo stands in it. `lit` turns its light on. */
export function Arch({ width, height, lit = true, children, style }: { width: number; height: number; lit?: boolean; children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const r = width / 2;
  const shape: ViewStyle = { borderTopLeftRadius: r, borderTopRightRadius: r, borderBottomLeftRadius: Math.min(20, r * 0.24), borderBottomRightRadius: Math.min(20, r * 0.24) };
  return (
    <View style={[shape, { width, height, borderWidth: lit ? 2 : 1.2, borderColor: lit ? glass.bulb : glass.veil(0.45), backgroundColor: glass.shade(0.4), boxShadow: lit ? `0px 0px ${Math.round(width * 0.14)}px ${glass.bulbGlow}` : undefined }, style]}>
      <View style={[shape, { flex: 1, overflow: "hidden", alignItems: "center", justifyContent: "center" }]}>{children}</View>
    </View>
  );
}

/** A small outlined note, such as "▲ 6%" or "Regular". */
export function Tag({ children, dot, style }: { children: React.ReactNode; dot?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 6, height: 27, paddingHorizontal: 11, borderRadius: 14, backgroundColor: glass.shade(0.5), borderWidth: 1, borderColor: glass.veil(0.28), alignSelf: "flex-start" }, style]}>
      {dot ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dot }} /> : null}
      <GT size={13} numberOfLines={1}>
        {children}
      </GT>
    </View>
  );
}

/** A filter chip: outlined glass; the chosen one gets a bright outline, never a fill. */
export function Chip({ label, on, onPress, a11y, dashed, note }: { label: string; on: boolean; onPress: () => void; a11y?: string; dashed?: boolean; note?: string }) {
  return (
    <Press onPress={onPress} accessibilityState={{ selected: on }} accessibilityLabel={a11y ?? label} hitSlop={5} style={{ minHeight: 33, paddingHorizontal: 13, borderRadius: 17, justifyContent: "center", flexDirection: "row", alignItems: "center", gap: 6, borderWidth: on ? 1.5 : 1, borderStyle: dashed && !on ? "dashed" : "solid", borderColor: on ? glass.chosenLine : glass.veil(dashed ? 0.5 : 0.22), backgroundColor: on ? glass.chosen : glass.card2 }}>
      <GT size={13.5}>{label}</GT>
      {note ? (
        <GT size={13} c={glass.soft}>
          {note}
        </GT>
      ) : null}
    </Press>
  );
}

/** How a thing you can pick looks: glass, and a bright outline once chosen. Never a fill: white fill means "tap next". */
export const pickBox = (on: boolean): ViewStyle => ({ backgroundColor: on ? glass.shade(0.62) : glass.card2, borderWidth: on ? 1.5 : 1, borderColor: on ? glass.chosenLine : glass.veil(0.24) });

/** Chips in one line that slides sideways past the edge of the screen. */
export function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -GUTTER, flexGrow: 0 }} contentContainerStyle={{ gap: 5, paddingHorizontal: GUTTER, paddingVertical: 1 }}>
      {children}
    </ScrollView>
  );
}

/**
 * The dot chart: one column of dots per day or hour, the earlier period at half strength beside
 * this one. `a` and `b` share one scale; null means still to come. Tapping a column reads its value out.
 */
export function DotChart({ a, b, aLabel, bLabel, pill, onPick, picked, rows = 14, a11y }: { a: number[]; b: (number | null)[]; aLabel: string; bLabel: string; pill?: string; onPick?: (series: "a" | "b", i: number) => void; picked?: { s: "a" | "b"; i: number } | null; rows?: number; a11y: string }) {
  const [w, setW] = useState(0);
  const n = a.length + b.length;
  const gapCols = a.length ? 2.2 : 0;
  const step = w ? Math.min(13, w / (n + gapCols)) : 0;
  const top = Math.max(1, ...a, ...b.map((x) => x ?? 0));
  const h = rows * 9 + 6;
  const bx = (a.length + gapCols) * step;
  const col = (v: number | null, i: number, x0: number, s: "a" | "b") => {
    const count = v ? Math.max(1, Math.round((v / top) * rows)) : 0;
    const on = picked?.s === s && picked.i === i;
    return (
      <G key={`${s}${i}`}>
        {Array.from({ length: count }, (_, r) => (
          <Dot key={r} cx={x0 + i * step + 3} cy={h - 4 - r * 9} r={on ? 3 : s === "b" ? 2.25 : 2} fill={glass.cream} opacity={s === "b" || on ? 1 : 0.5} />
        ))}
        {v === 0 ? <Dot cx={x0 + i * step + 3} cy={h - 4} r={1.1} fill={glass.cream} opacity={0.5} /> : null}
      </G>
    );
  };
  const aw = a.length * step;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={a11y}>
      {w ? (
        <>
          <View style={{ height: 30 }}>{pill ? <Tag style={{ position: "absolute", left: bx + 8, top: 0 }}>{pill}</Tag> : null}</View>
          <Pressable
            disabled={!onPick}
            onPress={(e) => {
              const x = e.nativeEvent.locationX;
              if (!step || !onPick) return;
              if (x < aw) onPick("a", Math.min(a.length - 1, Math.floor(x / step)));
              else if (x >= bx - step * 0.5) onPick("b", Math.min(b.length - 1, Math.max(0, Math.floor((x - bx) / step))));
            }}
          >
            <Svg width={w} height={h}>
              {a.map((v, i) => col(v, i, 0, "a"))}
              {b.map((v, i) => col(v, i, bx, "b"))}
            </Svg>
          </Pressable>
          <View style={{ height: 22, marginTop: 6 }}>
            <GT size={14} c={glass.soft} style={{ position: "absolute", left: 0 }} numberOfLines={1}>
              {aLabel}
            </GT>
            <GT size={14} style={{ position: "absolute", left: bx }} numberOfLines={1}>
              {bLabel}
            </GT>
          </View>
        </>
      ) : (
        <View style={{ height: h + 58 }} />
      )}
    </View>
  );
}

/**
 * The same dots as bars: one block per week or month across the full width, this one bright, the
 * others at half strength, the amounts over this one and the one it is compared with.
 */
export function DotBars({ vals, labels, texts, mark, rows = 11, a11y }: { vals: number[]; labels: string[]; texts: string[]; mark: number | null; rows?: number; a11y: string }) {
  const [w, setW] = useState(0);
  const n = vals.length;
  const slot = w / n;
  const cols = Math.max(1, Math.min(4, Math.floor((slot - 12) / 9)));
  const top = Math.max(1, ...vals);
  const h = rows * 9 + 6;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={a11y} style={{ height: h + 50 }}>
      {w ? (
        <>
          <Svg width={w} height={h} style={{ position: "absolute", top: 24 }}>
            {vals.map((v, i) => {
              const count = v ? Math.max(1, Math.round((v / top) * rows)) : 0;
              const x0 = i * slot + (slot - (cols - 1) * 9) / 2;
              return (
                <G key={i} opacity={i === n - 1 ? 1 : 0.5}>
                  {Array.from({ length: Math.max(1, count) * cols }, (_, d) => (
                    <Dot key={d} cx={x0 + (d % cols) * 9} cy={h - 4 - Math.floor(d / cols) * 9} r={count ? (i === n - 1 ? 2.5 : 2.2) : 1.1} fill={glass.cream} />
                  ))}
                </G>
              );
            })}
          </Svg>
          {vals.map((v, i) => {
            const count = v ? Math.max(1, Math.round((v / top) * rows)) : 0;
            return (
              <View key={i} style={{ position: "absolute", left: i * slot - 10, width: slot + 20, top: 0, height: h + 50, alignItems: "center" }} pointerEvents="none">
                {i === n - 1 || i === mark ? (
                  <GT size={13} c={i === n - 1 ? glass.cream : glass.soft} style={{ position: "absolute", top: 24 + h - 4 - count * 9 - 14 }} numberOfLines={1}>
                    {texts[i]}
                  </GT>
                ) : null}
                <GT size={12.5} c={i === n - 1 ? glass.cream : glass.soft} style={{ position: "absolute", bottom: 0 }} numberOfLines={1}>
                  {labels[i]}
                </GT>
              </View>
            );
          })}
        </>
      ) : null}
    </View>
  );
}
