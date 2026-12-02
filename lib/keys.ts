import type { KeyStatus } from "./types";

export function getKeyStatus(): KeyStatus {
  const google = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );
  const wispr = Boolean(process.env.WISPR_API_KEY);
  const llm = Boolean(process.env.OPENAI_API_KEY);
  const whatsapp = Boolean(
    process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID,
  );
  return {
    google,
    wispr,
    llm,
    whatsapp,
    demo: !(google && wispr && whatsapp),
  };
}
