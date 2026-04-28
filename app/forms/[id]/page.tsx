import Link from "next/link";

export const dynamic = "force-dynamic";

type Question = {
  id: string;
  title: string | null;
  type: string;
  fields: { title: string; questionType: string }[];
};

type Response = {
  questionId: string;
  answer: string[] | null;
};

type Submission = {
  id: string;
  isCompleted: boolean;
  submittedAt: string;
  responses: Response[];
};

type FormInfo = {
  id: string;
  name: string;
  status: string;
  numberOfSubmissions: number;
};

async function getFormData(id: string) {
  const base = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";

  const [formRes, subRes] = await Promise.all([
    fetch(`${base}/api/tally`, { cache: "no-store" }),
    fetch(`${base}/api/tally/submissions/${id}`, { cache: "no-store" }),
  ]);

  if (!formRes.ok) throw new Error(`Failed to fetch forms: ${formRes.status}`);
  if (!subRes.ok) throw new Error(`Failed to fetch submissions: ${subRes.status}`);

  const formData = await formRes.json();
  const subData = await subRes.json();

  const form: FormInfo | undefined = (formData.items ?? []).find(
    (f: FormInfo) => f.id === id
  );

  const questions: Question[] = subData.questions ?? [];
  const submissions: Submission[] = subData.submissions ?? [];

  return { form, questions, submissions };
}

export default async function FormDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let data: Awaited<ReturnType<typeof getFormData>>;
  let error: string | null = null;

  try {
    data = await getFormData(id);
  } catch (e: unknown) {
    data = { form: undefined, questions: [], submissions: [] };
    error = e instanceof Error ? e.message : "Unknown error";
  }

  const { form, questions, submissions } = data;

  const questionMap = new Map(questions.map((q) => [q.id, q]));

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <Link
            href="/"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors"
          >
            &larr; All forms
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {form?.name || "Untitled Form"}
            </h1>
            {form && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${form.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"}`}>
                {form.status}
              </span>
            )}
          </div>
          <p className="text-sm text-zinc-500 mt-1">
            {submissions.length} submission{submissions.length !== 1 ? "s" : ""}
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {submissions.length === 0 && !error && (
          <p className="text-zinc-500 text-center py-12">No submissions yet</p>
        )}

        <div className="space-y-4">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-zinc-400">
                  {new Date(sub.submittedAt).toLocaleString()}
                </span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${sub.isCompleted ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"}`}>
                  {sub.isCompleted ? "Completed" : "Partial"}
                </span>
              </div>

              <div className="space-y-3">
                {sub.responses.map((resp) => {
                  const question = questionMap.get(resp.questionId);
                  const questionTitle =
                    question?.title ||
                    question?.fields?.[0]?.title ||
                    "Untitled question";

                  return (
                    <div key={resp.questionId}>
                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        {questionTitle}
                      </p>
                      <p className="text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
                        {resp.answer ? resp.answer.join(", ") : "—"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}