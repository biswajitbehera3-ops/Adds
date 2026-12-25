/**
 * Refer & earn (BUILD-SPEC 4.14). The code is the red card. Opened from a customer's profile (Refer is in
 * the profile, not the bar). Shows their code to copy or share, and who joined with it.
 */
import * as Clipboard from "expo-clipboard";
import { useMemo, useState } from "react";
import { Pressable, Share, TextInput, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { GhostButton, GlassCard, GlassScreen, GoldButton, GT, SectionLabel } from "../components/glass";
import { Icon } from "../components/Icon";
import { Strip, Money } from "../components/parts";
import { Surface } from "../components/Surface";
import { useToast } from "../components/Toast";
import config from "../config/salon";
import { referralEarnings } from "../domain/customers";
import * as E from "../domain/engine";
import { useData } from "../domain/store";
import { inr, maskPhone, shortDate } from "../format";
import { useNav } from "../nav/Navigator";
import { glass, type } from "../theme/tokens";

export function Refer({ id }: { id?: string }) {
  const data = useData();
  const nav = useNav();
  const reduced = useReducedMotion();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(id ?? null);
  const results = useMemo(() => (q.trim() ? E.searchCustomers(data, q, 6) : []), [data, q]);
  const p = useMemo(() => (picked ? safeProfile(data, picked) : null), [data, picked]);
  const { referrerReward, newCustomerReward } = config.referral;
  const earned = useMemo(() => referralEarnings(data, picked ?? ""), [data, picked]);
  const rewarded = Object.values(earned.byFriend).filter((n) => n > 0).length;

  return (
    <GlassScreen title="Refer & earn" back={id ? "Customer" : "Back"} onBack={nav.pop}>
      <GT size={14.5} c={glass.soft}>
        Every customer gets a code on their thank-you WhatsApp. A friend tells the counter that code, or the customer's mobile number. On the friend's first paid visit, the friend gets {inr(newCustomerReward)} and the customer gets {inr(referrerReward)}, added to their wallets automatically.
      </GT>
      {!p ? (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: glass.field, borderWidth: 1, borderColor: glass.fieldLine }}>
            <Icon name="search" color={glass.soft} size={19} />
            <TextInput value={q} onChangeText={setQ} autoFocus placeholder="Find the customer by name or number" placeholderTextColor={glass.faint} accessibilityLabel="Find customer" style={{ flex: 1, minHeight: 48, fontFamily: type.medium, fontSize: 15.5, color: glass.cream }} />
          </View>
          {results.length ? (
            <GlassCard style={{ overflow: "hidden" }}>
              {results.map((c, i) => (
                <Pressable key={c.id} onPress={() => setPicked(c.id)} accessibilityRole="button" accessibilityLabel={`Show code for ${c.name}`} style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
                  <View style={{ flex: 1 }}>
                    <GT size={15} w="bold">
                      {c.name}
                    </GT>
                    <GT size={13} c={glass.soft}>
                      {maskPhone(c.phone)}
                    </GT>
                  </View>
                  <Icon name="chevron" color={glass.soft} size={15} />
                </Pressable>
              ))}
            </GlassCard>
          ) : q.trim() ? (
            <GT size={14} c={glass.soft}>
              No customer matches “{q}”.
            </GT>
          ) : null}
        </>
      ) : (
        <Animated.View entering={reduced ? undefined : FadeIn.duration(240)} style={{ gap: 12 }}>
          <CodeCard name={p.name} code={p.referralCode} link={p.referralLink} />
          {!id ? (
            <Pressable onPress={() => (setPicked(null), setQ(""))} accessibilityRole="button" style={{ alignSelf: "center" }} hitSlop={8}>
              <GT size={14.5} w="bold" style={{ textDecorationLine: "underline" }}>
                Choose another customer
              </GT>
            </Pressable>
          ) : null}
          <Strip>
            <View style={{ flex: 1 }}>
              <GT size={17}>Earned with this code</GT>
              <GT size={14} c={glass.soft}>
                {rewarded} friend{rewarded === 1 ? "" : "s"} came and paid
              </GT>
            </View>
            <Money value={earned.total} size={40} />
          </Strip>
          <SectionLabel>Their referrals</SectionLabel>
          <GlassCard style={{ overflow: "hidden" }}>
            {p.referrals.length ? (
              p.referrals.map((r, i) => (
                <View key={r.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: glass.hair }}>
                  <View style={{ flex: 1 }}>
                    <GT size={15} w="bold">
                      {r.name}
                    </GT>
                    <GT size={13} c={glass.soft}>
                      Joined {shortDate(r.createdAt)}
                    </GT>
                  </View>
                  <GT size={14} w={r.referralRewardedAt ? "bold" : "medium"} c={r.referralRewardedAt ? glass.cream : glass.soft}>
                    {earned.byFriend[r.id] ? `+${inr(earned.byFriend[r.id])} paid` : r.referralRewardedAt ? "Came, over this month's limit" : "Waiting for first visit"}
                  </GT>
                </View>
              ))
            ) : (
              <GT size={14} c={glass.soft} style={{ padding: 14 }}>
                No one has joined with this code yet.
              </GT>
            )}
          </GlassCard>
        </Animated.View>
      )}
    </GlassScreen>
  );
}

function safeProfile(data: ReturnType<typeof useData>, id: string) {
  try {
    return E.getProfile(data, id);
  } catch {
    return null;
  }
}

function CodeCard({ name, code, link }: { name: string; code: string; link: string }) {
  const toast = useToast();
  const message = `Join me at ${config.displayName}! Use my code ${code} on your first visit and we both get wallet credit. ${link}`;
  return (
    <View style={{ padding: 20, borderRadius: 27, overflow: "hidden", alignItems: "center", gap: 8, backgroundColor: glass.cards.hot.colors[1], borderWidth: 1, borderColor: glass.veil(0.2) }}>
      <Surface spec={glass.cards.hot} />
      <GT size={46} selectable style={{ letterSpacing: 4, lineHeight: 54 }}>
        {code}
      </GT>
      <GT size={17}>{name.split(" ")[0]}'s code</GT>
      <GT size={14} c={glass.soft} selectable numberOfLines={1}>
        {link}
      </GT>
      <View style={{ flexDirection: "row", gap: 8, alignSelf: "stretch", marginTop: 4 }}>
        <GhostButton
          label="Copy"
          style={{ flex: 1 }}
          onPress={async () => {
            await Clipboard.setStringAsync(message).catch(() => {});
            toast("Invite copied");
          }}
        />
        <GoldButton
          label="Share"
          style={{ flex: 1, minHeight: 46 }}
          onPress={async () => {
            try {
              await Share.share({ message });
            } catch {
              await Clipboard.setStringAsync(message).catch(() => {});
              toast("Sharing isn't available here, so the invite was copied");
            }
          }}
        />
      </View>
    </View>
  );
}
