import { describe, expect, it } from "vitest";
import { classifyFeedback } from "./classifier";

describe("classifyFeedback", () => {
  it("classifies every non-empty line deterministically", () => {
    const first = classifyFeedback("The app is slow and times out.\nPlease add Slack.");
    const second = classifyFeedback("The app is slow and times out.\nPlease add Slack.");
    expect(first).toEqual(second);
    expect(first).toHaveLength(2);
    expect(first[0].category).toBe("Performance");
    expect(first[1].category).toBe("Integration");
  });

  it("marks blocking feedback as high urgency", () => {
    expect(classifyFeedback("We cannot continue because exports are broken.")[0].urgency).toBe(
      "High",
    );
  });
});
