import { afterEach, describe, expect, it, vi } from "vitest";
import { generateTwinReply } from "./response";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const twin = {
  displayName: "توأمي",
  biography: "نبذة شخصية سرية",
  language: "ar",
  tone: "friendly",
  formality: "balanced",
  communicationStyle: "أسلوب خاص",
  decisionStyle: "أسلوب قرار",
  interests: ["اهتمام خاص"],
  goals: ["هدف خاص"],
  boundaries: ["حدود خاصة"],
};

describe("digital twin response adapter", () => {
  it("stays offline without configured model credentials", async () => {
    vi.stubEnv("TWIN_AI_API_KEY", "");
    vi.stubEnv("TWIN_AI_MODEL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await generateTwinReply({
      twin: { ...twin, shareContextWithModel: false },
      memories: [],
      messages: [{ role: "USER", content: "مرحبا" }],
    });
    expect(result.mode).toBe("offline");
    expect(result.content).toContain("لم يتم ربط نموذج");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not send profile or memory context before owner consent", async () => {
    vi.stubEnv("TWIN_AI_API_KEY", "test-key");
    vi.stubEnv("TWIN_AI_MODEL", "test-model");
    let sentBody = "";
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      sentBody = String(init.body);
      return new Response(JSON.stringify({ choices: [{ message: { content: "رد تجريبي" } }] }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const result = await generateTwinReply({
      twin: { ...twin, shareContextWithModel: false },
      memories: [{ title: "سر", content: "معلومة شخصية لا ترسل", category: "fact" }],
      messages: [{ role: "USER", content: "مرحبا" }],
    });
    expect(result.mode).toBe("model");
    expect(sentBody).not.toContain("نبذة شخصية سرية");
    expect(sentBody).not.toContain("معلومة شخصية لا ترسل");
    expect(sentBody).toContain("The owner has not consented");
  });

  it("includes approved context only after the owner enables sharing", async () => {
    vi.stubEnv("TWIN_AI_API_KEY", "test-key");
    vi.stubEnv("TWIN_AI_MODEL", "test-model");
    let sentBody = "";
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      sentBody = String(init.body);
      return new Response(JSON.stringify({ choices: [{ message: { content: "رد تجريبي" } }] }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    await generateTwinReply({
      twin: { ...twin, shareContextWithModel: true },
      memories: [{ title: "تفضيل", content: "أفضل العربية", category: "preference" }],
      messages: [{ role: "USER", content: "مرحبا" }],
    });
    expect(sentBody).toContain("نبذة شخصية سرية");
    expect(sentBody).toContain("أفضل العربية");
  });
});
