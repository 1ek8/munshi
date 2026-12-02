import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!process.env.WISPR_API_KEY) {
    return NextResponse.json(
      {
        error:
          "Wispr key not set. The app is using the browser voice provider.",
        code: "WISPR_KEY_NOT_SET",
      },
      { status: 501 },
    );
  }

  return NextResponse.json(
    {
      error:
        "Wispr streaming adapter is configured but audio upload is not enabled in this demo build.",
      code: "WISPR_ADAPTER_STUB",
    },
    { status: 501 },
  );
}
