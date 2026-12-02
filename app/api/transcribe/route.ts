import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const WISPR_URL = "https://platform-api.wisprflow.ai/api/v1/dash/api";

export async function POST(request: Request) {
  const apiKey = process.env.WISPR_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Wispr key not set. The app is using the browser voice provider.",
        code: "WISPR_KEY_NOT_SET",
      },
      { status: 501 },
    );
  }

  try {
    const form = await request.formData();
    const audio = form.get("audio");
    if (!audio || typeof audio === "string") {
      return NextResponse.json(
        { error: "audio file is required" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await (audio as File).arrayBuffer());
    if (buffer.length > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: "audio must be under 25 MB" },
        { status: 413 },
      );
    }

    const payload = {
      audio: buffer.toString("base64"),
      language: ["hi", "en"],
      context: {
        app: { type: "other" },
        dictionary_context: [
          "Sharma ji",
          "Ramesh",
          "Gupta Wholesale",
          "Verma ji",
          "besan",
          "sugar",
          "atta",
          "doodh",
          "udhaar",
        ],
      },
      properties: {
        language: "hi",
        app_type: "other",
        dictionary: [
          "Sharma ji",
          "Ramesh",
          "Gupta Wholesale",
          "Verma ji",
          "besan",
          "sugar",
          "atta",
          "doodh",
          "udhaar",
        ],
      },
    };

    const response = await fetch(WISPR_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            (data as { detail?: string }).detail ??
            `Wispr failed with ${response.status}`,
        },
        { status: response.status },
      );
    }

    return NextResponse.json({
      text: (data as { text?: string }).text ?? "",
      detected_language: (data as { detected_language?: string })
        .detected_language,
      raw: data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Wispr transcription failed",
      },
      { status: 500 },
    );
  }
}
