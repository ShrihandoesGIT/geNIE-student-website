export const FEEDBACK_TYPES = [
  { value: "bug", label: "Bug report" },
  { value: "feature", label: "Feature request" },
  { value: "general", label: "General feedback" },
] as const;

export interface Feedback {
  type: (typeof FEEDBACK_TYPES)[number]["value"];
  message: string;
}

export type FeedbackResult = { sent: true } | { sent: false; reason: string };

/**
 * There is no feedback endpoint yet, so nothing leaves the browser. When one exists,
 * post `feedback` to it here and return `{ sent: true }` only after it accepts.
 * Never attach the USN or other sign-in details.
 */
export async function submitFeedback(feedback: Feedback): Promise<FeedbackResult> {
  void feedback;
  return {
    sent: false,
    reason: "Not sent. Feedback submission isn't available yet, so nothing was sent or saved.",
  };
}
