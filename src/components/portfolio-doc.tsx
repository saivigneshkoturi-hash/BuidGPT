import { Editable, splitList } from "@/components/editable";
import type { PortfolioData } from "@/lib/types";

export function PortfolioDoc({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange?: (data: PortfolioData) => void;
}) {
  const edit = onChange
    ? (patch: Partial<PortfolioData>) => onChange({ ...data, ...patch })
    : undefined;

  return (
    <article className="print-sheet overflow-hidden rounded-xl bg-card shadow-border">
      <header className="border-b border-line px-6 py-8 sm:px-8">
        <div className="flex flex-wrap items-baseline gap-2 text-xs tracking-[0.16em] text-subtle uppercase">
          <Editable
            as="span"
            value={data.role}
            placeholder="Role"
            onChange={edit ? (role) => edit({ role }) : undefined}
          />
          <span>·</span>
          <Editable
            as="span"
            value={data.location}
            placeholder="Location"
            onChange={edit ? (location) => edit({ location }) : undefined}
          />
        </div>
        <Editable
          as="h2"
          value={data.name}
          placeholder="Your name"
          onChange={edit ? (name) => edit({ name }) : undefined}
          className="mt-2 font-display text-4xl tracking-tight"
        />
        <Editable
          as="p"
          value={data.headline}
          placeholder="Headline"
          onChange={edit ? (headline) => edit({ headline }) : undefined}
          className="mt-3 max-w-xl text-lg text-muted"
        />
      </header>
      <div className="space-y-10 px-6 py-8 sm:px-8">
        {(data.about || edit) && (
          <section>
            <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">About</h3>
            <Editable
              as="p"
              multiline
              value={data.about}
              placeholder="A short, specific bio."
              onChange={edit ? (about) => edit({ about }) : undefined}
              className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted"
            />
          </section>
        )}
        {(data.skills.length > 0 || edit) && (
          <section>
            <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Skills</h3>
            {edit ? (
              <Editable
                as="p"
                value={data.skills.join(" · ")}
                placeholder="TypeScript · writing · …"
                onChange={(value) => edit({ skills: splitList(value) })}
                className="mt-3 text-sm text-muted"
              />
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {data.skills.map((s) => (
                  <span key={s} className="rounded-full bg-fill px-3 py-1 text-xs text-muted">
                    {s}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}
        {(data.projects.length > 0 || edit) && (
          <section className="space-y-6">
            <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Work</h3>
            {data.projects.map((p, i) => (
              <div key={i} className="border-t border-line pt-5">
                <Editable
                  as="p"
                  value={p.name}
                  placeholder="Project name"
                  onChange={
                    edit
                      ? (name) =>
                          edit({
                            projects: data.projects.map((item, idx) =>
                              idx === i ? { ...item, name } : item,
                            ),
                          })
                      : undefined
                  }
                  className="font-display text-2xl tracking-tight"
                />
                <Editable
                  as="p"
                  multiline
                  value={p.summary}
                  placeholder="What it is, for whom, what changed."
                  onChange={
                    edit
                      ? (summary) =>
                          edit({
                            projects: data.projects.map((item, idx) =>
                              idx === i ? { ...item, summary } : item,
                            ),
                          })
                      : undefined
                  }
                  className="mt-2 text-sm text-muted"
                />
                {edit ? (
                  <Editable
                    as="p"
                    multiline
                    value={p.highlights.join("\n")}
                    placeholder="One highlight per line"
                    onChange={(value) =>
                      edit({
                        projects: data.projects.map((item, idx) =>
                          idx === i
                            ? {
                                ...item,
                                highlights: value
                                  .split("\n")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : item,
                        ),
                      })
                    }
                    className="mt-3 text-sm text-muted"
                  />
                ) : p.highlights.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
                    {p.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            {edit ? (
              <button
                type="button"
                className="no-print text-xs text-subtle hover:text-fg"
                onClick={() =>
                  edit({
                    projects: [
                      ...data.projects,
                      { name: "New project", summary: "", highlights: [] },
                    ],
                  })
                }
              >
                Add project
              </button>
            ) : null}
          </section>
        )}
        {(data.experience.length > 0 || edit) && (
          <section className="space-y-4">
            <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Experience</h3>
            {data.experience.map((e, i) => (
              <div key={i} className="space-y-1">
                <div className="flex flex-wrap gap-2">
                  <Editable
                    as="span"
                    value={e.role}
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
                  <span className="text-muted">·</span>
                  <Editable
                    as="span"
                    value={e.org}
                    placeholder="Org"
                    onChange={
                      edit
                        ? (org) =>
                            edit({
                              experience: data.experience.map((item, idx) =>
                                idx === i ? { ...item, org } : item,
                              ),
                            })
                        : undefined
                    }
                    className="font-medium"
                  />
                </div>
                <Editable
                  as="p"
                  value={e.period}
                  placeholder="2024 – 2025"
                  onChange={
                    edit
                      ? (period) =>
                          edit({
                            experience: data.experience.map((item, idx) =>
                              idx === i ? { ...item, period } : item,
                            ),
                          })
                      : undefined
                  }
                  className="text-xs text-subtle"
                />
                <Editable
                  as="p"
                  multiline
                  value={e.detail}
                  placeholder="What you actually did."
                  onChange={
                    edit
                      ? (detail) =>
                          edit({
                            experience: data.experience.map((item, idx) =>
                              idx === i ? { ...item, detail } : item,
                            ),
                          })
                      : undefined
                  }
                  className="text-sm text-muted"
                />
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
                      { role: "Role", org: "Org", period: "", detail: "" },
                    ],
                  })
                }
              >
                Add experience
              </button>
            ) : null}
          </section>
        )}
        {(data.contact.email || data.contact.website || data.contact.note || edit) && (
          <section className="space-y-2">
            <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Contact</h3>
            {edit ? (
              <div className="space-y-1">
                <Editable
                  as="p"
                  value={data.contact.email ?? ""}
                  placeholder="email"
                  onChange={(email) => edit({ contact: { ...data.contact, email } })}
                  className="text-sm text-muted"
                />
                <Editable
                  as="p"
                  value={data.contact.website ?? ""}
                  placeholder="website"
                  onChange={(website) => edit({ contact: { ...data.contact, website } })}
                  className="text-sm text-muted"
                />
                <Editable
                  as="p"
                  value={data.contact.note ?? ""}
                  placeholder="note"
                  onChange={(note) => edit({ contact: { ...data.contact, note } })}
                  className="text-sm text-muted"
                />
              </div>
            ) : (
              <p className="text-sm text-muted">
                {[data.contact.email, data.contact.website, data.contact.note]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </section>
        )}
      </div>
    </article>
  );
}
