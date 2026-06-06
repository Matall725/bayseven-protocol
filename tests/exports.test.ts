import { describe, expect, it } from "vitest";
import { buildEpisodeMarkdown } from "@/lib/exports";

describe("buildEpisodeMarkdown", () => {
  it("renders episode scenes and messages without private character fields", () => {
    const markdown = buildEpisodeMarkdown({
      title: "Awake in Bay Seven",
      premise: "The crew wakes up with missing time.",
      scenes: [
        {
          title: "Public Meeting",
          type: "PUBLIC_MEETING",
          messages: [
            {
              speaker: "Lin",
              content: "Fix oxygen before we argue."
            }
          ]
        }
      ]
    });

    expect(markdown).toContain("# Awake in Bay Seven");
    expect(markdown).toContain("The crew wakes up with missing time.");
    expect(markdown).toContain("## Public Meeting");
    expect(markdown).toContain("类型：公开会议");
    expect(markdown).toContain("**Lin:** Fix oxygen before we argue.");
    expect(markdown).not.toContain("Intention");
    expect(markdown).not.toContain("Hid a spare access card.");
    expect(markdown).not.toContain("Control the generator.");
    expect(markdown).not.toContain("privateSecret");
    expect(markdown).not.toContain("hiddenGoal");
  });
});
