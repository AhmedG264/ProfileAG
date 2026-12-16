import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import * as api from "@workspace/api-client-react";
import { Modal, Status, categories } from "../Shared";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
type Entry = api.Project | api.Experience;
export default function Manage() {
  const [tab, T] = useState(location.hash === "#experience" ? 1 : 0),
    [item, I] = useState<Entry | null | undefined>(),
    [error, E] = useState(""),
    [busy, B] = useState(false);
  const projects = api.useListProjects(),
    experience = api.useListExperiences(),
    messages = api.useListContactMessages(),
    client = useQueryClient();
  const cp = api.useCreateProject(),
    up = api.useUpdateProject(),
    dp = api.useDeleteProject(),
    ce = api.useCreateExperience(),
    ue = api.useUpdateExperience(),
    de = api.useDeleteExperience();
  const list = tab ? experience : projects,
    title = tab ? "experience" : "project";
  async function run(work: () => Promise<unknown>) {
    B(true);
    E("");
    try {
      await work();
      await Promise.all(
        [
          api.getListProjectsQueryKey(),
          api.getListExperiencesQueryKey(),
          api.getGetPortfolioSummaryQueryKey(),
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
      I(undefined);
    } catch {
      E("Could not save changes. Please try again.");
    } finally {
      B(false);
    }
  }
  const form = useForm<Record<string, string>>();
  function open(entry: Entry | null) {
    E("");
    form.reset(
      entry
        ? Object.fromEntries(
            Object.entries(entry).map(([k, v]) => [
              k,
              Array.isArray(v) ? v.join("\n") : (v ?? ""),
            ]),
          )
        : {},
    );
    I(entry);
  }
  function save(v: Record<string, string>) {
    const displayOrder = Number(v.displayOrder || 0);
    if (tab) {
      const data = {
        role: v.role!,
        company: v.company!,
        period: v.period!,
        summary: v.summary!,
        highlights: (v.highlights || "").split("\n").filter(Boolean),
        displayOrder,
      };
      run(() =>
        item ? ue.mutateAsync({ id: item.id, data }) : ce.mutateAsync({ data }),
      );
    } else {
      const data = {
        name: v.name!,
        url: v.url!,
        category: v.category || categories[0]!,
        description: v.description || "",
        previewImage: v.previewImage || null,
        faviconUrl: v.faviconUrl || null,
        featured: Boolean(v.featured),
        displayOrder,
      };
      run(() =>
        item ? up.mutateAsync({ id: item.id, data }) : cp.mutateAsync({ data }),
      );
    }
  }
  return (
    <main className="manager">
      <Link href="/">← Portfolio</Link>
      <h2>Portfolio Manager</h2>
      <div className="row filters">
        {["Projects", "Experience", "Messages"].map((t, i) => (
          <button
            key={t}
            aria-pressed={i === tab}
            onClick={() => {
              T(i);
              E("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {error && item === undefined && <p role="alert">{error}</p>}
      {tab === 2 ? (
        <>
          <Status q={messages} />
          {messages.data?.map((m) => (
            <article key={m.id}>
              <small>{new Date(m.createdAt).toLocaleString()}</small>
              <h3>{m.subject}</h3>
              {m.name} · {m.email}
              <p>{m.message}</p>
            </article>
          ))}
        </>
      ) : (
        <>
          <button className="solid" onClick={() => open(null)}>
            + Add {title}
          </button>
          <Status q={list} />
          {list.data?.map((e) => (
            <article className="row" key={e.id}>
              <b>{"role" in e ? e.role + " · " + e.company : e.name}</b>
              <button onClick={() => open(e)}>Edit</button>
              <button
                disabled={busy}
                onClick={() =>
                  confirm(`Delete this ${title}?`) &&
                  run(() => (tab ? de : dp).mutateAsync({ id: e.id }))
                }
              >
                Delete
              </button>
            </article>
          ))}
        </>
      )}
      {item !== undefined && (
        <Modal close={() => !busy && I(undefined)}>
          <h3>
            {item ? "Edit" : "Add"} {title}
          </h3>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(save)}>
              {(tab
                ? [
                    "role",
                    "company",
                    "period",
                    "summary",
                    "highlights",
                    "displayOrder",
                  ]
                : [
                    "name",
                    "url",
                    "category",
                    "description",
                    "previewImage",
                    "faviconUrl",
                    "featured",
                    "displayOrder",
                  ]
              ).map((k) => {
                const props = {
                  ...form.register(k),
                  required: ![
                    "description",
                    "highlights",
                    "previewImage",
                    "faviconUrl",
                    "displayOrder",
                    "featured",
                  ].includes(k),
                };
                return (
                  <label key={k} style={{ display: "block" }}>
                    {k.replace(/[A-Z]/g, (x) => " " + x)}{" "}
                    {k === "highlights" && "(one per line)"}
                    {k === "category" ? (
                      <select {...props}>
                        {categories.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    ) : ["description", "summary", "highlights"].includes(k) ? (
                      <textarea {...props} />
                    ) : (
                      <input
                        {...props}
                        type={
                          k === "displayOrder"
                            ? "number"
                            : k === "featured"
                              ? "checkbox"
                              : ["url", "previewImage", "faviconUrl"].includes(
                                    k,
                                  )
                                ? "url"
                                : "text"
                        }
                        pattern={k === "url" ? "https?://.+" : undefined}
                      />
                    )}
                  </label>
                );
              })}
              {error && <p role="alert">{error}</p>}
              <button disabled={busy} className="solid">
                {busy ? "Saving…" : "Save changes"}
              </button>
            </form>
          </Form>
        </Modal>
      )}
    </main>
  );
}
