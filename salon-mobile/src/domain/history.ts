/**
 * What a customer has had before, and what to suggest today (BUILD-SPEC 4.20). Pure functions over
 * Data. Suggestions follow fixed rules from the customer's own visits: no AI, no guessing.
 */
import config, { type AddOn, type Service } from "../config/salon";
import * as E from "./engine";
import { istDate, typeOf, upsellsForServices } from "./rules";
import { type BillLine, type Data, SERVICE_TYPES, type ServiceType, type Visit } from "./types";

const DAY = 86400000;
const at = (v: Visit) => v.paidAt ?? v.createdAt;

export type HistoryLine = BillLine & {
  /** What the same thing costs now, when that is different and it is still offered. */
  priceNow: number | null;
  offered: boolean;
};
export type HistoryVisit = { visit: Visit; at: string; daysAgo: number; stylist: string; lines: HistoryLine[]; /** False when a bill from before prices were kept doesn't add up at today's prices: its line prices are today's. */ exact: boolean };

const daysBetween = (iso: string, now: Date) => Math.max(0, Math.round((Date.parse(istDate(now)) - Date.parse(istDate(new Date(iso)))) / DAY));

function lineNow(l: BillLine, exact: boolean): HistoryLine {
  const item: Service | AddOn | undefined = l.kind === "service" ? config.services.find((s) => s.id === l.id) : l.kind === "addon" ? config.addOns.find((a) => a.id === l.id) : undefined;
  const offered = !!item && item.active !== false;
  return { ...l, offered, priceNow: exact && offered && item.price !== l.price ? item.price : null };
}

/** Every paid visit, newest first, with what was used and what it cost then; plus the usual services. */
export function customerHistory(data: Data, customerId: string, now = new Date()) {
  const visits: HistoryVisit[] = data.visits
    .filter((v) => v.customerId === customerId && v.status === "PAID")
    .sort((a, b) => at(b).localeCompare(at(a)))
    .map((visit) => {
      const exact = E.linesExact(visit);
      return { visit, at: at(visit), daysAgo: daysBetween(at(visit), now), stylist: data.staff.find((s) => s.id === visit.staffId)?.name ?? "Staff", lines: E.billLines(visit).map((l) => lineNow(l, exact)), exact };
    });
  const n = new Map<string, { name: string; type: ServiceType; count: number }>();
  for (const v of visits)
    for (const l of v.lines) {
      if (l.kind !== "service") continue;
      const key = l.id ?? l.name;
      // The newest name wins: visits are newest first.
      const u = n.get(key) ?? { name: l.name, type: l.type, count: 0 };
      n.set(key, { ...u, count: u.count + 1 });
    }
  const usual = [...n.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  return {
    visits,
    last: visits[0] ?? null,
    usual: usual.slice(0, 3),
    types: SERVICE_TYPES.filter((t) => visits.some((v) => v.lines.some((l) => l.type === t))),
    firstAt: visits[visits.length - 1]?.at ?? null,
  };
}

/** The last visit's services that are still offered, ready to start at today's prices. */
export function sameAsLast(data: Data, customerId: string) {
  const last = data.visits.filter((v) => v.customerId === customerId && v.status === "PAID").sort((a, b) => at(b).localeCompare(at(a)))[0];
  if (!last) return null;
  const keep = <T extends Service | AddOn>(ids: string[], list: T[]) => ids.filter((id) => list.some((x) => x.id === id && x.active !== false));
  const serviceIds = keep(last.serviceIds, config.services);
  if (!serviceIds.length) return null;
  const addOnIds = keep(last.addOnIds, config.addOns);
  const gone = [...last.serviceIds.filter((id) => !serviceIds.includes(id)), ...last.addOnIds.filter((id) => !addOnIds.includes(id))].length;
  return { serviceIds, addOnIds, gone };
}

export type Suggestion = {
  kind: "due" | "addon" | "new" | "wallet" | "refer";
  title: string;
  why: string;
  price: number | null;
  /** What tapping it adds to the visit; null when it is only something to say. */
  add: { serviceId?: string; addOnId?: string } | null;
};

const MAX = 2;

/**
 * At most two ideas for today, best first: a service that is due, an add-on that goes with today's
 * service, a service of the kind they like but have never tried (after 3 visits), wallet money to
 * use, and telling a friend. One of each kind at most. Off when the owner switched them off.
 */
export function suggestToday(data: Data, customerId: string, pick: { serviceIds: string[]; addOnIds: string[] }, now = new Date()): Suggestion[] {
  if (!E.checkSettings(data).suggest) return [];
  const customer = data.customers.find((c) => c.id === customerId && !c.deletedAt);
  if (!customer) return [];
  const { visits, usual, last } = customerHistory(data, customerId, now);
  const out: Suggestion[] = [];
  const times = new Map<string, number>();
  for (const v of visits) for (const id of [...v.visit.serviceIds, ...v.visit.addOnIds]) times.set(id, (times.get(id) ?? 0) + 1);
  const offered = <T extends Service | AddOn>(xs: T[]) => xs.filter((x) => x.active !== false);

  const due = E.serviceDueDates(data, customerId)
    .filter((d) => d.dueAt <= now && !pick.serviceIds.includes(d.serviceId) && offered(config.services).some((s) => s.id === d.serviceId))
    .sort((a, b) => (times.get(b.serviceId) ?? 0) - (times.get(a.serviceId) ?? 0) || b.dueAt.getTime() - a.dueAt.getTime())[0];
  if (due) {
    const s = config.services.find((x) => x.id === due.serviceId)!;
    out.push({ kind: "due", title: `${s.name} is due`, why: `Last one ${daysBetween(due.lastVisit.toISOString(), now)} days ago`, price: s.price, add: { serviceId: s.id } });
  }

  const base = pick.serviceIds.length ? pick.serviceIds : due ? [due.serviceId] : (last?.visit.serviceIds ?? []);
  const addOn = offered(upsellsForServices(base, pick.addOnIds)).sort((a, b) => (times.get(b.id) ?? 0) - (times.get(a.id) ?? 0))[0];
  if (addOn) {
    const goes = config.services.find((s) => base.includes(s.id) && addOn.suggestWith.includes(s.id));
    out.push({ kind: "addon", title: addOn.name, why: `Goes with the ${goes?.name.toLowerCase() ?? "service"}`, price: addOn.price, add: { addOnId: addOn.id } });
  }

  if (visits.length >= 3 && usual[0]) {
    const fresh = offered(config.services)
      .filter((s) => typeOf(s) === usual[0].type && !times.has(s.id) && !pick.serviceIds.includes(s.id))
      .sort((a, b) => a.price - b.price)[0];
    if (fresh) out.push({ kind: "new", title: fresh.name, why: `Never tried it; usually has ${usual[0].name.toLowerCase()}`, price: fresh.price, add: { serviceId: fresh.id } });
  }

  if (customer.walletBalance > 0) out.push({ kind: "wallet", title: `₹${customer.walletBalance.toLocaleString("en-IN")} in their wallet`, why: "Can pay for today", price: null, add: null });

  const reward = config.referral.referrerReward;
  if (visits.length && reward > 0 && !data.customers.some((c) => c.referredById === customerId)) out.push({ kind: "refer", title: "Tell a friend", why: `They get ₹${reward} when the friend first pays`, price: null, add: null });

  return out.slice(0, MAX);
}
