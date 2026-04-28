"use client";

import { useState, useEffect } from "react";

type Question = {
  id: string;
  title: string | null;
  type: string;
  fields: { title: string; questionType: string }[];
};

type Submission = {
  id: string;
  isCompleted: boolean;
  submittedAt: string;
  responses: {
    questionId: string;
    answer: string[] | null;
  }[];
};

type FormData = {
  id: string;
  name: string;
  status: string;
  isClosed: boolean;
  numberOfSubmissions: number;
  questions: Question[];
  submissions: Submission[];
};

export default function Home() {
  const [forms, setForms] = useState<FormData[]>([]);
  const [activeForm, setActiveForm] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/tally/all")
      .then((r) => {
        if (!r.ok) throw new Error(`Failed: ${r.status}`);
        return r.json();
      })
      .then((data: FormData[]) => {
        setForms(data);
        if (data.length > 0) setActiveForm(data[0].id);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const current = forms.find((f) => f.id === activeForm);
  const questionMap = current
    ? new Map(current.questions.map((q) => [q.id, q]))
    : new Map();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold tracking-tight">Tally Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-1">All your forms and responses in one place</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        {loading && (
          <p className="text-zinc-500 text-center py-12">Loading...</p>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!loading && forms.length === 0 && !error && (
          <p className="text-zinc-500 text-center py-12">No forms found</p>
        )}

        {forms.length > 0 && (
          <>
            {/* Form toggle bar */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
              {forms.map((form) => (
                <button
                  key={form.id}
                  onClick={() => setActiveForm(form.id)}
                  className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                    activeForm === form.id
                      ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-black dark:border-white"
                      : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-600"
                  }`}
                >
                  {form.name || "Untitled"}
                  <span className="ml-2 text-xs opacity-70">
                    {form.numberOfSubmissions}
                  </span>
                </button>
              ))}
            </div>

            {/* Active form content */}
            {current && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-xl font-semibold">{current.name || "Untitled"}</h2>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    current.isClosed
                      ? "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                  }`}>
                    {current.isClosed ? "Closed" : current.status}
                  </span>
                </div>

                {current.submissions.length === 0 && (
                  <p className="text-zinc-500 text-center py-12">No submissions yet</p>
                )}

                <div className="space-y-4">
                  {current.submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs text-zinc-400">
                          {new Date(sub.submittedAt).toLocaleString()}
                        </span>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          sub.isCompleted
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        }`}>
                          {sub.isCompleted ? "Completed" : "Partial"}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {sub.responses.map((resp) => {
                          const question = questionMap.get(resp.questionId);
                          const title =
                            question?.title ||
                            question?.fields?.[0]?.title ||
                            "Untitled question";

                          return (
                            <div key={resp.questionId}>
                              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                                {title}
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
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}