/**
 * A customer's profile (BUILD-SPEC 4.11, 4.17, 4.20): the last visit with each service and the
 * price paid, the wallet, Call / WhatsApp / Book, what they usually have, when each service is due,
 * every visit with its services (filter by type), referral code, and their privacy choices.
 * Cancelling a bill and deleting the customer stay with the owner; a stylist sees a note instead.
 */
import * as Clipboard from "expo-clipboard";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookSheet } from "../components/BookSheet";
import { Backdrop, GhostButton, GlassCard, GlassSwitch, GoldButton, GT } from "../components/glass";
import { BillLines, LastVisitCard, payWords, Usual } from "../components/History";
import { Icon, type IconName } from "../components/Icon";
import { BigCard, CardRail, Chip, ChipRow, Counts, Knob, Line, Tag, Title, TopBar } from "../components/parts";
import { Press } from "../components/Press";
import { useToast } from "../components/Toast";
import { TopUpSheet } from "../components/TopUpSheet";
import * as C from "../domain/calendar";
import * as E from "../domain/engine";
import { UserError } from "../domain/errors";
import { customerHistory } from "../domain/history";
import { istDate } from "../domain/rules";
import { commit, useData, useSession } from "../domain/store";
import type { PaymentMethod, ServiceType, WalletTx } from "../domain/types";
import { formatPhone, inr, maskPhone, relativeDays, shortDate } from "../format";
import { useNav } from "../nav/Navigator";
import { glass, GUTTER } from "../theme/tokens";

const TX_LABEL: Record<WalletTx["type"], string> = { TOPUP: "Top-up", BONUS: "Top-up bonus", SPEND: "Paid for visit", REFERRAL_REWARD: "Referral reward", REFUND: "Refund (visit voided)", REFERRAL_REVERSAL: "Referral reward reversed", CASHOUT: "Refunded (wallet closed)", WRITE_OFF: "Bonus credit cancelled" };

export function Profile({ id }: { id: string }) {
  const data = useData();
  const nav = useNav();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<"visits" | "wallet">("visits");
  const [kind, setKind] = useState<ServiceType | null>(null);
  const [topUp, setTopUp] = useState(false);
  const [book, setBook] = useState(false);
  const isOwner = useSession()?.role === "owner";
  const p = useMemo(() => {
    try {
      return E.getProfile(data, id);
    } catch {
      return null;
    }
  }, [data, id]);
  const dir = useMemo(() => E.customerDirectory(data).rows.find((r) => r.id === id) ?? null, [data, id]);
  const past = useMemo(() => customerHistory(data, id), [data, id]);
  const now = new Date();
  const next = useMemo(() => {
    const appt = data.appointments.filter((a) => a.customerId === id && a.status === "BOOKED" && Date.parse(a.at) > now.getTime()).sort((a, b) => a.at.localeCompare(b.at))[0];
    return appt ? (E.appointmentsOn(data, istDate(new Date(appt.at))).find((x) => x.id === appt.id) ?? null) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, id]);

  if (!p) {
    return (
      <Backdrop>
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: GUTTER, gap: 14 }}>
          <TopBar back="Back" onBack={nav.pop} />
          <GT size={18}>This customer is no longer on this device.</GT>
        </View>
      </Backdrop>
    );
  }
  const tag = dir?.tag === "regular" ? "Regular" : dir?.tag === "lapsed" ? `Not seen ${dir.daysSinceLast} days` : dir?.tag === "new" ? "New" : null;
  const since = new Date(p.createdAt);
  const nextDue = p.nextDue;
  const overdue = nextDue && nextDue.dueAt <= now;

  return (
    <Backdrop>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 48, gap: 14 }} showsVerticalScrollIndicator={false}>
        <TopBar back="Back" onBack={nav.pop} />
        <Title sub={`${isOwner ? formatPhone(p.phone) : maskPhone(p.phone)} · since ${C.MONTHS[since.getMonth()].slice(0, 3)} ${since.getFullYear()}`} right={tag ? <Tag>{tag}</Tag> : undefined}>
          {p.name}
        </Title>

        <CardRail>
          {past.last ? <LastVisitCard last={past.last} onPress={() => nav.push({ name: "bill", visitId: past.last!.visit.id })} /> : null}
          <BigCard tone="money" icon="wallet" label="Wallet" note={isOwner ? "Money and bonus credit they can spend here" : "Only the owner adds money"} amount={p.walletBalance} button={isOwner ? "Top up" : undefined} onButton={() => setTopUp(true)} />
        </CardRail>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <Action icon="phone" label="Call" onPress={() => Linking.openURL(`tel:${p.phone}`)} />
          <Action icon="chat" label="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/91${p.phone}`)} />
          <Action icon="calendar" label="Book" onPress={() => setBook(true)} />
        </View>

        <Counts
          size={30}
          items={[
            { n: inr(p.lifetimeSpend), label: "Spent" },
            { n: dir?.visits ?? 0, label: "Visits" },
            { n: nextDue ? shortDate(nextDue.dueAt) : "None", label: overdue ? "Overdue" : "Next due" },
          ]}
        />
        <Usual usual={past.usual} />
        <Line />

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <GT size={17}>Next booking</GT>
            <GT size={14} c={glass.soft}>
              {next ? `${C.shortDay(istDate(new Date(next.at)))}, ${C.clock(next.time).time} ${C.clock(next.time).ampm} · ${next.serviceNames.join(" + ")} · ${next.stylistName?.split(" ")[0] ?? "anyone free"}` : "No booking yet"}
            </GT>
          </View>
          {next ? null : <Chip label="+ Book" on={false} onPress={() => setBook(true)} a11y="Book a visit" />}
        </View>
        <Line />

        {p.serviceDues.length > 1 ? (
          <View style={{ gap: 5 }}>
            <GT size={17}>Due back</GT>
            {p.serviceDues.map((d) => (
              <View key={d.serviceId} style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
                <GT size={15}>{d.serviceName}</GT>
                <GT size={15} c={d.dueAt <= now ? glass.cream : glass.soft} w={d.dueAt <= now ? "bold" : "medium"}>
                  {d.dueAt <= now ? `▲ overdue since ${shortDate(d.dueAt)}` : shortDate(d.dueAt)}
                </GT>
              </View>
            ))}
            <Line style={{ marginTop: 9 }} />
          </View>
        ) : null}

        <GlassSwitch
          options={[
            { key: "visits", label: `Visits & bills · ${p.visits.length}` },
            { key: "wallet", label: `Wallet · ${p.walletTxs.length}` },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === "visits" && past.types.length > 1 ? (
          <ChipRow>
            <Chip label="All" on={!kind} onPress={() => setKind(null)} a11y="Show every visit" />
            {past.types.map((t) => (
              <Chip key={t} label={t} on={kind === t} onPress={() => setKind(kind === t ? null : t)} a11y={`Show only ${t}`} />
            ))}
          </ChipRow>
        ) : null}
        <Animated.View key={tab} entering={reduced ? undefined : FadeIn.duration(200)}>
          <GlassCard style={{ paddingHorizontal: 14, paddingVertical: 4 }}>
            {tab === "visits" ? (
              p.visits.length ? (
                p.visits
                  .map((v) => ({ v, old: past.visits.find((x) => x.visit.id === v.id) }))
                  .filter(({ v, old }) => !kind || (old?.lines ?? E.billLines(v)).some((l) => l.type === kind))
                  .map(({ v, old }, i) => {
                    const voided = v.status === "VOID";
                    const when = new Date(v.paidAt ?? v.createdAt);
                    const who = data.staff.find((x) => x.id === v.staffId)?.name.split(" ")[0];
                    const lines = (old?.lines ?? E.billLines(v)).filter((l) => !kind || l.type === kind);
                    return (
                      <Press key={v.id} onPress={() => nav.push({ name: "bill", visitId: v.id })} accessibilityLabel={`${voided ? "Cancelled bill" : "Bill"}, ${relativeDays(when)}, ${lines.map((l) => `${l.name} ${inr(l.price)}`).join(", ")}, total ${inr(v.total)}. Open`} scaleTo={0.985} style={{ gap: 5, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: glass.hair, opacity: voided ? 0.78 : 1 }}>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
                          <GT size={14} c={glass.soft} numberOfLines={1} style={{ flexShrink: 1 }}>
                            {[relativeDays(when) === "today" ? "Today" : `${shortDate(when)} ${when.getFullYear() === now.getFullYear() ? "" : when.getFullYear()}`.trim(), who, voided ? null : payWords(v)].filter(Boolean).join(" · ")}
                          </GT>
                          <GT size={14} c={glass.soft} style={{ fontVariant: ["tabular-nums"] }}>
                            Total {inr(v.total)}
                          </GT>
                        </View>
                        <BillLines lines={lines} size={15.5} struck={voided} />
                        {voided ? (
                          <GT size={14} c={glass.warn}>
                            Cancelled{v.voidReason ? ` · ${v.voidReason}` : ""}
                          </GT>
                        ) : old && !old.exact ? (
                          <GT size={13} c={glass.soft}>
                            Old bill: line prices are today's, the total is what was paid.
                          </GT>
                        ) : null}
                      </Press>
                    );
                  })
              ) : (
                <GT size={14} c={glass.soft} style={{ paddingVertical: 12 }}>
                  No visits yet.
                </GT>
              )
            ) : p.walletTxs.length ? (
              p.walletTxs.map((t, i) => (
                <View key={t.id} style={{ flexDirection: "row", gap: 12, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
                  <View style={{ flex: 1 }}>
                    <GT size={16}>
                      {TX_LABEL[t.type]}
                    </GT>
                    <GT size={13} c={glass.soft}>
                      {[relativeDays(t.createdAt), t.note].filter(Boolean).join(" · ")}
                    </GT>
                  </View>
                  <GT size={16} c={t.amount > 0 ? glass.ok : glass.cream} style={{ fontVariant: ["tabular-nums"] }}>
                    {t.amount > 0 ? "+" : ""}
                    {inr(t.amount)}
                  </GT>
                </View>
              ))
            ) : (
              <GT size={14} c={glass.soft} style={{ paddingVertical: 12 }}>
                No wallet activity yet.
              </GT>
            )}
          </GlassCard>
        </Animated.View>

        <GlassCard style={{ padding: 16, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <GT size={14} c={glass.soft}>
                Referral code
              </GT>
              <GT size={24} style={{ letterSpacing: 1.5 }}>
                {p.referralCode}
              </GT>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <GhostButton
                label="Copy"
                style={{ paddingHorizontal: 14 }}
                onPress={async () => {
                  await Clipboard.setStringAsync(p.referralCode).catch(() => {});
                  toast("Referral code copied");
                }}
              />
              <GhostButton label="Refer" style={{ paddingHorizontal: 14 }} onPress={() => nav.push({ name: "refer", id: p.id })} />
            </View>
          </View>
          {p.referredBy ? (
            <GT size={13.5} c={glass.soft}>
              Referred by {p.referredBy.name}
              {p.referralRewardedAt ? " · reward paid" : " · reward on first paid visit"}
            </GT>
          ) : null}
        </GlassCard>

        <PrivacyControls customerId={p.id} name={p.name} phone={p.phone} messagesOn={Boolean(p.marketingConsentAt)} guardian={p.guardianConsent} />
      </ScrollView>

      <TopUpSheet customer={p} visible={topUp} onClose={() => setTopUp(false)} />
      <BookSheet
        open={book}
        day={istDate()}
        phone={p.phone}
        top={insets.top + 30}
        onClose={() => setBook(false)}
        onBooked={(appt) => {
          setBook(false);
          const t = C.clock(new Date(Date.parse(appt.at) + 330 * 60000).toISOString().slice(11, 16));
          toast(`Booked · ${p.name.split(" ")[0]}, ${t.time} ${t.ampm} ${C.shortDay(istDate(new Date(appt.at)))}`);
        }}
      />
    </Backdrop>
  );
}

function Action({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={label} style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, height: 48, borderRadius: 24, backgroundColor: glass.card, borderWidth: 1, borderColor: glass.veil(0.24) }}>
      <Icon name={icon} color={glass.cream} size={18} />
      <GT size={14.5}>{label}</GT>
    </Press>
  );
}

/**
 * DPDP requests at the counter: stop messages, send the customer their data, and
 * (owner only) close the wallet and erase the customer. Deleting takes two taps.
 */
function PrivacyControls({ customerId, name, phone, messagesOn, guardian }: { customerId: string; name: string; phone: string; messagesOn: boolean; guardian: boolean }) {
  const data = useData();
  const session = useSession();
  const nav = useNav();
  const toast = useToast();
  const by = session?.role === "staff" ? session.staffId : "owner";
  const isOwner = session?.role === "owner";
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [armed, setArmed] = useState(false);
  const wallet = E.refundableBalance(data, customerId);
  const run = (fn: () => void, ok: string) => {
    try {
      fn();
      toast(ok);
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't do that. Try again.", "error");
    }
  };
  return (
    <View style={{ gap: 10 }}>
      <GlassCard style={{ paddingHorizontal: 14, paddingVertical: 4 }}>
        <Pressable
          onPress={() => run(() => commit((d) => E.setMarketingConsent(d, { customerId, on: !messagesOn, by })), messagesOn ? "Messages stopped" : "Messages turned on")}
          accessibilityRole="switch"
          accessibilityState={{ checked: messagesOn }}
          style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }}
        >
          <View style={{ flex: 1 }}>
            <GT size={16}>
              WhatsApp reminders & offers
            </GT>
            <GT size={13} c={glass.soft}>
              {messagesOn ? "On. Turn off if they reply STOP or ask to stop" : "Off. Turn on only if the customer asks for them"}
            </GT>
          </View>
          <Knob on={messagesOn} />
        </Pressable>
        <Pressable
          onPress={() =>
            run(() => {
              const text = commit((d) => E.customerDataExport(d, customerId));
              Linking.openURL(E.whatsappLink(phone, text)).catch(() => {});
            }, "Opening WhatsApp")
          }
          accessibilityRole="button"
          style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, borderTopWidth: 1, borderColor: glass.hair }}
        >
          <GT size={16}>
            Send them their data
          </GT>
          <GT size={15} c={glass.soft}>
            ›
          </GT>
        </Pressable>
      </GlassCard>
      {guardian ? (
        <GT size={13} c={glass.faint}>
          Under 18 · kept under a parent's or guardian's number with their consent.
        </GT>
      ) : null}
      {isOwner ? (
        <View style={{ gap: 8 }}>
          {wallet.balance > 0 ? (
            <>
              <GT size={13.5} c={glass.soft}>
                {`Before deleting, close the wallet: refund ${inr(wallet.refundable)}${wallet.promotional ? `; ${inr(wallet.promotional)} bonus credit is cancelled` : ""}.`}
              </GT>
              <GlassSwitch
                options={[
                  { key: "CASH", label: "Cash" },
                  { key: "UPI", label: "UPI" },
                  { key: "CARD", label: "Card" },
                ]}
                value={method}
                onChange={setMethod}
              />
              <GhostButton label={`Close wallet · refund ${inr(wallet.refundable)}`} tone={glass.warn} onPress={() => run(() => commit((d) => E.closeWallet(d, { customerId, method, by: "owner" })), "Wallet closed")} />
            </>
          ) : armed ? (
            <GoldButton
              label={`Tap again to delete ${name.split(" ")[0]}'s data`}
              danger
              onPress={() =>
                run(() => {
                  commit((d) => E.deleteCustomer(d, { customerId, by: "owner" }));
                  nav.pop();
                }, "Customer data deleted")
              }
            />
          ) : (
            <GhostButton label="Delete customer data" tone={glass.warn} onPress={() => setArmed(true)} />
          )}
        </View>
      ) : (
        <GT size={13} c={glass.faint} style={{ textAlign: "center" }}>
          Wrong bill or a delete request? Ask the owner: only the owner can cancel bills or delete a customer.
        </GT>
      )}
    </View>
  );
}
