import { describe, expect, it } from "vitest";
import { resolveChatProvider, resolveChatProviders } from "@/lib/ai/provider";

describe("AI provider resolution", () => {
  it("returns nothing when no usable key is configured", () => {
    expect(resolveChatProvider({})).toBeUndefined();
    expect(resolveChatProvider({ HF_TOKEN: "", GROQ_API_KEY: "gsk_your-key" })).toBeUndefined();
    expect(resolveChatProviders({})).toEqual([]);
  });
  it("prefers Hugging Face, then Groq, then OpenAI", () => {
    const all = { HF_TOKEN: "hf_abc123", GROQ_API_KEY: "gsk_abc123", OPENAI_API_KEY: "sk-abc123" };
    expect(resolveChatProvider(all)?.name).toBe("huggingface");
    expect(resolveChatProvider({ ...all, HF_TOKEN: undefined })?.name).toBe("groq");
    expect(resolveChatProvider({ OPENAI_API_KEY: "sk-abc123" })?.name).toBe("openai");
    expect(resolveChatProviders(all).map((p) => p.name)).toEqual(["huggingface", "groq", "openai"]);
  });
  it("strips surrounding whitespace and quotes from keys and models", () => {
    const providers = resolveChatProviders({
      HF_TOKEN: '  "hf_trimmed123"  ',
      GROQ_API_KEY: " 'gsk_trimmed456' ",
      GROQ_MODEL: ' "llama-3.1-8b-instant" ',
    });
    expect(providers).toHaveLength(2);
    expect(providers[0]?.apiKey).toBe("hf_trimmed123");
    expect(providers[1]?.apiKey).toBe("gsk_trimmed456");
    expect(providers[1]?.model).toBe("llama-3.1-8b-instant");
  });
  it("allows the model to be overridden via env", () => {
    expect(resolveChatProvider({ GROQ_API_KEY: "gsk_abc", GROQ_MODEL: "llama-3.1-8b-instant" })?.model).toBe("llama-3.1-8b-instant");
  });
});
