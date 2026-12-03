import { afterEach, describe, expect, it, vi } from "vitest";
import { generateTwinReply } from "./response";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("digital twin response adapter", () => {
  it("is transparent and offline when no model is configured", async () => {
    vi.stubEnv("TWIN_AI_API_KEY", "");
    vi.stubEnv("TWIN_AI_MODEL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await generateTwinReply({
      twin: {
        displayName: "توأمي",
        biography: "",
        language: "ar",
        tone: "friendly",
        formality: "balanced",
        communicationStyle: "",
        decisionStyle: "",
        interests: [],
        goals: [],
        boundaries: [],
        shareContextWithModel: false,
      },
      memories: [],
      messages: [{ role: "USER", content: "مرحبا" }],
    });
    expect(result.mode).toBe("offline");
    expect(result.content).toContain("لم يتم ربط نموذج");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
