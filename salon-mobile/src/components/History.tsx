/**
 * What a customer had before (BUILD-SPEC 4.20): the red "last visit" card with each service, its
 * type and the price paid, the lines of any old bill, and what they usually have. Used at the
 * counter when they walk in and on their profile.
 */
import { View } from "react-native";
import type { HistoryLine, HistoryVisit } from "../domain/history";
import type { BillLine, Visit } from "../domain/types";
import { inr, shortDate } from "../format";
import { glass } from "../theme/tokens";
import { GT } from "./glass";
import { BigCard, Tag } from "./parts";

export const daysAgo = (n: number) => (n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`);
export const payWords = (v: Visit) => {
  const by = v.paymentMethod === "UPI" ? "UPI" : v.paymentMethod === "CARD" ? "Card" : "Cash";
  return v.walletPaid === v.total && v.total > 0 ? "Wallet" : v.walletPaid ? `Wallet + ${by}` : by;
};

/** "Haircut · Hair …… ₹300", one line each. `max` folds the rest into "+2 more". */
export function BillLines({ lines, max = 99, size = 15, struck }: { lines: (BillLine | HistoryLine)[]; max?: number; size?: number; struck?: boolean }) {
  const shown = lines.length > max ? lines.slice(0, max - 1) : lines;
  const more = lines.length - shown.length;
  return (
    <View style={{ gap: 3 }}>
      {shown.map((l, i) => {
        const now = "priceNow" in l ? l.priceNow : null;
        return (
          <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 10 }} accessible accessibilityLabel={`${l.name}, ${l.type}, ${inr(l.price)}${now ? `, now ${inr(now)}` : ""}`}>
            <GT size={size} numberOfLines={1} style={[{ flexShrink: 1 }, struck ? { textDecorationLine: "line-through" } : null]}>
              {l.name}
              <GT size={size - 1.5} c={glass.soft}>{`  ${l.type}`}</GT>
            </GT>
            <GT size={size} style={{ fontVariant: ["tabular-nums"] }}>
              {inr(l.price)}
              {now ? <GT size={size - 1.5} c={glass.soft}>{`  now ${inr(now)}`}</GT> : null}
            </GT>
          </View>
        );
      })}
      {more ? (
        <GT size={size - 1} c={glass.soft}>
          +{more} more
        </GT>
      ) : null}
    </View>
  );
}

type RailProps = Partial<React.ComponentProps<typeof BigCard>>;

export function LastVisitCard({ last, tone = "hot", ...card }: { last: HistoryVisit } & RailProps) {
  return (
    <BigCard
      {...card}
      tone={tone}
      icon="counter"
      label={`Last visit ${daysAgo(last.daysAgo)}`}
      note={`${shortDate(last.at)} with ${last.stylist.split(" ")[0]} · paid by ${payWords(last.visit).replace("Card", "card").replace("Cash", "cash").replace("Wallet", "wallet")}`}
      amount={last.visit.total}
      a11y={`Last visit ${daysAgo(last.daysAgo)} with ${last.stylist}: ${last.lines.map((l) => `${l.name} ${inr(l.price)}`).join(", ")}. ${card.onPress ? "Open the bill" : ""}`}
    >
      <View style={{ marginTop: 10, gap: 4 }}>
        <BillLines lines={last.lines} max={4} />
        {last.exact ? null : (
          <GT size={13} c={glass.soft}>
            Old bill: line prices are today's.
          </GT>
        )}
      </View>
    </BigCard>
  );
}

/** The services they come for, most often first. */
export function Usual({ usual }: { usual: { name: string; count: number }[] }) {
  if (!usual.length) return null;
  return (
    <View style={{ gap: 7 }}>
      <GT size={14} c={glass.soft}>
        Usually has
      </GT>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {usual.map((u) => (
          <Tag key={u.name}>{`${u.name} ×${u.count}`}</Tag>
        ))}
      </View>
    </View>
  );
}
