import { Editable, splitList } from "@/components/editable";
import type { ResumeData } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ResumeDoc({
  data,
  onChange,
  className,
}: {
  data: ResumeData;
  onChange?: (data: ResumeData) => void;
  className?: string;
}) {
  const edit = onChange
    ? (patch: Partial<ResumeData>) => onChange({ ...data, ...patch })
    : undefined;

  return (
    <article
      className={cn(
        "print-sheet space-y-6 rounded-xl bg-card p-6 text-fg shadow-border sm:p-8",
        className,
      )}
    >
      <header className="border-b border-line pb-4">
        <Editable
          as="h2"
          value={data.fullName}
          placeholder="Full name"
          onChange={edit ? (fullName) => edit({ fullName }) : undefined}
          className="font-display text-3xl tracking-tight"
        />
        <Editable
          as="p"
          value={data.title}
          placeholder="Target title"
          onChange={edit ? (title) => edit({ title }) : undefined}
          className="mt-1 text-sm text-muted"
        />
        {edit ? (
          <div className="mt-2 grid gap-1 sm:grid-cols-3">
            <Editable
              as="p"
              value={data.email}
              placeholder="email"
              onChange={(email) => edit({ email })}
              className="text-xs text-subtle"
            />
            <Editable
              as="p"
              value={data.phone}
              placeholder="phone"
              onChange={(phone) => edit({ phone })}
              className="text-xs text-subtle"
            />
            <Editable
              as="p"
              value={data.location}
              placeholder="location"
              onChange={(location) => edit({ location })}
              className="text-xs text-subtle"
            />
          </div>
        ) : (
          <p className="mt-2 text-xs text-subtle">
            {[data.email, data.phone, data.location].filter(Boolean).join(" · ")}
          </p>
        )}
      </header>
      {(data.summary || edit) && (
        <section>
          <h3 className="text-xs font-medium tracking-[0.16em] text-subtle uppercase">Summary</h3>
          <Editable
            as="p"
            multiline
            value={data.summary}
            placeholder="Three lines a parser and a human can both use."
            onChange={edit ? (summary) => edit({ summary }) : undefined}
            className="mt-2 text-sm leading-relaxed"
          />
        </section>
      )}
      {(data.skills.length > 0 || edit) && (
        <section>
          <h3 className="text-xs font-medium tracking-[0.16em] text-subtle uppercase">Skills</h3>
          <Editable
            as="p"
            value={data.skills.join(" · ")}
            placeholder="Skill · Skill · Skill"
            onChange={edit ? (value) => edit({ skills: splitList(value) }) : undefined}
            className="mt-2 text-sm"
          />
        </section>
      )}
      {(data.experience.length > 0 || edit) && (
        <section className="space-y-4">
          <h3 className="text-xs font-medium tracking-[0.16em] text-subtle uppercase">Experience</h3>
          {data.experience.map((job, i) => (
            <div key={i}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                  <Editable
                    as="span"
                    value={job.role}
                    placeholder="Role"
                    onChange={
                      edit
                        ? (role) =>
                            edit({
                              experience: data.experience.map((item, idx) =>
                                idx === i ? { ...item, role } : item,
                              ),
                            })
                        : undefined
                    }
                    className="font-medium"
                  />
                  <span>·</span>
                  <Editable
                    as="span"
                    value={job.company}
                    placeholder="Company"
                    onChange={
                      edit
                        ? (company) =>
                            edit({
                              experience: data.experience.map((item, idx) =>
                                idx === i ? { ...item, company } : item,
                              ),
                            })
                        : undefined
                    }
                    className="font-medium"
                  />
                </div>
                <Editable
                  as="span"
                  value={job.dates}
                  placeholder="Dates"
                  onChange={
                    edit
                      ? (dates) =>
                          edit({
                            experience: data.experience.map((item, idx) =>
                              idx === i ? { ...item, dates } : item,
                            ),
                          })
                      : undefined
                  }
                  className="text-xs text-subtle"
                />
              </div>
              {edit ? (
                <Editable
                  as="p"
                  multiline
                  value={job.bullets.join("\n")}
                  placeholder="One bullet per line"
                  onChange={(value) =>
                    edit({
                      experience: data.experience.map((item, idx) =>
                        idx === i
                          ? {
                              ...item,
                              bullets: value
                                .split("\n")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : item,
                      ),
                    })
                  }
                  className="mt-2 text-sm text-muted"
                />
              ) : (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                  {job.bullets.map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {edit ? (
            <button
              type="button"
              className="no-print text-xs text-subtle hover:text-fg"
              onClick={() =>
                edit({
                  experience: [
                    ...data.experience,
                    { role: "Role", company: "Company", dates: "", bullets: [""] },
                  ],
                })
              }
            >
              Add role
            </button>
          ) : null}
        </section>
      )}
      {(data.education.length > 0 || edit) && (
        <section className="space-y-2">
          <h3 className="text-xs font-medium tracking-[0.16em] text-subtle uppercase">Education</h3>
          {data.education.map((ed, i) =>
            edit ? (
              <div key={i} className="grid gap-1 sm:grid-cols-3">
                <Editable
                  as="p"
                  value={ed.credential}
                  placeholder="Credential"
                  onChange={(credential) =>
                    edit({
                      education: data.education.map((item, idx) =>
                        idx === i ? { ...item, credential } : item,
                      ),
                    })
                  }
                  className="text-sm"
                />
                <Editable
                  as="p"
                  value={ed.school}
                  placeholder="School"
                  onChange={(school) =>
                    edit({
                      education: data.education.map((item, idx) =>
                        idx === i ? { ...item, school } : item,
                      ),
                    })
                  }
                  className="text-sm"
                />
                <Editable
                  as="p"
                  value={ed.dates}
                  placeholder="Dates"
                  onChange={(dates) =>
                    edit({
                      education: data.education.map((item, idx) =>
                        idx === i ? { ...item, dates } : item,
                      ),
                    })
                  }
                  className="text-sm text-subtle"
                />
              </div>
            ) : (
              <p key={i} className="text-sm">
                {ed.credential} · {ed.school}
                {ed.dates ? ` · ${ed.dates}` : ""}
              </p>
            ),
          )}
          {edit ? (
            <button
              type="button"
              className="no-print text-xs text-subtle hover:text-fg"
              onClick={() =>
                edit({
                  education: [
                    ...data.education,
                    { school: "School", credential: "Credential", dates: "" },
                  ],
                })
              }
            >
              Add education
            </button>
          ) : null}
        </section>
      )}
      {(data.extras.length > 0 || edit) && (
        <section>
          <h3 className="text-xs font-medium tracking-[0.16em] text-subtle uppercase">Additional</h3>
          {edit ? (
            <Editable
              as="p"
              multiline
              value={data.extras.join("\n")}
              placeholder="One extra per line"
              onChange={(value) =>
                edit({
                  extras: value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-2 text-sm text-muted"
            />
          ) : (
            <ul className="mt-2 list-disc pl-5 text-sm text-muted">
              {data.extras.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </section>
      )}
    </article>
  );
}

export function AtsPanel({ data }: { data: ResumeData }) {
  const score = data.ats.score;
  return (
    <aside className="no-print space-y-4 rounded-xl bg-card p-5 shadow-border">
      <div className="flex items-center gap-4">
        <div
          className="grid size-16 place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--accent) ${score}%, var(--border) 0)`,
          }}
        >
          <span className="grid size-12 place-items-center rounded-full bg-card font-mono text-sm tabular-nums">
            {score}
          </span>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] text-subtle uppercase">ATS score</p>
          <p className="text-sm text-muted">Estimate against a typical screen. Score is from the last AI pass.</p>
        </div>
      </div>
      {data.ats.keywords.length > 0 ? (
        <div>
          <p className="text-xs tracking-[0.16em] text-subtle uppercase">Keywords</p>
          <p className="mt-2 text-sm text-muted">{data.ats.keywords.join(", ")}</p>
        </div>
      ) : null}
      {data.ats.issues.length > 0 ? (
        <div>
          <p className="text-xs tracking-[0.16em] text-subtle uppercase">Issues</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            {data.ats.issues.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {data.ats.suggestions.length > 0 ? (
        <div>
          <p className="text-xs tracking-[0.16em] text-subtle uppercase">Suggestions</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            {data.ats.suggestions.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}
