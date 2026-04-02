import { createGoogleGenerativeAI } from "@ai-sdk/google";

export const googleGenerativeAI = createGoogleGenerativeAI({
  baseURL: process.env.GOOGLE_GENERATIVE_AI_BASE_URL,
});
