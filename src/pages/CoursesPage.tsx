import { ExternalLink, GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COURSE_CATEGORIES, OPEN_COURSES, type CourseCategory } from '../data/openCourses';
import { getModuleBySlug } from '../lib/registry';

export function CoursesPage() {
  const [selected, setSelected] = useState<'All' | CourseCategory>('All');

  const filtered =
    selected === 'All'
      ? OPEN_COURSES
      : OPEN_COURSES.filter((course) => course.category === selected);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1 text-xs font-medium text-accent dark:bg-night-subtle dark:text-accent-light">
          <GraduationCap className="h-3.5 w-3.5" />
          36 verified free resources
        </div>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink dark:text-white sm:text-4xl">
          Open-Source Course Library
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted dark:text-slate-300 sm:text-base">
          Every ML Atlas chapter weaves together the best mental models from freely available
          university lectures, visual essays, and open-access textbooks. Pick any course below to
          explore the original lectures or jump straight into the matching interactive lesson.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-1.5 border-b border-line pb-3 dark:border-night-line">
        {(['All', ...COURSE_CATEGORIES] as const).map((cat) => {
          const active = selected === cat;
          const count =
            cat === 'All'
              ? OPEN_COURSES.length
              : OPEN_COURSES.filter((c) => c.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-ink text-white dark:bg-white dark:text-ink'
                  : 'text-muted hover:bg-subtle hover:text-ink dark:text-slate-400 dark:hover:bg-night-subtle dark:hover:text-white'
              }`}
            >
              {cat} <span className="opacity-65">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((course) => (
          <article
            key={course.id}
            className="flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-stone-400 dark:border-night-line dark:bg-night-surface dark:hover:border-slate-500"
          >
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-accent dark:bg-blue-950/60 dark:text-accent-light">
                {course.category}
              </span>
              <span className="rounded-full bg-subtle px-2 py-0.5 text-muted dark:bg-night-subtle dark:text-slate-300">
                {course.format}
              </span>
            </div>
            <h2 className="mt-2.5 font-serif text-lg font-semibold leading-snug text-ink dark:text-white">
              {course.name}
            </h2>
            <div className="mt-0.5 text-xs text-muted dark:text-slate-400">
              {course.institution} · {course.instructors}
            </div>
            <p className="mt-2.5 flex-1 text-xs leading-relaxed text-zinc-700 dark:text-slate-300">
              {course.summary}
            </p>

            {course.lessonSlugs.length > 0 && (
              <div className="mt-3.5 border-t border-line/60 pt-3 dark:border-night-line">
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted dark:text-slate-400">
                  Interactive lessons using this course
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {course.lessonSlugs.map((slug) => {
                    const entry = getModuleBySlug(slug);
                    if (!entry) return null;
                    return (
                      <Link
                        key={slug}
                        to={`/algo/${slug}`}
                        className="rounded-md border border-line bg-subtle/60 px-2 py-0.5 text-[11px] font-medium text-ink transition hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-subtle dark:text-slate-200 dark:hover:text-accent-light"
                      >
                        {entry.shortTitle}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-4">
              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-subtle/40 px-3 py-1.5 text-xs font-medium text-accent transition hover:border-accent hover:bg-blue-50/60 dark:border-night-line dark:bg-night-subtle dark:text-accent-light dark:hover:border-accent-light"
              >
                Open free course
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
