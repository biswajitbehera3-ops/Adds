/**
 * Reminders, inside Customers (BUILD-SPEC 4.12). The red card is the next one to do. The ladder for each customer who
 * is due back: WhatsApp message 1 → message 2 a month later → a call from the stylist who
 * served them last → then nothing until they visit. Each step is done once for the whole
 * salon; a done step waits in "Waiting" until the next one opens. Tapping a row shows the
 * message, which can be edited before it opens in WhatsApp.
 */
import { useMemo, useState } from "react";
import { Linking, Pressable, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeInDown, LinearTransition, useReducedMotion } from "react-native-reanimated";
import { GlassCard, GlassScreen, GoldButton, GT } from "../components/glass";
import { BigCard, Chip, Figure, Initials } from "../components/parts";
import { useToast } from "../components/Toast";
import * as E from "../domain/engine";
import { UserError } from "../domain/errors";
import { commit, useData } from "../domain/store";
import { relativeDays, shortDate } from "../format";
import { useNav } from "../nav/Navigator";
import { glass, type } from "../theme/tokens";
import { useCurrentStaff } from "./Attendance";

type R = ReturnType<typeof E.overdueReminders>[number];

/** Opens WhatsApp with the message, or the phone for a call, and records the step for the whole salon. */
function useReminderSteps(meId: string | null) {
  const toast = useToast();
  const send = async (r: R, msg: string) => {
    try {
      commit((d) => E.logReminder(d, { customerId: r.customerId, serviceId: r.serviceId, message: msg, status: "OPENED", by: meId }));
      await Linking.openURL(E.whatsappLink(r.phone, msg.trim()));
      toast(`Opened WhatsApp for ${r.name.split(" ")[0]}`);
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't open WhatsApp on this device.", "error");
    }
  };
  const call = async (r: R) => {
    try {
      commit((d) => E.logReminderCall(d, { customerId: r.customerId, serviceId: r.serviceId, by: meId }));
      await Linking.openURL(`tel:${r.phone}`);
      toast(`Calling ${r.name.split(" ")[0]}. No more reminders until they visit.`);
    } catch (e) {
      toast(e instanceof UserError ? e.message : "Couldn't start the call on this device.", "error");
    }
  };
  return { send, call };
}

export function Reminders() {
  const data = useData();
  const nav = useNav();
  const reduced = useReducedMotion();
  const me = useCurrentStaff();
  const all = useMemo(() => E.overdueReminders(data), [data]);
  const [filter, setFilter] = useState<"todo" | "wait">("todo");
  const [open, setOpen] = useState<string | null>(null);
  const mine = (r: R) => E.reminderIsMine(r, me?.id ?? null);
  const list = all.filter((r) => (filter === "todo" ? mine(r) : !mine(r)));
  const todo = all.filter(mine).length;
  const next = all.find(mine);
  const steps = useReminderSteps(me?.id ?? null);

  return (
    <GlassScreen title="Reminders" sub="Customers who are due back" back="Customers" onBack={nav.pop}>
      {next ? (
        <BigCard
          tone="hot"
          icon={next.step === "call" ? "phone" : "chat"}
          label={`Next: ${next.name}`}
          note={`${next.serviceName} · ${next.step === "message1" ? `due ${next.daysOverdue ? daysLate(next.daysOverdue) : "today"}` : next.step === "message2" ? "second message, no visit since the first" : "two messages, no visit: call them"}`}
          figure={
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
              <Figure value={todo} size={52} />
              <GT size={14} c={glass.soft} style={{ marginBottom: 9 }}>
                to do
              </GT>
            </View>
          }
          button={next.step === "call" ? "Call" : "Send"}
          onButton={() => (next.step === "call" ? steps.call(next) : steps.send(next, next.message))}
        />
      ) : null}
      <View style={{ flexDirection: "row", gap: 6 }} accessibilityRole="tablist">
        <Chip label={`To do ${todo}`} on={filter === "todo"} onPress={() => (setFilter("todo"), setOpen(null))} />
        <Chip label={`Waiting ${all.length - todo}`} on={filter === "wait"} onPress={() => (setFilter("wait"), setOpen(null))} />
      </View>

        {list.length ? (
          <GlassCard style={{ overflow: "hidden" }}>
            {list.map((r, i) => (
              <Animated.View key={r.key} layout={reduced ? undefined : LinearTransition.duration(260)} entering={reduced || i > 8 ? undefined : FadeInDown.duration(280).delay(i * 30)}>
                <Row r={r} index={i} meId={me?.id ?? null} meName={me?.name ?? null} open={open === r.key} onToggle={() => setOpen((k) => (k === r.key ? null : r.key))} />
              </Animated.View>
            ))}
          </GlassCard>
        ) : (
          <View style={{ paddingVertical: 28, gap: 6 }}>
            <GT size={18} w="heavy">
              {filter === "todo" ? "Nothing to do" : "Nothing waiting"}
            </GT>
            <GT size={14} c={glass.soft}>
              {filter === "todo" ? "Names appear here as customers pass their service cycle." : "Customers already messaged, and calls for other stylists, wait here for their next step."}
            </GT>
          </View>
        )}

        <GT size={13.5} c={glass.soft} style={{ lineHeight: 19 }}>
          Message 1 when due, message 2 a month later, then a call from whoever served them last. Each step is done once for the whole salon; after the call, no more reminders until they visit. Only customers who said yes to WhatsApp messages are listed.
        </GT>
    </GlassScreen>
  );
}

const daysLate = (n: number) => (n === 1 ? "yesterday" : `${n} days ago`);

function Row({ r, index, meId, meName, open, onToggle }: { r: R; index: number; meId: string | null; meName: string | null; open: boolean; onToggle: () => void }) {
  const [msg, setMsg] = useState(r.message);
  const who = (name: string | null) => (name && name === meName ? "you" : (name?.split(" ")[0] ?? "their stylist"));
  const isCall = r.step === "call";
  const myCall = isCall && (!meId || !r.callerId || r.callerId === meId);
  const locked = !!r.lockedUntil;
  const first = r.name.split(" ")[0];

  const steps = useReminderSteps(meId);
  const send = () => steps.send(r, msg);
  const call = () => steps.call(r);

  const sub =
    r.step === "message1"
      ? `Message 1 · due ${r.daysOverdue ? daysLate(r.daysOverdue) : "today"} · last ${shortDate(r.lastVisit)}`
      : r.step === "message2"
        ? locked
          ? `Message 1 sent by ${who(r.remindedBy)} ${relativeDays(r.remindedAt!)}`
          : `Message 2 · 1st sent ${shortDate(r.remindedAt!)}, no visit`
        : myCall
          ? `Call · you served ${first} last · 2 messages, no visit`
          : `Call · ${who(r.callerName)} served them last`;

  const action = locked ? (
    <View style={{ alignItems: "flex-end" }}>
      <GT size={14}>Sent ✓</GT>
      <GT size={13} c={glass.soft}>
        {isCall ? "call" : "2nd"} from {shortDate(r.lockedUntil!)}
      </GT>
    </View>
  ) : isCall && !myCall ? (
    <GT size={14} c={glass.soft} style={{ textAlign: "right" }}>
      {who(r.callerName)}
      {"\n"}calls
    </GT>
  ) : (
    <View style={{ borderRadius: 999, borderWidth: 1.2, borderColor: glass.veil(0.6), paddingHorizontal: 14, paddingVertical: 7 }}>
      <GT size={14.5}>{isCall ? "Call" : r.step === "message2" ? "Send 2nd" : "Send"}</GT>
    </View>
  );

  return (
    <View style={{ borderTopWidth: index ? 1 : 0, borderColor: glass.hair }}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${r.name}, ${r.serviceName}. ${sub}`} style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14 }}>
        <Initials name={r.name} size={40} />
        <View style={{ flex: 1 }}>
          <GT size={16} numberOfLines={1}>
            {r.name}
          </GT>
          <GT size={14} c={glass.soft} numberOfLines={2}>
            {r.serviceName} · {sub}
          </GT>
        </View>
        {action}
      </Pressable>
      {open ? (
        <Animated.View entering={FadeIn.duration(200)} style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 10 }}>
          {isCall ? (
            <GT size={14} c={glass.soft}>
              Two WhatsApp messages and no visit, so no more messages. {myCall ? `You served ${first} last: give them a call (tap Call).` : `${who(r.callerName)} served them last and makes the call.`} After the call they won't be reminded again until they come in.
            </GT>
          ) : (
            <TextInput
              value={msg}
              onChangeText={setMsg}
              multiline
              editable={!locked}
              accessibilityLabel="Reminder message"
              selectionColor={glass.gold}
              style={{ minHeight: 96, padding: 12, borderRadius: 14, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine, fontFamily: type.medium, fontSize: 14.5, lineHeight: 20, color: glass.cream, textAlignVertical: "top" }}
            />
          )}
          {locked ? (
            <GT size={13.5} c={glass.faint}>
              Done by {who(r.remindedBy)} {relativeDays(r.remindedAt!)}. The next step opens on {shortDate(r.lockedUntil!)}.
            </GT>
          ) : isCall ? (
            myCall ? <GoldButton label={`Call ${first}`} onPress={call} /> : null
          ) : (
            <GoldButton label={r.step === "message2" ? "Send message 2 on WhatsApp" : "Send on WhatsApp"} onPress={send} disabled={!msg.trim()} />
          )}
        </Animated.View>
      ) : null}
    </View>
  );
}
