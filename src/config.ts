const configuredApiUrl = (import.meta.env.PUBLIC_CHAT_API_URL ?? "").trim();

export const CHAT_API_URL: string = (
  configuredApiUrl ||
  (import.meta.env.DEV ? "/api" : "https://electrolynx-sparkslyse-320m.hf.space")
).replace(/\/+$/, "");

export const GRADIO_GENERATE_PATH = "/gradio_api/call/generate";

export type GenerationParams = {
  maxNewTokens: number;
  temperature: number;
  topP: number;
  repetitionPenalty: number;
};

export const GENERATION_BOUNDS = {
  maxNewTokens: { min: 16, max: 256 },
  temperature: { min: 0.0, max: 1.0 },
  topP: { min: 0.1, max: 1.0 },
  repetitionPenalty: { min: 1.0, max: 1.5 },
} as const;

export const DEFAULT_GENERATION_PARAMS: GenerationParams = {
  maxNewTokens: 128,
  temperature: 0.5,
  topP: 0.9,
  repetitionPenalty: 1.15,
};

export type ModelInfo = {
  id: string;
  name: string;
  params: string;
  contextTokens: number;
  vocab: string;
  description: { fr: string; en: string };
  url: string;
  /** Le backend actuel ne sert qu'un modèle. */
  available: boolean;
};

export const MODELS: ModelInfo[] = [
  {
    id: "sparkslyse-336m-instruct",
    name: "SparksLyse-336M",
    params: "336M",
    contextTokens: 512,
    vocab: "32 005",
    description: {
      fr: "Modèle causal de 24 couches, entraîné sur Wikipédia FR/EN.",
      en: "24-layer causal model trained on French and English Wikipedia.",
    },
    url: "https://huggingface.co/SparksLyse-Community/SparksLyse-336M-Instruct",
    available: true,
  },
  {
    id: "lyse-67m",
    name: "Lyse-67M",
    params: "67M",
    contextTokens: 512,
    vocab: "32 000",
    description: {
      fr: "Modèle ultra-léger, pré-entraînement et SFT.",
      en: "Ultra-light model, pre-training and SFT.",
    },
    url: "https://huggingface.co/Tonnyxu12312/Lyse-67M",
    available: false,
  },
];

export const DEFAULT_MODEL_ID = MODELS.find((m) => m.available)!.id;

/** Tokens réservés à la réponse du modèle dans la fenêtre de contexte. */
export const RESPONSE_TOKEN_RESERVE = 160;

export const LINKS = {
  github: "https://github.com/SparksLyse-Community",
  huggingface: "https://huggingface.co/SparksLyse-Community",
  training: "https://github.com/SparksLyse-Community/sparkslyse-training-application",
  discordBot: "https://github.com/SparksLyse-Community/discord_bot",
  website: "https://sparkslyse-community.github.io",
  source: "https://github.com/SparksLyse-Community/chat",
};
