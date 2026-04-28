import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.TALLY_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing TALLY_API_KEY" }, { status: 500 });
  }

  try {
    const formsRes = await fetch("https://api.tally.so/forms", {
      headers: { Authorization: `Bearer ${apiKey}` },
      next: { revalidate: 60 },
    });

    if (!formsRes.ok) {
      const text = await formsRes.text();
      return NextResponse.json({ error: `Tally API ${formsRes.status}: ${text}` }, { status: formsRes.status });
    }

    const formsData = await formsRes.json();
    const forms = formsData.items ?? [];

    const submissionPromises = forms.map((form: { id: string }) =>
      fetch(`https://api.tally.so/forms/${form.id}/submissions`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      }).then((r) => (r.ok ? r.json() : null))
    );

    const submissionsData = await Promise.all(submissionPromises);

    const combined = forms.map((form: { id: string; name: string; status: string; numberOfSubmissions: number; isClosed: boolean }, i: number) => {
      const sub = submissionsData[i];
      return {
        id: form.id,
        name: form.name,
        status: form.status,
        isClosed: form.isClosed,
        numberOfSubmissions: form.numberOfSubmissions,
        questions: sub?.questions ?? [],
        submissions: sub?.submissions ?? [],
      };
    });

    return NextResponse.json(combined);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}