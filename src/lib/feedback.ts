/** The /feedback page's messages: what kinds there are, and the calls to the backend's /api/feedback. */
import { call } from "./player/account";

export type FeedbackKind = "suggestion" | "bug" | "feedback" | "game-idea" | "other";

export const FEEDBACK_KINDS: { id: FeedbackKind; label: string; plural: string; color: string; hint: string }[] = [
  { id: "suggestion", label: "Suggestion", plural: "Suggestions", color: "#1072ED", hint: "What would make Oolo better? A feature, a setting, a change to a game…" },
  { id: "bug", label: "Bug", plural: "Bugs", color: "#E5484D", hint: "What went wrong? Which game and level, what you did, and what happened instead." },
  { id: "feedback", label: "Feedback", plural: "Feedback", color: "#12A150", hint: "What do you like, or not like? Tell us anything." },
  { id: "game-idea", label: "Game idea", plural: "Game ideas", color: "#7C4DFF", hint: "Which game would you like us to make next? Describe how it plays." },
  { id: "other", label: "Other", plural: "Other", color: "#E08A00", hint: "Anything else you'd like to tell us." },
];
export const kindMeta = (kind: FeedbackKind) => FEEDBACK_KINDS.find((k) => k.id === kind) ?? FEEDBACK_KINDS[4];

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 2000;
export const DAILY_LIMIT = 10;

export interface FeedbackItem {
  id: string;
  kind: FeedbackKind;
  message: string;
  game: string | null;
  /** The sender's leaderboard name; null when sent by a guest. */
  name: string | null;
  createdAt: string;
  reply: { text: string; at: string } | null;
  /** Only on the sender's own messages, and for admins. */
  approved?: boolean;
}

export interface FeedbackPage {
  items: FeedbackItem[];
  more: boolean;
  /** The signed-in player's own messages, approved or not (first page only). */
  mine: FeedbackItem[];
}

export function fetchFeedback(kind: FeedbackKind | "all", before?: string): Promise<FeedbackPage> {
  const q = new URLSearchParams();
  if (kind !== "all") q.set("kind", kind);
  if (before) q.set("before", before);
  const s = q.toString();
  return call<FeedbackPage>(`/api/feedback${s ? `?${s}` : ""}`);
}

/** Throws with a message to show (for example the daily limit) when it could not be sent. */
export function sendFeedback(body: { kind: FeedbackKind; message: string; game?: string }) {
  return call<{ item: FeedbackItem; left: number }>("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
