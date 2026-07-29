export type Category =
  | "Reliability"
  | "Usability"
  | "Performance"
  | "Integration"
  | "Pricing"
  | "Feature request"
  | "General";

export type Urgency = "High" | "Medium" | "Low";

export type FeedbackInsight = {
  id: string;
  text: string;
  category: Category;
  urgency: Urgency;
  sentiment: "Negative" | "Mixed" | "Positive";
  themes: string[];
  matchedRules: string[];
};

const CATEGORY_RULES: Array<[Category, RegExp]> = [
  [
    "Reliability",
    /\b(crash|broken|bug|error|fail|outage|lost|unavailable|blocked|cannot|can't)\b/i,
  ],
  ["Performance", /\b(slow|latency|lag|timeout|performance|loading)\b/i],
  ["Integration", /\b(api|integration|webhook|slack|jira|salesforce|zapier)\b/i],
  ["Pricing", /\b(price|pricing|expensive|cost|plan|billing)\b/i],
  ["Feature request", /\b(please add|wish|feature|need|would like|request)\b/i],
  ["Usability", /\b(confusing|hard to|difficult|unclear|navigation|find|workflow)\b/i],
];

const THEME_RULES: Array<[string, RegExp]> = [
  ["dashboard", /\b(dashboard|report|analytics)\b/i],
  ["notifications", /\b(notification|alert|email)\b/i],
  ["data export", /\b(export|csv|json|download)\b/i],
  ["access control", /\b(permission|role|access|admin)\b/i],
  ["onboarding", /\b(onboarding|setup|getting started)\b/i],
  ["support workflow", /\b(ticket|support|feedback|response)\b/i],
];

function stableId(text: string, index: number) {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `${index}-${Math.abs(hash).toString(36)}`;
}

export function classifyFeedback(input: string): FeedbackInsight[] {
  return input
    .split(/\n+/)
    .map((line) => line.trim().replace(/^[-*]\s*/, ""))
    .filter(Boolean)
    .map((text, index) => {
      const categoryRule = CATEGORY_RULES.find(([, pattern]) => pattern.test(text));
      const category = categoryRule?.[0] ?? "General";
      const highUrgency = /\b(urgent|immediately|blocked|cannot|can't|critical|lost)\b/i.test(text);
      const mediumUrgency = /\b(soon|problem|issue|frustrating|need)\b/i.test(text);
      const positive = /\b(love|great|helpful|excellent|fast|easy)\b/i.test(text);
      const negative = /\b(hate|bad|broken|slow|confusing|expensive|frustrating|cannot|can't)\b/i.test(
        text,
      );
      const themes = THEME_RULES.filter(([, pattern]) => pattern.test(text)).map(
        ([theme]) => theme,
      );
      return {
        id: stableId(text, index),
        text,
        category,
        urgency: highUrgency ? "High" : mediumUrgency ? "Medium" : "Low",
        sentiment: positive && negative ? "Mixed" : positive ? "Positive" : negative ? "Negative" : "Mixed",
        themes: themes.length ? themes : [category.toLowerCase()],
        matchedRules: [
          categoryRule ? `category:${category.toLowerCase()}` : "category:fallback",
          highUrgency ? "urgency:high" : mediumUrgency ? "urgency:medium" : "urgency:low",
        ],
      } satisfies FeedbackInsight;
    });
}

export const SAMPLE_FEEDBACK = `The dashboard is slow to load and sometimes times out.
Please add a Slack integration for urgent support alerts.
Pricing is expensive for a small support team.
I love the JSON export, but finding older reports is confusing.
We cannot assign different access roles, which blocks our rollout.
Setup was easy and the category counts are helpful.`;
