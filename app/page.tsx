"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { createClient } from "@/utils/supabase/client";

type Idea = {
  id: string;
  idea_name: string;
  target_user: string;
  problem: string;
  first_feature: string;
  notes: string | null;
  is_ready_to_build: boolean;
  created_at: string;
  updated_at: string;
};

type IdeaForm = {
  idea_name: string;
  target_user: string;
  problem: string;
  first_feature: string;
  notes: string;
};

type FormErrors = Partial<Record<keyof IdeaForm, string>>;

const emptyForm: IdeaForm = {
  idea_name: "",
  target_user: "",
  problem: "",
  first_feature: "",
  notes: "",
};

const ideaFields =
  "id, idea_name, target_user, problem, first_feature, notes, is_ready_to_build, created_at, updated_at";

export default function Page() {
  const supabase = useMemo(() => createClient(), []);
  const [screen, setScreen] = useState<"home" | "add">("home");
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [form, setForm] = useState<IdeaForm>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [readyError, setReadyError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [markingReadyId, setMarkingReadyId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadIdeas() {
      setIsLoading(true);
      setLoadError("");

      const { data, error } = await supabase
        .from("idea_stack_ideas")
        .select(ideaFields)
        .order("created_at", { ascending: false });

      if (!isMounted) {
        return;
      }

      if (error) {
        setLoadError(`Could not load ideas: ${error.message}`);
        setIdeas([]);
      } else {
        setIdeas(data ?? []);
      }

      setIsLoading(false);
    }

    loadIdeas();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  function validateForm() {
    const nextErrors: FormErrors = {};

    if (!form.idea_name.trim()) {
      nextErrors.idea_name = "Enter an idea name";
    }

    if (!form.target_user.trim()) {
      nextErrors.target_user = "Enter who this is for";
    }

    if (!form.problem.trim()) {
      nextErrors.problem = "Enter the problem";
    }

    if (!form.first_feature.trim()) {
      nextErrors.first_feature = "Enter the first feature";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSaveIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError("");

    if (!validateForm()) {
      return;
    }

    setIsSaving(true);

    const { data, error } = await supabase
      .from("idea_stack_ideas")
      .insert({
        idea_name: form.idea_name.trim(),
        target_user: form.target_user.trim(),
        problem: form.problem.trim(),
        first_feature: form.first_feature.trim(),
        notes: form.notes.trim() || null,
        is_ready_to_build: false,
      })
      .select(ideaFields)
      .single();

    setIsSaving(false);

    if (error) {
      setSaveError(`Could not save idea: ${error.message}`);
      return;
    }

    if (data) {
      setIdeas((currentIdeas) => [data, ...currentIdeas]);
    }

    setForm(emptyForm);
    setErrors({});
    setScreen("home");
  }

  async function handleMarkReady(ideaId: string) {
    setReadyError("");
    setMarkingReadyId(ideaId);

    const { error: clearError } = await supabase
      .from("idea_stack_ideas")
      .update({ is_ready_to_build: false })
      .neq("id", ideaId);

    if (clearError) {
      setReadyError(`Could not clear other ideas: ${clearError.message}`);
      setMarkingReadyId(null);
      return;
    }

    const { data, error } = await supabase
      .from("idea_stack_ideas")
      .update({ is_ready_to_build: true })
      .eq("id", ideaId)
      .select(ideaFields)
      .single();

    setMarkingReadyId(null);

    if (error) {
      setReadyError(`Could not mark idea as ready to build: ${error.message}`);
      return;
    }

    setIdeas((currentIdeas) =>
      currentIdeas.map((idea) =>
        idea.id === ideaId
          ? data
          : {
              ...idea,
              is_ready_to_build: false,
            },
      ),
    );
  }

  function handleReturnHome() {
    setForm(emptyForm);
    setErrors({});
    setSaveError("");
    setScreen("home");
  }

  return (
    <main className="min-h-screen bg-[#f7f4ed] text-[#202420]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-8 sm:px-8 sm:py-12 lg:gap-12 lg:px-10 lg:py-14">
        <header className="flex flex-col gap-6 border-b border-[#ddd5c8] pb-8 sm:flex-row sm:items-end sm:justify-between lg:pb-10">
          <div>
            <h1 className="text-5xl font-semibold leading-none tracking-normal text-[#18211c] sm:text-6xl">
              IdeaStack
            </h1>
            <p className="mt-4 text-lg leading-8 text-[#5d655d]">
              Capture and organise your app ideas
            </p>
          </div>

          {screen === "home" ? (
            <button
              className="w-full rounded-md bg-[#185c4a] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#124638] sm:w-auto"
              type="button"
              onClick={() => setScreen("add")}
            >
              Add New Idea
            </button>
          ) : null}
        </header>

        {screen === "add" ? (
          <section className="max-w-3xl rounded-lg border border-[#ddd5c8] bg-[#fbfaf7] p-6 shadow-sm sm:p-8 lg:p-10">
            <div className="mb-8">
              <h2 className="text-3xl font-semibold leading-tight text-[#18211c]">
                Add New Idea
              </h2>
              <p className="mt-3 text-base leading-7 text-[#5d655d]">
                Save enough detail to act on this idea later
              </p>
            </div>

            <form className="flex flex-col gap-6" onSubmit={handleSaveIdea}>
              <Field
                error={errors.idea_name}
                label="Idea name"
                name="idea_name"
                placeholder="Example: IdeaStack"
                value={form.idea_name}
                onChange={(value) => setForm({ ...form, idea_name: value })}
              />
              <Field
                error={errors.target_user}
                label="Who is it for?"
                name="target_user"
                placeholder="Example: People with too many app ideas"
                value={form.target_user}
                onChange={(value) => setForm({ ...form, target_user: value })}
              />
              <Field
                error={errors.problem}
                label="Problem"
                name="problem"
                placeholder="Example: Their ideas are scattered everywhere"
                rows={4}
                value={form.problem}
                onChange={(value) => setForm({ ...form, problem: value })}
              />
              <Field
                error={errors.first_feature}
                label="First feature"
                name="first_feature"
                placeholder="Example: Save an app idea as a clear card"
                value={form.first_feature}
                onChange={(value) =>
                  setForm({ ...form, first_feature: value })
                }
              />
              <Field
                label="Notes"
                name="notes"
                placeholder="Add any extra thoughts"
                rows={6}
                value={form.notes}
                onChange={(value) => setForm({ ...form, notes: value })}
              />

              {saveError ? <ErrorMessage message={saveError} /> : null}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  className="rounded-md bg-[#185c4a] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#124638] disabled:cursor-not-allowed disabled:bg-[#8ea39c]"
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save Idea"}
                </button>
                <button
                  className="rounded-md border border-[#b9b0a2] bg-[#fbfaf7] px-6 py-3.5 text-sm font-semibold text-[#25312b] transition hover:bg-white"
                  type="button"
                  onClick={handleReturnHome}
                >
                  Return home
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="flex flex-col gap-6">
            {loadError ? <ErrorMessage message={loadError} /> : null}
            {readyError ? <ErrorMessage message={readyError} /> : null}

            {isLoading ? (
              <p className="rounded-md border border-[#ddd5c8] bg-[#fbfaf7] px-5 py-4 text-sm text-[#5d655d] shadow-sm">
                Loading ideas...
              </p>
            ) : null}

            {!isLoading && !loadError && ideas.length === 0 ? (
              <div className="flex min-h-80 flex-col items-start justify-center rounded-lg border border-[#ddd5c8] bg-[#fbfaf7] p-7 shadow-sm sm:p-10 lg:p-12">
                <div className="mb-7 h-1.5 w-16 rounded-full bg-[#185c4a]" />
                <h2 className="text-3xl font-semibold leading-tight text-[#18211c]">
                  No ideas saved yet
                </h2>
                <p className="mt-3 max-w-md text-base leading-7 text-[#5d655d]">
                  Add your first app idea to get it out of your head
                </p>
                <button
                  className="mt-8 rounded-md bg-[#185c4a] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#124638]"
                  type="button"
                  onClick={() => setScreen("add")}
                >
                  Add New Idea
                </button>
              </div>
            ) : null}

            {ideas.length > 0 ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {ideas.map((idea) => (
                  <article
                    className="rounded-lg border border-[#ddd5c8] bg-[#fbfaf7] p-6 shadow-sm transition hover:border-[#cfc5b5] sm:p-7"
                    key={idea.id}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <h2 className="text-2xl font-semibold leading-tight text-[#18211c]">
                        {idea.idea_name}
                      </h2>
                      {idea.is_ready_to_build ? (
                        <span className="w-fit rounded-full bg-[#d9eee5] px-3.5 py-1.5 text-xs font-semibold text-[#185c4a]">
                          Ready to build
                        </span>
                      ) : null}
                    </div>

                    <dl className="mt-6 flex flex-col gap-5 text-sm">
                      <CardDetail
                        label="Who is it for?"
                        value={idea.target_user}
                      />
                      <CardDetail label="Problem" value={idea.problem} />
                      <CardDetail
                        label="First feature"
                        value={idea.first_feature}
                      />
                    </dl>

                    {idea.notes ? (
                      <div className="mt-6 rounded-md border border-[#e6dfd3] bg-[#f4f0e8] p-4">
                        <h3 className="text-sm font-semibold text-[#18211c]">
                          Notes
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#4f574f]">
                          {idea.notes}
                        </p>
                      </div>
                    ) : null}

                    <button
                      className="mt-6 w-full rounded-md border border-[#185c4a] px-4 py-3 text-sm font-semibold text-[#185c4a] transition hover:bg-[#e9f4ef] disabled:cursor-not-allowed disabled:border-[#9ba9a4] disabled:text-[#73807a] sm:w-auto"
                      type="button"
                      disabled={
                        idea.is_ready_to_build || markingReadyId === idea.id
                      }
                      onClick={() => handleMarkReady(idea.id)}
                    >
                      {markingReadyId === idea.id
                        ? "Marking..."
                        : "Mark as ready to build"}
                    </button>
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        )}
      </div>
    </main>
  );
}

function Field({
  error,
  label,
  name,
  placeholder,
  rows,
  value,
  onChange,
}: {
  error?: string;
  label: string;
  name: keyof IdeaForm;
  placeholder: string;
  rows?: number;
  value: string;
  onChange: (value: string) => void;
}) {
  const fieldClassName =
    "mt-2.5 w-full rounded-md border border-[#b9b0a2] bg-white px-4 py-3.5 text-base leading-6 text-[#202420] outline-none transition placeholder:text-[#8d948b] focus:border-[#185c4a] focus:ring-2 focus:ring-[#c4ded4]";

  return (
    <label
      className="block text-sm font-semibold text-[#25312b]"
      htmlFor={name}
    >
      {label}
      {rows ? (
        <textarea
          className={fieldClassName}
          id={name}
          name={name}
          placeholder={placeholder}
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={fieldClassName}
          id={name}
          name={name}
          placeholder={placeholder}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {error ? (
        <span className="mt-2 block text-sm font-medium text-[#8c221b]">
          {error}
        </span>
      ) : null}
    </label>
  );
}

function CardDetail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-[#6f786e]">
        {label}
      </dt>
      <dd className="mt-1.5 text-base leading-7 text-[#303830]">{value}</dd>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="rounded-md border border-[#c8483f] bg-[#fff4f2] px-5 py-4 text-sm leading-6 text-[#8c221b]">
      {message}
    </p>
  );
}
