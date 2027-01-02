"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import type { Project } from "@/content/projects";
import { site } from "@/content/site";

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export type ProjectModalLabels = {
  close: string;
  visit: string;
  similar: string;
  challenge: string;
  did: string;
  result: string;
  concept: string;
  own: string;
  client: string;
  visitOwn: string;
  idea: string;
};

const englishLabels = (): ProjectModalLabels => ({
  close: site.ui.closeProject,
  visit: site.ui.visitProject,
  similar: site.ui.similarProject,
  challenge: site.ui.challenge,
  did: site.ui.whatIDid,
  result: site.ui.result,
  concept: site.ui.concept,
  own: site.ui.own,
  client: site.ui.client,
  visitOwn: site.ui.visitConcept,
  idea: site.ui.idea,
});

export function ProjectModal({ project, onClose, labels }: { project: Project; onClose: () => void; labels?: ProjectModalLabels }) {
  const copy = labels ?? englishLabels();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const root = ref.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.querySelector<HTMLElement>("[data-close]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== "Tab") return;
      const f = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        className="relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] border border-ink bg-paper p-5 sm:rounded-[2rem] md:p-8"
        initial={reduce ? false : { y: 60, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <button data-close onClick={onClose} aria-label={copy.close} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-ink bg-paper transition-transform hover:rotate-90 hover:bg-accent hover:text-onaccent">
          <X size={18} aria-hidden />
        </button>
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-ink bg-sand">
          <Image src={project.image} alt={project.imageAlt} fill sizes="(min-width:768px) 48rem, 100vw" className="object-cover" />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest">
          <span className="rounded-full bg-accent px-3 py-1 text-onaccent">{project.number}</span>
          {project.tags.map((t) => <span key={t} className="rounded-full border border-ink px-3 py-1">{t}</span>)}
          <span className="rounded-full bg-sand px-3 py-1">{project.type === "client" ? copy.client : project.type === "own" ? copy.own : copy.concept}</span>
          {project.placeholder && <span className="rounded-full bg-sand px-3 py-1">{site.ui.placeholder}</span>}
        </div>
        <h3 id="project-title" className="mt-4 font-display text-6xl uppercase leading-none md:text-7xl">{project.title}</h3>
        {project.description.trim() && (
          <section className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-widest">{project.type === "own" ? copy.idea : copy.challenge}</h4>
            <p className="mt-2 leading-relaxed opacity-80">{project.description}</p>
          </section>
        )}
        {project.whatIDid.length > 0 && (
          <section className="mt-5">
            <h4 className="font-mono text-xs uppercase tracking-widest">{copy.did}</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5">{project.whatIDid.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        )}
        {project.result.trim() && (
          <section className="mt-5">
            <h4 className="font-mono text-xs uppercase tracking-widest">{copy.result}</h4>
            <p className="mt-2 leading-relaxed">{project.result}</p>
          </section>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 py-3 font-semibold text-onaccent">{project.type === "own" ? copy.visitOwn : copy.visit}</a>
          )}
          <a href="#contact" onClick={onClose} className="inline-flex min-h-11 items-center rounded-full border border-ink px-6 py-3 font-semibold transition-colors hover:bg-ink hover:text-paper">{copy.similar}</a>
        </div>
      </motion.div>
    </motion.div>
  );
}
