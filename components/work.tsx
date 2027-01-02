"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";
import { site } from "@/content/site";
import { Reveal, SectionLabel } from "./reveal";
import { ProjectModal, type ProjectModalLabels } from "./project-modal";

/** Cards shown before the "Show all" button on the home page. */
const FIRST = 8;

export function Work({ projects, embedded = false, labels, cta = site.work.cta }: { projects: Project[]; embedded?: boolean; labels?: ProjectModalLabels; cta?: string }) {
  const [open, setOpen] = useState<Project | null>(null);
  const [all, setAll] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const shown = embedded || all ? projects : projects.slice(0, FIRST);
  const badge = (type: Project["type"]) => (type === "client" ? labels?.client ?? site.ui.client : type === "own" ? labels?.own ?? site.ui.own : labels?.concept ?? site.ui.concept);

  // After "Show all", move keyboard focus to the first new card.
  useEffect(() => {
    if (all) grid.current?.querySelectorAll<HTMLElement>("article button")[FIRST]?.focus({ preventScroll: true });
  }, [all]);
  if (!projects.length) return null;

  return (
    <section id={embedded ? undefined : "work"} className={embedded ? "" : "px-4 py-20 md:px-8 md:py-28"}>
      <div className={embedded ? "" : "mx-auto max-w-7xl"}>
        {!embedded && (
          <>
            <Reveal><SectionLabel n="03">{site.work.title}</SectionLabel></Reveal>
            <Reveal>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="max-w-3xl font-display text-5xl uppercase leading-[.9] sm:text-6xl md:text-7xl">A closer look at the work.</h2>
                <p className="max-w-md text-sm leading-relaxed opacity-75">{site.work.description}</p>
              </div>
            </Reveal>
          </>
        )}

        <div ref={grid} className="mt-10 grid gap-5 md:grid-cols-2">
          {shown.map((project, index) => (
            <Reveal key={project.id} delay={(index % 2) * 0.06}>
              <article className="h-full overflow-hidden rounded-2xl border border-ink bg-paper">
                <div className="relative aspect-[16/10] overflow-hidden border-b border-ink bg-sand">
                  <Image src={project.image} alt={project.imageAlt} fill sizes="(min-width:768px) 48vw, 94vw" className="object-cover transition-transform duration-500 hover:scale-[1.02]" />
                  <span className="absolute left-3 bottom-3 rounded-full border border-ink bg-paper px-3 py-1 font-mono text-[9px] uppercase tracking-widest">
                    {badge(project.type)}
                  </span>
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-ink/35 px-3 py-1 font-mono text-[9px] uppercase tracking-wider">{tag}</span>
                    ))}
                  </div>
                  <h3 className="mt-4 font-display text-4xl uppercase leading-none sm:text-5xl">{project.title}</h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed opacity-80">{project.outcome}</p>
                  {project.result.trim() && <p className="mt-2 truncate text-sm font-semibold text-accent">{project.result}</p>}
                  <button
                    onClick={() => setOpen(project)}
                    className="group mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-5 py-3 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper"
                  >
                    {project.type === "concept" && !embedded ? site.work.studyCta : cta}<ArrowUpRight size={17} className="transition-transform group-hover:rotate-45" aria-hidden />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        {shown.length < projects.length && (
          <div className="mt-10 flex justify-center">
            <button onClick={() => setAll(true)} className="inline-flex min-h-11 items-center rounded-full border border-ink px-7 py-4 text-base font-semibold transition-colors hover:bg-ink hover:text-paper">
              {site.work.more.replace("{n}", String(projects.length))}
            </button>
          </div>
        )}
      </div>
      <AnimatePresence>{open && <ProjectModal key={open.id} project={open} labels={labels} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
