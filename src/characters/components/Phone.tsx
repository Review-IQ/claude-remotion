import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CHAR_THEME as T } from "../theme";
import type { StageState } from "../timeline";
import type { PhoneState } from "../timeline";
import type { PhoneScreen, PhoneStory, StageLayout } from "../types";

/**
 * The product, shown as it really works, on a phone: today's visits, the request landing on the customer's lock
 * screen, the new review, the reply drafted for the owner, the owner's tap on Reply, and the posted reply. Every
 * word is real text drawn here (never AI footage). Drawn at 320×693 (a phone's shape, text a touch large so it
 * reads in a 1080p frame) and scaled to fit.
 */
const SW = 320;
const SH = 693;
const BEZEL = 13;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Ctx = { t: number; since: number; story: PhoneStory; tapT?: number; phone?: PhoneState };

const Stars: React.FC<{ n: number; size?: number; fillFrom?: number; since?: number }> = ({ n, size = 14, fillFrom, since = 99 }) => (
  <span style={{ display: "inline-flex", gap: 2 }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const on = i < n && (fillFrom === undefined || since > fillFrom + i * 0.09);
      return (
        <svg key={i} width={size} height={size} viewBox="0 0 20 20">
          <path
            d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 15l-5.2 2.7 1-5.9L1.5 7.7l5.9-.8z"
            fill={on ? T.marigold : "#d9dedc"}
          />
        </svg>
      );
    })}
  </span>
);

const Avatar: React.FC<{ text: string; bg?: string; size?: number }> = ({ text, bg = T.ink, size = 36 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size,
      background: bg,
      color: "#fff",
      display: "grid",
      placeItems: "center",
      fontSize: size * 0.38,
      fontWeight: 600,
      flexShrink: 0,
    }}
  >
    {text}
  </div>
);

const appear = (since: number, at: number, dur = 0.35) => ({
  opacity: interpolate(since, [at, at + dur], [0, 1], clamp),
  transform: `translateY(${interpolate(since, [at, at + dur], [14, 0], clamp)}px)`,
});

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// ---- screens ------------------------------------------------------------------------------------------------------

const Visits: React.FC<Ctx> = ({ since, story }) => (
  <div style={{ padding: "64px 22px 0", color: T.ink }}>
    <div style={{ fontSize: 15, color: T.inkSoft }}>{story.business}</div>
    <div style={{ fontFamily: T.serif, fontSize: 30, marginTop: 2 }}>Today's visits</div>
    <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12 }}>
      {story.visits.map((v, i) => {
        const at = 0.25 + i * 0.35;
        const sent = since > at + 0.55;
        return (
          <div
            key={v.name}
            style={{
              ...appear(since, at),
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 14px",
              borderRadius: 18,
              background: "#fff",
              border: `1px solid ${T.line}`,
            }}
          >
            <Avatar text={initials(v.name)} bg={["#0e3b34", "#2f6f63", "#5b8f85"][i % 3]} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: 600 }}>{v.name}</div>
              <div style={{ fontSize: 13.5, color: T.inkSoft }}>Visited today</div>
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                padding: "6px 10px",
                borderRadius: 99,
                background: sent && !/sends/i.test(v.status) ? "#dcf5ea" : "#eef1f0",
                color: sent && !/sends/i.test(v.status) ? "#0b6b4f" : T.inkSoft,
                whiteSpace: "nowrap",
              }}
            >
              {sent ? v.status : "Visit logged"}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const Notification: React.FC<Ctx> = ({ since, story }) => {
  const drop = interpolate(since, [0.3, 0.65], [-120, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const wa = story.channel === "whatsapp";
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg, #12463d 0%, #0b2b26 55%, #08201c 100%)", color: "#fff" }}>
      <div style={{ textAlign: "center", marginTop: 96, fontSize: 19, opacity: 0.85 }}>{story.lockDate}</div>
      <div style={{ textAlign: "center", fontSize: 92, fontWeight: 500, lineHeight: 1, marginTop: 4, letterSpacing: -1 }}>{story.lockTime}</div>
      <div
        style={{
          position: "absolute",
          left: 12,
          right: 12,
          top: 300,
          transform: `translateY(${drop}px)`,
          opacity: interpolate(since, [0.3, 0.45], [0, 1], clamp),
          background: "rgba(245,247,246,0.94)",
          color: "#111",
          borderRadius: 24,
          padding: "14px 16px 16px",
          boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, color: "#555" }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: wa ? "#25d366" : "#34c759", display: "grid", placeItems: "center" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#fff">
              <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.6 1.3 4.9 3.4 6.5L4.6 21l3.4-1.7c1.2.4 2.6.6 4 .6 5.5 0 10-3.9 10-8.7S17.5 3 12 3z" />
            </svg>
          </div>
          <span style={{ fontWeight: 600, letterSpacing: 0.2 }}>{wa ? "WhatsApp" : "Messages"}</span>
          <span style={{ marginLeft: "auto" }}>now</span>
        </div>
        <div style={{ fontSize: 17, fontWeight: 600, marginTop: 8 }}>{story.business}</div>
        <div style={{ fontSize: 16, lineHeight: 1.35, marginTop: 2 }}>
          {story.request} <span style={{ color: "#0a66d0" }}>{story.reviewLink}</span>
        </div>
      </div>
    </div>
  );
};

const Listing: React.FC<{ story: PhoneStory; children: React.ReactNode }> = ({ story, children }) => (
  <div style={{ padding: "60px 18px 0", color: T.ink }}>
    <div style={{ fontFamily: T.serif, fontSize: 26, lineHeight: 1.15 }}>{story.business}</div>
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 15 }}>
      <span style={{ fontWeight: 600 }}>{story.rating}</span>
      <Stars n={5} size={14} />
      <span style={{ color: T.inkSoft }}>({story.reviewCount})</span>
      <span style={{ color: T.inkSoft }}>· {story.category}</span>
    </div>
    <div style={{ height: 1, background: T.line, margin: "16px 0 14px" }} />
    <div style={{ fontSize: 15, fontWeight: 600, color: T.inkSoft, marginBottom: 10 }}>Newest reviews</div>
    {children}
  </div>
);

const ReviewCard: React.FC<{ name: string; stars: number; text: string; since: number; at: number; badge?: string }> = ({ name, stars, text, since, at, badge }) => (
  <div style={{ ...appear(since, at), background: "#fff", border: `1px solid ${T.line}`, borderRadius: 18, padding: 14 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Avatar text={initials(name)} bg="#7c5cbf" size={34} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Stars n={stars} size={13} fillFrom={at + 0.15} since={since} />
          <span style={{ fontSize: 12.5, color: T.inkSoft }}>Just now</span>
        </div>
      </div>
      {badge ? (
        <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 9px", borderRadius: 99, background: "#ffe9b8", color: "#7a4b00" }}>{badge}</span>
      ) : null}
    </div>
    <div style={{ fontSize: 15.5, lineHeight: 1.4, marginTop: 10 }}>{text}</div>
  </div>
);

const Review: React.FC<Ctx> = ({ since, story }) => (
  <Listing story={story}>
    <ReviewCard name={story.customer} stars={5} text={story.review} since={since} at={0.3} badge="New" />
  </Listing>
);

const Drafted: React.FC<Ctx> = ({ t, since, story, tapT }) => {
  const chars = Math.floor(interpolate(since, [0.5, 1.9], [0, story.draftReply.length], clamp));
  const tapped = tapT !== undefined && t >= tapT;
  const td = tapT !== undefined ? t - tapT : -1;
  return (
    <Listing story={story}>
      <ReviewCard name={story.customer} stars={5} text={story.review} since={99} at={0} />
      <div
        style={{
          ...appear(since, 0.25),
          marginTop: 12,
          borderRadius: 18,
          padding: 14,
          background: "#f1f7f4",
          border: "1.5px solid rgba(16,185,129,0.45)",
        }}
      >
        <div style={{ fontSize: 13.5, fontWeight: 600, color: "#0b6b4f" }}>Reply drafted for you</div>
        <div style={{ fontSize: 15.5, lineHeight: 1.4, marginTop: 6, minHeight: 88 }}>
          {story.draftReply.slice(0, chars)}
          {chars < story.draftReply.length ? <span style={{ opacity: Math.round(t * 3) % 2 }}>|</span> : null}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <div style={{ flex: 1, height: 46, borderRadius: 14, border: `1px solid ${T.line}`, background: "#fff", display: "grid", placeItems: "center", fontSize: 16, fontWeight: 600 }}>
            Edit
          </div>
          <div style={{ flex: 1.4, position: "relative" }}>
            <div
              style={{
                height: 46,
                borderRadius: 14,
                background: T.ink,
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: 16,
                fontWeight: 600,
                transform: `scale(${td >= 0 && td < 0.25 ? 0.94 : 1})`,
              }}
            >
              {tapped && td > 0.3 ? "Posted" : "Post reply"}
            </div>
            {td >= 0 && td < 0.8 ? (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 40,
                  height: 40,
                  marginLeft: -20,
                  marginTop: -20,
                  borderRadius: 40,
                  border: `3px solid ${T.marigold}`,
                  transform: `scale(${interpolate(td, [0, 0.8], [0.4, 2.6])})`,
                  opacity: interpolate(td, [0, 0.8], [1, 0]),
                }}
              />
            ) : null}
          </div>
        </div>
      </div>
    </Listing>
  );
};

const Replied: React.FC<Ctx> = ({ since, story }) => (
  <Listing story={story}>
    <ReviewCard name={story.customer} stars={5} text={story.review} since={99} at={0} />
    <div style={{ ...appear(since, 0.1), marginTop: 10, marginLeft: 18, paddingLeft: 14, borderLeft: `3px solid ${T.emerald}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>Response from the owner</span>
        <span style={{ fontSize: 12.5, color: T.inkSoft }}>Just now</span>
      </div>
      <div style={{ fontSize: 15.5, lineHeight: 1.4, marginTop: 4 }}>{story.draftReply}</div>
    </div>
    <div
      style={{
        marginTop: 18,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${interpolate(since, [0.35, 0.55, 0.7], [0, 1.15, 1], clamp)})`,
      }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 99, background: "#dcf5ea", color: "#0b6b4f", fontWeight: 600, fontSize: 16 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0b6b4f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        Replied
      </span>
    </div>
  </Listing>
);

const LowStar: React.FC<Ctx> = ({ since, story }) => (
  <Listing story={story}>
    <ReviewCard name={story.lowStar.customer} stars={2} text={story.lowStar.review} since={since} at={0.2} />
    <div
      style={{
        ...appear(since, 0.8),
        marginTop: 12,
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        padding: 14,
        borderRadius: 16,
        background: "#fff7e6",
        border: "1px solid rgba(244,163,0,0.45)",
        fontSize: 15,
        lineHeight: 1.4,
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7a4b00" strokeWidth="2.2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}>
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 018 0v3" />
      </svg>
      <span style={{ color: "#5c3a00" }}>{story.lowStar.note}</span>
    </div>
  </Listing>
);

/** A text thread: the customer on the left, the business on the right. Messages pop in as the script sends them. */
const Thread: React.FC<Ctx> = ({ t, story, phone }) => {
  const wa = story.channel === "whatsapp";
  const name = story.threadName ?? story.customerShort;
  const bubbles = phone?.bubbles ?? [];
  return (
    <div style={{ position: "absolute", inset: 0, background: wa ? "#efe7dd" : "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ paddingTop: 54, paddingBottom: 10, textAlign: "center", background: wa ? "#f6f2ec" : "#f7f7f8", borderBottom: `1px solid ${T.line}` }}>
        <div style={{ margin: "0 auto", width: 40, height: 40, borderRadius: 40, background: "#7c5cbf", color: "#fff", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 16 }}>
          {initials(name)}
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4, color: "#111" }}>{name}</div>
      </div>
      <div style={{ flex: 1, padding: "14px 12px", display: "flex", flexDirection: "column", justifyContent: "flex-start", gap: 10, overflow: "hidden" }}>
        {bubbles.map((b, i) => {
          const k = spring({ frame: Math.max(0, (t - b.t) * 30), fps: 30, config: { damping: 13, stiffness: 220 } });
          const them = b.from === "them";
          return (
            <div key={i} style={{ display: "flex", justifyContent: them ? "flex-start" : "flex-end" }}>
              <div
                style={{
                  maxWidth: "80%",
                  padding: "10px 14px",
                  borderRadius: 20,
                  borderBottomLeftRadius: them ? 6 : 20,
                  borderBottomRightRadius: them ? 20 : 6,
                  background: them ? (wa ? "#fff" : "#e9e9eb") : wa ? "#d9fdd3" : "#1f8bff",
                  color: them || wa ? "#111" : "#fff",
                  fontSize: 21,
                  lineHeight: 1.28,
                  transform: `scale(${k})`,
                  transformOrigin: them ? "0% 100%" : "100% 100%",
                }}
              >
                {b.text}
              </div>
            </div>
          );
        })}
        {phone?.typingT !== undefined && t >= phone.typingT ? (
          <div style={{ display: "flex" }}>
            <div style={{ padding: "12px 14px", borderRadius: 20, background: wa ? "#fff" : "#e9e9eb", display: "flex", gap: 5 }}>
              {[0, 1, 2].map((d) => (
                <span key={d} style={{ width: 8, height: 8, borderRadius: 8, background: "#8e8e93", opacity: 0.4 + 0.6 * Math.max(0, Math.sin((t * 6 - d) * 1.2)) }} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

const SCREENS: Record<PhoneScreen, React.FC<Ctx>> = {
  thread: Thread,
  visits: Visits,
  notification: Notification,
  review: Review,
  drafted: Drafted,
  replied: Replied,
  "low-star": LowStar,
};

// ---- device -------------------------------------------------------------------------------------------------------

export const Phone: React.FC<{ phone: NonNullable<StageState["phone"]>; story: PhoneStory; layout?: StageLayout }> = ({ phone, story, layout = {} }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const portrait = height > width;
  const targetH = height * (layout.phoneH ?? (portrait ? 0.6 : 0.78));
  const scale = targetH / (SH + BEZEL * 2);
  const on = spring({ frame: Math.max(0, (t - phone.onT) * fps), fps, config: { damping: 14, stiffness: 120 } });
  const off = phone.offT !== undefined ? interpolate(t - phone.offT, [0, 0.5], [0, 1], clamp) : 0;
  const y = (1 - on) * height * 0.7 + off * height * 0.8;
  const dark = phone.screen === "notification";
  const since = t - phone.screenT;
  const swap = interpolate(since, [0, 0.35], [0, 1], clamp);
  const Cur = SCREENS[phone.screen];
  const Prev = phone.prev ? SCREENS[phone.prev] : null;
  const cx = phone.x * width;
  const top = layout.phoneTop !== undefined ? height * layout.phoneTop : portrait ? height * 0.1 : (height - targetH) / 2 + height * 0.012;

  return (
    <div
      style={{
        position: "absolute",
        left: cx - ((SW + BEZEL * 2) * scale) / 2,
        top: top + y,
        width: SW + BEZEL * 2,
        height: SH + BEZEL * 2,
        transform: `scale(${scale})`,
        transformOrigin: "0 0",
        fontFamily: T.sans,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 64,
          background: "#10201c",
          boxShadow: "0 40px 80px rgba(14,59,52,0.28), 0 8px 20px rgba(14,59,52,0.18), inset 0 0 0 2px #2a3b37",
        }}
      />
      <div style={{ position: "absolute", left: BEZEL, top: BEZEL, width: SW, height: SH, borderRadius: 52, overflow: "hidden", background: T.paper }}>
        {Prev && swap < 1 ? (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - swap }}>
            <Prev t={t} since={99} story={story} phone={phone} />
          </div>
        ) : null}
        <div style={{ position: "absolute", inset: 0, opacity: swap, transform: `translateY(${(1 - swap) * 18}px)` }}>
          <Cur t={t} since={since} story={story} tapT={phone.tapT} phone={phone} />
        </div>
        {/* status bar and the island */}
        <div
          style={{
            position: "absolute",
            top: 16,
            left: 34,
            right: 30,
            display: "flex",
            justifyContent: "space-between",
            fontSize: 16,
            fontWeight: 600,
            color: dark ? "#fff" : T.ink,
          }}
        >
          <span>{story.lockTime}</span>
          <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
            <span style={{ display: "inline-flex", gap: 2, alignItems: "flex-end" }}>
              {[5, 7, 9, 11].map((hh) => (
                <span key={hh} style={{ width: 3, height: hh, borderRadius: 1, background: "currentColor" }} />
              ))}
            </span>
            <span style={{ width: 24, height: 11, borderRadius: 3, border: "1.5px solid currentColor", padding: 1 }}>
              <span style={{ display: "block", width: "75%", height: "100%", borderRadius: 1, background: "currentColor" }} />
            </span>
          </span>
        </div>
        <div style={{ position: "absolute", top: 11, left: "50%", marginLeft: -62, width: 124, height: 36, borderRadius: 20, background: "#000" }} />
      </div>
    </div>
  );
};
