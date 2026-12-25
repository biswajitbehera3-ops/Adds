import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import config from "../src/config/salon";
import * as K from "../src/domain/checks";
import * as C from "../src/domain/customers";
import * as E from "../src/domain/engine";
import * as H from "../src/domain/history";
import { guessType } from "../src/domain/rules";
import { emptyData, type Data } from "../src/domain/types";

const SECRET = { salt: "x", hash: "y" };
// Wednesday 14 Oct 2026, 11:30 IST.
const NOW = new Date("2026-10-14T06:00:00.000Z");
beforeEach(() => vi.useFakeTimers({ now: NOW, toFake: ["Date"] }));
afterEach(() => {
  vi.useRealTimers();
  K.applyCatalog(emptyData());
});
const day = (n: number) => new Date(NOW.getTime() + n * 86400000);

function setup() {
  let data: Data = { ...emptyData(), owner: { secret: SECRET } };
  const run = <T,>(op: { data: Data; result: T }) => {
    data = op.data;
    K.applyCatalog(data);
    return op.result;
  };
  const imran = run(E.addStaff(data, { name: "Imran Khan", phone: "9811100001", chair: "Chair 1", secret: SECRET }));
  const asha = run(E.createCustomer(data, { phone: "9876543210", name: "Asha Rao", consent: true, marketing: true, takenBy: imran.id }, NOW));
  const visit = (n: number, serviceIds: string[], addOnIds: string[] = [], customerId = asha.id) => {
    const v = run(E.startVisit(data, { customerId, serviceIds, addOnIds, staffId: imran.id }, day(n)));
    return run(E.checkoutVisit(data, { visitId: v.id, walletAmount: 0, paymentMethod: "UPI" }, day(n))).visit;
  };
  return { get data() { return data; }, run, imran, asha, visit };
}
const price = (id: string) => [...config.services, ...config.addOns].find((s) => s.id === id)!.price;

describe("a bill keeps its own prices (4.20)", () => {
  it("saves each line at payment and never changes it when the price list changes", () => {
    const s = setup();
    const before = price("haircut");
    const v = s.visit(0, ["haircut"], ["head-massage"]);
    expect(v.lines).toEqual([
      { id: "haircut", kind: "service", name: "Haircut", price: before, type: "Hair" },
      { id: "head-massage", kind: "addon", name: "Head massage", price: price("head-massage"), type: "Spa" },
    ]);
    const old = config.services.find((x) => x.id === "haircut")!;
    s.run(K.saveService(s.data, { id: "haircut", name: "Hair cut & style", price: before + 50, minutes: old.minutes, cycleDays: old.cycleDays }));
    const last = H.customerHistory(s.data, s.asha.id, NOW).last!;
    expect(last.lines[0]).toMatchObject({ name: "Haircut", price: before, priceNow: before + 50 });
    expect(E.billLines(s.data.visits[0]).reduce((n, l) => n + l.price, 0)).toBe(v.total);
    const bill = C.billOf(s.data, v.id)!;
    expect(bill.items.map((l) => l.name)).toEqual(["Haircut", "Head massage"]);
    expect(bill.exact).toBe(true);
    expect(E.receiptMessage(s.data, v.id).message).toContain(`Haircut ₹${before}`);
    expect(E.customerDataExport(s.data, s.asha.id, NOW).result).toContain("Haircut, Head massage");
  });

  it("reads a bill made before lines were kept: one line cost the total, several say so when prices moved", () => {
    const s = setup();
    s.visit(0, ["haircut"]);
    s.visit(1, ["haircut", "beard"]);
    const old = s.data.visits.map(({ lines, ...v }) => (expect(lines!.length).toBeGreaterThan(0), v));
    const paidFor = old[0].total;
    s.run({ data: { ...s.data, visits: old }, result: null });
    expect(H.customerHistory(s.data, s.asha.id, day(2)).visits.map((v) => v.exact)).toEqual([true, true]);
    const cut = config.services.find((x) => x.id === "haircut")!;
    s.run(K.saveService(s.data, { id: "haircut", name: cut.name, price: cut.price + 50, minutes: cut.minutes, cycleDays: cut.cycleDays }));
    const [two, one] = H.customerHistory(s.data, s.asha.id, day(2)).visits;
    expect(one).toMatchObject({ exact: true, lines: [{ price: paidFor, priceNow: paidFor + 50 }] });
    expect(two.exact).toBe(false);
    expect(two.lines.every((l) => l.priceNow === null)).toBe(true);
    expect(C.billOf(s.data, old[0].id)!.exact).toBe(true);
    expect(C.billOf(s.data, old[1].id)!.exact).toBe(false);
  });

  it("adds up what a customer earned by referring from the wallet, not from today's setting", () => {
    const s = setup();
    const friend = s.run(E.createCustomer(s.data, { name: "Friend Two", phone: "9811122233", consent: true, referredBy: s.asha.referralCode, referralVerified: true } as never, NOW)) as { id: string };
    expect(C.referralEarnings(s.data, s.asha.id)).toEqual({ total: 0, byFriend: {} });
    const v = s.visit(3, ["haircut"], [], friend.id);
    const reward = config.referral.referrerReward;
    expect(C.referralEarnings(s.data, s.asha.id)).toEqual({ total: reward, byFriend: { [friend.id]: reward } });
    // The friend's own welcome reward is not something they earned by referring.
    expect(C.referralEarnings(s.data, friend.id)).toEqual({ total: 0, byFriend: {} });
    s.run(E.voidVisit(s.data, { visitId: v.id, reason: "test", by: "owner" }, day(3)));
    expect(C.referralEarnings(s.data, s.asha.id).total).toBe(0);
  });
});

describe("what kind of service it is", () => {
  it("guesses from the name and keeps the owner's choice", () => {
    expect(["Haircut", "Gold facial", "Beard trim", "Hair colour", "Back massage", "Pedicure", "Bridal make-up", "Hair spa", "Tattoo"].map(guessType)).toEqual(["Hair", "Skin", "Beard", "Colour", "Spa", "Nails", "Make-up", "Hair", "Other"]);
    const s = setup();
    const cut = config.services.find((x) => x.id === "haircut")!;
    s.run(K.saveService(s.data, { id: "haircut", name: cut.name, price: cut.price, minutes: cut.minutes, cycleDays: cut.cycleDays, type: "Beard" }));
    expect(s.visit(0, ["haircut"]).lines![0].type).toBe("Beard");
    expect(() => K.saveService(s.data, { name: "New", price: 10, minutes: 10, cycleDays: 10, type: "Magic" as never })).toThrow("kind of service");
  });
});

describe("customer history", () => {
  it("shows the last visit, the usual services and same as last time", () => {
    const s = setup();
    s.visit(0, ["haircut"]);
    s.visit(30, ["haircut", "beard"]);
    s.visit(60, ["haircut"], ["head-massage"]);
    const h = H.customerHistory(s.data, s.asha.id, day(70));
    expect(h.visits).toHaveLength(3);
    expect(h.last).toMatchObject({ daysAgo: 10, stylist: "Imran Khan", exact: true });
    expect(h.usual[0]).toMatchObject({ name: "Haircut", count: 3 });
    expect(h.types).toEqual(["Hair", "Beard", "Spa"]);
    expect(H.sameAsLast(s.data, s.asha.id)).toEqual({ serviceIds: ["haircut"], addOnIds: ["head-massage"], gone: 0 });
    s.run(K.setOffered(s.data, { id: "head-massage", offered: false }));
    expect(H.sameAsLast(s.data, s.asha.id)).toEqual({ serviceIds: ["haircut"], addOnIds: [], gone: 1 });
    s.run(K.setOffered(s.data, { id: "haircut", offered: false }));
    expect(H.sameAsLast(s.data, s.asha.id)).toBeNull();
  });

  it("leaves out cancelled and open bills", () => {
    const s = setup();
    const v = s.visit(0, ["haircut"]);
    s.run(E.voidVisit(s.data, { visitId: v.id, by: "owner", reason: "Wrong service" }, day(0)));
    expect(H.customerHistory(s.data, s.asha.id, NOW).last).toBeNull();
    expect(H.sameAsLast(s.data, s.asha.id)).toBeNull();
  });
});

describe("suggest today", () => {
  const kinds = (s: ReturnType<typeof setup>, n: number, serviceIds: string[] = []) => H.suggestToday(s.data, s.asha.id, { serviceIds, addOnIds: [] }, day(n)).map((x) => x.kind);

  it("puts a due service first and never gives more than two", () => {
    const s = setup();
    s.visit(0, ["haircut"]);
    const ideas = H.suggestToday(s.data, s.asha.id, { serviceIds: [], addOnIds: [] }, day(200));
    expect(ideas).toHaveLength(2);
    expect(ideas[0]).toMatchObject({ kind: "due", title: "Haircut is due", why: "Last one 200 days ago", price: price("haircut"), add: { serviceId: "haircut" } });
    expect(ideas[1].kind).toBe("addon");
  });

  it("does not repeat what is already picked", () => {
    const s = setup();
    s.visit(0, ["haircut"]);
    expect(H.suggestToday(s.data, s.asha.id, { serviceIds: ["haircut"], addOnIds: [] }, day(200)).some((x) => x.kind === "due")).toBe(false);
  });

  it("offers something new of the same kind only after three visits", () => {
    const s = setup();
    for (const a of config.addOns) s.run(K.setOffered(s.data, { id: a.id, offered: false }));
    s.visit(0, ["haircut"]);
    s.visit(1, ["haircut"]);
    expect(kinds(s, 2)).not.toContain("new");
    s.visit(3, ["haircut"]);
    expect(kinds(s, 4)[0]).toBe("new");
  });

  it("mentions wallet money and telling a friend, and stays quiet when the owner switches it off", () => {
    const s = setup();
    for (const a of config.addOns) s.run(K.setOffered(s.data, { id: a.id, offered: false }));
    s.visit(0, ["haircut"]);
    s.run(E.topUp(s.data, { customerId: s.asha.id, amount: 1000, method: "UPI" }, day(0)));
    expect(kinds(s, 1)).toEqual(["wallet", "refer"]);
    s.run(K.saveCheckSettings(s.data, { ...E.checkSettings(s.data), suggest: false }));
    expect(kinds(s, 1)).toEqual([]);
  });

  it("says nothing about a deleted customer", () => {
    const s = setup();
    s.visit(0, ["haircut"]);
    const gone = { ...s.data, customers: s.data.customers.map((c) => ({ ...c, deletedAt: NOW.toISOString() })) };
    expect(H.suggestToday(gone, s.asha.id, { serviceIds: [], addOnIds: [] }, day(200))).toEqual([]);
  });
});

describe("a backup file can't smuggle in a false bill", () => {
  const tamper = (change: (d: Data) => void) => {
    const s = setup();
    s.visit(0, ["haircut"]);
    const file = JSON.parse(K.exportBackup(s.data, NOW).text);
    change(file.data);
    return () => K.readBackup(JSON.stringify(file), NOW);
  };
  it("keeps good lines", () => {
    expect(tamper(() => {})().visits[0].lines).toHaveLength(1);
  });
  it("refuses lines that don't add up, unknown types, bad ids, junk and wrong settings", () => {
    expect(tamper((d) => (d.visits[0].lines![0].price += 100))).toThrow("don't match its total");
    expect(tamper((d) => (d.visits[0].lines![0].type = "Free" as never))).toThrow("don't match");
    expect(tamper((d) => (d.visits[0].lines![0].id = "../x"))).toThrow("don't match");
    expect(tamper((d) => (d.visits[0].lines = "x" as never))).toThrow("don't match");
    expect(tamper((d) => (d.visits[0].lines = null as never))).toThrow("don't match");
    expect(tamper((d) => (d.visits[0].lines![0] = null as never))).toThrow();
    expect(tamper((d) => (d.checks = { ...E.checkSettings(d), suggest: "yes" as never }))).toThrow("check limits");
    expect(tamper((d) => (d.catalog = { ...K.catalogOf(d), services: K.catalogOf(d).services.map((x) => ({ ...x, type: "Free" as never })) }))).toThrow("type");
  });
});
