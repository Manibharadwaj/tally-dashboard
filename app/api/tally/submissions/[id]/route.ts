import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const apiKey = process.env.TALLY_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing TALLY_API_KEY" }, { status: 500 });
  }

  const { id } = await params;

  try {
    const res = await fetch(`https://api.tally.so/forms/${id}/submissions`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Tally API ${res.status}: ${text}` }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}