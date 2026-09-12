import { Editable, splitList } from "@/components/editable";
import type { MvpData } from "@/lib/types";

export function MvpDoc({
  data,
  onChange,
}: {
  data: MvpData;
  onChange?: (data: MvpData) => void;
}) {
  const edit = onChange
    ? (patch: Partial<MvpData>) => onChange({ ...data, ...patch })
    : undefined;

  return (
    <article className="print-sheet space-y-8 rounded-xl bg-card p-6 shadow-border sm:p-8">
      <header className="space-y-2">
        <p className="text-xs tracking-[0.16em] text-subtle uppercase">MVP brief</p>
        <Editable
          as="h2"
          value={data.name}
          placeholder="Product name"
          onChange={edit ? (name) => edit({ name }) : undefined}
          className="font-display text-4xl tracking-tight"
        />
        <Editable
          as="p"
          value={data.tagline}
          placeholder="One-line pitch"
          onChange={edit ? (tagline) => edit({ tagline }) : undefined}
          className="text-lg text-muted"
        />
      </header>
      <Field title="Problem" value={data.problem} onChange={edit ? (problem) => edit({ problem }) : undefined} />
      <Field title="Solution" value={data.solution} onChange={edit ? (solution) => edit({ solution }) : undefined} />
      <Field title="Audience" value={data.audience} onChange={edit ? (audience) => edit({ audience }) : undefined} />
      <Field
        title="Positioning"
        value={data.positioning}
        onChange={edit ? (positioning) => edit({ positioning }) : undefined}
      />
      <section className="space-y-3">
        <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Features</h3>
        <ul className="space-y-3">
          {data.features.map((f, i) => (
            <li key={i}>
              <Editable
                as="p"
                value={f.title}
                placeholder="Feature"
                onChange={
                  edit
                    ? (title) =>
                        edit({
                          features: data.features.map((item, idx) =>
                            idx === i ? { ...item, title } : item,
                          ),
                        })
                    : undefined
                }
                className="font-medium"
              />
              <Editable
                as="p"
                multiline
                value={f.detail}
                placeholder="What it does"
                onChange={
                  edit
                    ? (detail) =>
                        edit({
                          features: data.features.map((item, idx) =>
                            idx === i ? { ...item, detail } : item,
                          ),
                        })
                    : undefined
                }
                className="text-sm text-muted"
              />
            </li>
          ))}
        </ul>
        {edit ? (
          <button
            type="button"
            className="no-print text-xs text-subtle hover:text-fg"
            onClick={() =>
              edit({ features: [...data.features, { title: "New feature", detail: "" }] })
            }
          >
            Add feature
          </button>
        ) : null}
      </section>
      <section className="space-y-3">
        <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Stack</h3>
        {edit ? (
          <Editable
            as="p"
            value={data.stack.join(" · ")}
            placeholder="React · Postgres · …"
            onChange={(value) => edit({ stack: splitList(value) })}
            className="text-sm text-muted"
          />
        ) : data.stack.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {data.stack.map((s) => (
              <span key={s} className="rounded-full bg-fill px-3 py-1 text-xs text-muted">
                {s}
              </span>
            ))}
          </div>
        ) : null}
      </section>
      <section className="space-y-3">
        <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Plan</h3>
        <ol className="space-y-2">
          {data.plan.map((p, i) => (
            <li key={i} className="grid grid-cols-[6rem_1fr] gap-3 text-sm">
              <Editable
                as="span"
                value={p.day}
                placeholder="Day 1"
                onChange={
                  edit
                    ? (day) =>
                        edit({
                          plan: data.plan.map((item, idx) => (idx === i ? { ...item, day } : item)),
                        })
                    : undefined
                }
                className="font-mono text-subtle"
              />
              <Editable
                as="span"
                value={p.focus}
                placeholder="Focus"
                onChange={
                  edit
                    ? (focus) =>
                        edit({
                          plan: data.plan.map((item, idx) =>
                            idx === i ? { ...item, focus } : item,
                          ),
                        })
                    : undefined
                }
              />
            </li>
          ))}
        </ol>
        {edit ? (
          <button
            type="button"
            className="no-print text-xs text-subtle hover:text-fg"
            onClick={() => edit({ plan: [...data.plan, { day: `Day ${data.plan.length + 1}`, focus: "" }] })}
          >
            Add day
          </button>
        ) : null}
      </section>
      <section className="space-y-3">
        <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Risks</h3>
        {edit ? (
          <Editable
            as="p"
            multiline
            value={data.risks.join("\n")}
            placeholder="One risk per line"
            onChange={(value) => edit({ risks: value.split("\n").map((s) => s.trim()).filter(Boolean) })}
            className="text-sm text-muted"
          />
        ) : data.risks.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            {data.risks.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        ) : null}
      </section>
      <Field title="Pitch" value={data.pitch} onChange={edit ? (pitch) => edit({ pitch }) : undefined} />
    </article>
  );
}

function Field({
  title,
  value,
  onChange,
}: {
  title: string;
  value: string;
  onChange?: (value: string) => void;
}) {
  if (!value && !onChange) return null;
  return (
    <section className="space-y-2">
      <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">{title}</h3>
      <Editable
        as="p"
        multiline
        value={value}
        placeholder={title}
        onChange={onChange}
        className="text-pretty text-sm leading-relaxed text-muted"
      />
    </section>
  );
}
