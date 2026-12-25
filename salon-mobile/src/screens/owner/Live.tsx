/**
 * The owner's Live tab: only the salon floor (user, 25 Dec: "not any figures or writings").
 * Everything on it comes from real records: a stylist stands at their chair once checked in, a
 * customer sits there from Start visit until payment. When a visit starts the customer walks in
 * from the door past the front desk to the chair; when it is paid they stop at the desk and walk
 * out. Walk cycles are frames cut from video, picked from the distance walked so the steps match.
 * Tapping a chair opens a sheet that says who is in it; the money, today's checks, the cash count
 * and the list of chairs are on Earnings.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Image, type ImageSourcePropType, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandMark } from "../../components/Brand";
import { Backdrop } from "../../components/glass";
import { Round } from "../../components/parts";
import { useToast } from "../../components/Toast";
import { type Chair, liveFloor } from "../../domain/live";
import { useData } from "../../domain/store";
import { OwnerDock } from "../../nav/OwnerTabs";
import { DOCK_SPACE } from "../../nav/StaffTabs";
import { APP_MAX_WIDTH, glass, GUTTER } from "../../theme/tokens";
import { ChairSheet, chairWords, FloorSheet } from "./Chairs";
import { OwnerMenu } from "./OwnerMenu";

const PLATE = require("../../../assets/live/floor.webp");
const STYLISTS = [require("../../../assets/live/s0.webp"), require("../../../assets/live/s1.webp"), require("../../../assets/live/s2.webp")];
const STYLIST_W = [64, 73, 65];
const SEATED = [require("../../../assets/live/s3.webp"), require("../../../assets/live/s4.webp"), require("../../../assets/live/s5.webp")];
const SEATED_W = [110, 107, 107];
type Sheet = { src: ImageSourcePropType; frames: number; fw: number; fh: number; stand: number };
const SHEETS: Sheet[] = [
  { src: require("../../../assets/live/walk-dev.png"), frames: 43, fw: 70, fh: 150, stand: 16 },
  { src: require("../../../assets/live/walk-rahul.png"), frames: 29, fw: 67, fh: 150, stand: 17 },
  { src: require("../../../assets/live/walk-neha.png"), frames: 42, fw: 57, fh: 150, stand: 22 },
];
const SEAT_H = 96;
const STAND_H = 122;
const WALK_H = 120;
/** Plate units one walk cycle covers (≈1.4 m); the pace keeps the clip at its natural 24 fps. */
const CYCLE = 96;

type Pt = [number, number];
const CHAIRS: Pt[] = [
  [518, 262],
  [632, 312],
  [752, 382],
];
const FRONT: Pt[] = [
  [474, 300],
  [588, 350],
  [708, 420],
];
const DOOR: Pt = [118, 356];
const DESK: Pt = [322, 364];
const IN: Pt[] = [DOOR, [178, 416], [304, 414], DESK];
const TO: Pt[][] = [
  [DESK, [420, 380], FRONT[0]],
  [DESK, [440, 392], [540, 384], FRONT[1]],
  [DESK, [430, 386], [600, 394], FRONT[2]],
];

/** A walking route with rounded corners, sampled into points with running distance. */
function route(pts: Pt[]) {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const d1 = Math.hypot(cx - px, cy - py);
    const d2 = Math.hypot(nx - cx, ny - cy);
    const r = Math.min(34, d1 / 2, d2 / 2);
    const a: Pt = [cx - ((cx - px) / d1) * r, cy - ((cy - py) / d1) * r];
    const b: Pt = [cx + ((nx - cx) / d2) * r, cy + ((ny - cy) / d2) * r];
    out.push(a);
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      out.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * cx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * cy + u * u * b[1]]);
    }
    out.push(b);
  }
  out.push(pts[pts.length - 1]);
  const cum = [0];
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { xs: out.map((p) => p[0]), ys: out.map((p) => p[1]), cum, length: cum[cum.length - 1] };
}

type Leg = { walk: Pt[] } | { stand: number; face?: -1 | 1 };
type Trip = { id: string; sheet: number; legs: Leg[]; onDone: () => void };

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** The part of the picture shown first, in picture units: from the door to the third chair. */
const SHOW_FROM = 118;
const SHOWN = 715;

export function Live() {
  const data = useData();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const toast = useToast();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);
  const floor = useMemo(() => liveFloor(data, now), [data, now]);
  const onPlate = floor.chairs.slice(0, CHAIRS.length);

  const screen = Math.min(useWindowDimensions().width, APP_MAX_WIDTH);
  const k = screen / SHOWN;
  const w = 1000 * k;
  const pan = useRef<ScrollView>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  /** Visits still walking in: their customer isn't drawn in the chair yet. */
  const [walkingIn, setWalkingIn] = useState<Set<string>>(new Set());
  const [opened, setOpened] = useState<string | null>(null);
  const [why, setWhy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [demo, setDemo] = useState<null | { chair: number; name: string; service: string; amount: number; minutes: number; since: number; seated: boolean }>(null);

  const addTrip = (t: Omit<Trip, "onDone">, done?: () => void) =>
    setTrips((all) => [
      ...all,
      {
        ...t,
        onDone: () => {
          setTrips((x) => x.filter((y) => y.id !== t.id));
          done?.();
        },
      },
    ]);

  const walkIn = (id: string, chair: number, seed: string, onSeated: () => void) => {
    if (reduced) return onSeated();
    addTrip({ id: `in-${id}`, sheet: hash(seed) % SHEETS.length, legs: [{ walk: IN }, { stand: 1.4, face: -1 }, { walk: TO[chair] }, { stand: 0.4 }] }, onSeated);
  };
  const walkOut = (id: string, chair: number, seed: string) => {
    if (reduced) return;
    addTrip({ id: `out-${id}`, sheet: hash(seed) % SHEETS.length, legs: [{ walk: [...TO[chair]].reverse() }, { stand: 1.8, face: -1 }, { walk: [...IN].reverse() }] });
  };

  // Watch the real records: a visit that opens walks in, a visit that gets paid walks out.
  const prev = useRef<Map<string, string> | null>(null);
  useEffect(() => {
    const cur = new Map<string, string>();
    onPlate.forEach((c) => c.visit && cur.set(c.staff.id, c.visit.id));
    const before = prev.current;
    prev.current = cur;
    if (!before) return;
    onPlate.forEach((c, i) => {
      const was = before.get(c.staff.id);
      const is = cur.get(c.staff.id);
      if (was && was !== is) {
        const v = data.visits.find((x) => x.id === was);
        if (v?.status === "PAID") walkOut(was, i, v.customerId);
      }
      if (is && is !== was) {
        setWalkingIn((s) => new Set(s).add(is));
        walkIn(is, i, c.visit!.customerId, () =>
          setWalkingIn((s) => {
            const n = new Set(s);
            n.delete(is);
            return n;
          }),
        );
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  /** Demo data only: plays one visit through a free chair so the owner can see the floor move. */
  const playDemo = () => {
    if (demo || trips.length) return;
    const i = onPlate.findIndex((c) => c.state === "free");
    if (i < 0) return toast("No chair is free with a stylist in right now; try again when one is");
    const d = { chair: i, name: "Dev Arora", service: "Beard trim", amount: 150, minutes: 15, since: Date.now(), seated: false };
    setDemo(d);
    walkIn("demo", i, "dev", () => {
      setDemo({ ...d, seated: true, since: Date.now() });
      setTimeout(() => {
        setDemo(null);
        walkOut("demo", i, "dev");
      }, 6000);
    });
  };

  const chairsView = floor.chairs.map((c, i) => (demo && demo.chair === i && c.state === "free" ? demoChair(c, demo) : c));
  /** The salon's lights are down when it is closed or no one has come in. */
  const dark = floor.closed || floor.chairs.every((c) => c.state === "notIn" || c.state === "off");
  const seen = chairsView.find((c) => c.staff.id === opened) ?? null;
  const spoken = dark ? "Salon floor: no one is in" : `Salon floor: ${chairsView.map((c, i) => `chair ${i + 1}, ${chairWords(c).title}`).join("; ")}`;

  return (
    <Backdrop>
      <View style={{ flex: 1, paddingBottom: insets.bottom + DOCK_SPACE }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: insets.top + 8, paddingHorizontal: GUTTER, minHeight: 44 }}>
          <BrandMark size={42} />
          <Round icon="menu" label="Owner menu" onPress={() => setMenu(true)} />
        </View>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <ScrollView ref={pan} horizontal bounces={false} showsHorizontalScrollIndicator={false} onLayout={() => pan.current?.scrollTo({ x: SHOW_FROM * k, animated: false })} style={{ flexGrow: 0 }} accessibilityLabel={spoken}>
            <View style={{ width: w, height: w * 0.565 }}>
              <Pressable disabled={!dark} onPress={() => setWhy(true)} accessibilityRole={dark ? "button" : "image"} accessibilityLabel={spoken}>
                <Image source={PLATE} style={{ width: w, height: w * 0.565 }} />
                {dark ? <Image source={PLATE} tintColor={glass.scrim} style={{ position: "absolute", width: w, height: w * 0.565, opacity: 0.5 }} /> : null}
              </Pressable>
              {onPlate.map((c, i) => {
                const [x, y] = CHAIRS[i];
                const showStylist = c.state === "busy" || c.state === "free";
                const v = chairsView[i];
                const seated = (v.state === "busy" && !(c.visit && walkingIn.has(c.visit.id))) || (demo?.chair === i && demo.seated);
                return (
                  <View key={c.staff.id} pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: w, height: w * 0.565, zIndex: y }}>
                    {seated ? <Sprite src={SEATED[hash(v.visit?.customerId ?? "dev") % SEATED.length]} srcW={SEATED_W[hash(v.visit?.customerId ?? "dev") % SEATED.length]} x={x + 6} y={y} h={SEAT_H} k={k} flip /> : null}
                    {showStylist ? <Sprite src={STYLISTS[i % 3]} srcW={STYLIST_W[i % 3]} x={x - 44} y={y + 20} h={STAND_H} k={k} flip breathe={!reduced} /> : null}
                  </View>
                );
              })}
              {trips.map((t) => (
                <Walker key={t.id} trip={t} k={k} />
              ))}
              {dark
                ? null
                : onPlate.map((c, i) => (
                    <Pressable
                      key={c.staff.id}
                      onPress={() => setOpened(c.staff.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Chair ${i + 1}: ${chairWords(chairsView[i]).title}. ${chairWords(chairsView[i]).sub}`}
                      style={{ position: "absolute", left: (CHAIRS[i][0] - 78) * k, top: (CHAIRS[i][1] - 116) * k, width: 126 * k, height: 150 * k, zIndex: 900 }}
                    />
                  ))}
            </View>
          </ScrollView>
        </View>
      </View>
      <OwnerDock />
      <ChairSheet chair={seen} n={floor.chairs.findIndex((c) => c.staff.id === opened) + 1} onClose={() => setOpened(null)} />
      <FloorSheet open={why} floor={floor} onClose={() => setWhy(false)} />
      <OwnerMenu open={menu} onClose={() => setMenu(false)} demo={data.demo} onWatch={playDemo} />
    </Backdrop>
  );
}

function demoChair(c: Chair, d: { name: string; service: string; amount: number; minutes: number; since: number; seated: boolean }): Chair {
  if (!d.seated) return c;
  return { ...c, state: "busy", customerName: d.name, services: d.service, amount: d.amount, minutesTotal: d.minutes, minutesDone: Math.min(d.minutes, ((Date.now() - d.since) / 6000) * d.minutes) };
}

function Sprite({ src, srcW, x, y, h, k, flip, breathe }: { src: ImageSourcePropType; srcW: number; x: number; y: number; h: number; k: number; flip?: boolean; breathe?: boolean }) {
  const b = useSharedValue(0);
  useEffect(() => {
    if (breathe) b.value = withRepeat(withSequence(withTiming(1, { duration: 1750, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1750, easing: Easing.inOut(Easing.sin) })), -1, false);
  }, [b, breathe]);
  const height = h * k;
  const width = (srcW / 180) * height;
  const s = useAnimatedStyle(() => ({ transform: [{ translateY: height / 2 }, { scaleY: 1 + 0.008 * b.value }, { translateY: -height / 2 }, { scaleX: flip ? -1 : 1 }] }));
  return (
    <Animated.View style={[{ position: "absolute", left: x * k - width / 2, top: y * k - height, width, height }, s]}>
      <Image source={src} style={{ width, height }} />
    </Animated.View>
  );
}

/** One customer on a trip: walks each leg at a natural pace, pauses where told, then goes. */
function Walker({ trip, k }: { trip: Trip; k: number }) {
  const sheet = SHEETS[trip.sheet];
  const parts = useMemo(() => {
    const walks = trip.legs.flatMap((l) => ("walk" in l ? [l.walk] : []));
    const pts: Pt[] = walks.flatMap((w, i) => (i ? w.slice(1) : w));
    return route(pts);
  }, [trip]);
  const d = useSharedValue(0);
  const face = useSharedValue(0);
  const op = useSharedValue(0);
  useEffect(() => {
    const speed = (CYCLE * 24) / sheet.frames;
    const steps: number[] = [];
    let walked = 0;
    let t = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const leg of trip.legs) {
      if ("walk" in leg) {
        const L = route(leg.walk).length;
        const ms = (L / speed + 0.45) * 1000;
        walked += L;
        steps.push(withTiming(walked, { duration: ms, easing: Easing.inOut(Easing.sin) }));
        const startAt = t;
        timers.push(setTimeout(() => (face.value = 0), startAt));
        t += ms;
      } else {
        const ms = leg.stand * 1000;
        steps.push(withDelay(ms, withTiming(walked, { duration: 1 })));
        const startAt = t;
        timers.push(
          setTimeout(() => {
            if (leg.face) face.value = leg.face;
          }, startAt),
        );
        t += ms;
      }
    }
    d.value = withSequence(...(steps as [number]));
    op.value = withSequence(withTiming(1, { duration: 400 }), withDelay(Math.max(0, t - 800), withTiming(0, { duration: 400 })));
    timers.push(setTimeout(trip.onDone, t + 50));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const height = WALK_H * k;
  const fw = (sheet.fw / sheet.fh) * height;
  const { xs, ys, cum, length } = parts;
  const frames = sheet.frames;
  const box = useAnimatedStyle(() => {
    const s = Math.max(0, Math.min(length, d.value));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const u = (s - cum[i - 1]) / seg;
    const x = xs[i - 1] + (xs[i] - xs[i - 1]) * u;
    const y = ys[i - 1] + (ys[i] - ys[i - 1]) * u;
    const dir = face.value !== 0 ? face.value : xs[i] - xs[i - 1] < 0 ? -1 : 1;
    return { left: x * k - fw / 2, top: y * k - height, zIndex: Math.round(y), opacity: op.value, transform: [{ scaleX: dir }] };
  });
  const strip = useAnimatedStyle(() => {
    const walking = face.value === 0;
    const f = walking ? Math.floor(((d.value / CYCLE) % 1) * frames) : sheet.stand;
    return { transform: [{ translateX: -f * fw }] };
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", width: fw, height, overflow: "hidden" }, box]}>
      <Animated.View style={[{ width: fw * frames, height }, strip]}>
        <Image source={sheet.src} style={{ width: fw * frames, height }} />
      </Animated.View>
    </Animated.View>
  );
}
