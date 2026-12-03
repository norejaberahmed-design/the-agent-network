import { describe, expect, it } from "vitest";
import { twinMemorySchema, twinProfileSchema, twinMessageSchema } from "./contract";

describe("digital twin contracts", () => {
  it("requires a meaningful display name", () => {
    expect(twinProfileSchema.safeParse({ displayName: "ع" }).success).toBe(false);
  });

  it("defaults the twin to Arabic, private memories, and no model-context sharing", () => {
    const profile = twinProfileSchema.parse({ displayName: "التوأم الشخصي" });
    const memory = twinMemorySchema.parse({ title: "تفضيل", content: "أفضل الشرح بالعربية" });
    expect(profile.language).toBe("ar");
    expect(profile.shareContextWithModel).toBe(false);
    expect(memory.classification).toBe("PRIVATE");
  });

  it("rejects oversized memory and empty chat messages", () => {
    expect(twinMemorySchema.safeParse({ title: "ذاكرة", content: "x".repeat(5001) }).success).toBe(false);
    expect(twinMessageSchema.safeParse({ content: " " }).success).toBe(false);
  });

  it("rejects insecure avatar URLs", () => {
    expect(twinProfileSchema.safeParse({ displayName: "توأمي", avatarUrl: "http://example.com/avatar.png" }).success).toBe(false);
  });

  it("does not allow public classification through the memory form", () => {
    expect(twinMemorySchema.safeParse({ title: "معلومة", content: "تفصيل", classification: "PUBLIC" }).success).toBe(false);
  });
});
