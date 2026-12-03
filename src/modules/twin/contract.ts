import { z } from "zod";

const textList = z.array(z.string().trim().min(1).max(120)).max(20);

export const twinProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  biography: z.string().trim().max(1200).default(""),
  avatarUrl: z.string().url().max(2048).refine((value) => new URL(value).protocol === "https:").nullable().default(null),\n  shareContextWithModel: z.boolean().default(false),
  language: z.enum(["ar", "en"]).default("ar"),
  tone: z.enum(["friendly", "professional", "calm", "direct"]).default("friendly"),
  formality: z.enum(["casual", "balanced", "formal"]).default("balanced"),
  communicationStyle: z.string().trim().max(600).default(""),
  decisionStyle: z.string().trim().max(600).default(""),
  interests: textList.default([]),
  goals: textList.default([]),
  boundaries: textList.default([]),
});

export const twinMemorySchema = z.object({
  title: z.string().trim().min(2).max(120),
  content: z.string().trim().min(2).max(5000),
  category: z.enum(["fact", "preference", "goal", "experience", "relationship", "work_context"]).default("fact"),
  classification: z.enum(["CONTEXTUAL", "PRIVATE", "HIGHLY_SENSITIVE"]).default("PRIVATE"),
});

export const twinMessageSchema = z.object({
  content: z.string().trim().min(1).max(8000),
});

export type TwinProfileInput = z.infer<typeof twinProfileSchema>;
