import { ArrowRight, ExternalLink, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LESSON_COURSE_NOTES, OPEN_COURSE_MAP } from '../data/openCourses';

export function OpenCourseNotes({
  slug,
  variant = 'compact',
}: {
  slug: string;
  variant?: 'compact' | 'full';
}) {
  const notes = LESSON_COURSE_NOTES[slug] ?? [];
  if (notes.length === 0) return null;

  if (variant === 'compact') {
    return (
      <section className="not-prose mt-5 overflow-hidden rounded-xl border border-line bg-subtle/40 dark:border-night-line dark:bg-night-subtle/40">
        <div className="flex items-center justify-between gap-2 border-b border-line/70 px-4 py-2.5 dark:border-night-line">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink dark:text-slate-100">
            <GraduationCap className="h-3.5 w-3.5 text-accent dark:text-accent-light" />
            Key mental models from open-source courses
          </div>
          <Link
            to="/courses"
            className="text-[11px] font-medium text-accent hover:underline dark:text-accent-light"
          >
            All courses
          </Link>
        </div>
        <div className="divide-y divide-line/60 dark:divide-night-line">
          {notes.map((note) => {
            const course = OPEN_COURSE_MAP[note.courseId];
            if (!course) return null;
            return (
              <div key={note.courseId} className="px-4 py-3 text-xs leading-relaxed">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-surface px-2 py-0.5 font-semibold text-ink ring-1 ring-line dark:bg-night-surface dark:text-white dark:ring-night-line">
                      {course.name}
                    </span>
                    <span className="text-[11px] text-muted dark:text-slate-400">
                      {note.lectureTopic}
                    </span>
                  </div>
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline dark:text-accent-light"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="text-zinc-700 dark:text-slate-300">{note.takeaway}</p>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-xl font-semibold text-ink dark:text-white">
          Free open-source university &amp; community courses
        </h3>
        <Link
          to="/courses"
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline dark:text-accent-light"
        >
          Browse all 36 open courses
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="space-y-2.5">
        {notes.map((note) => {
          const course = OPEN_COURSE_MAP[note.courseId];
          if (!course) return null;
          return (
            <a
              key={note.courseId}
              href={course.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5 transition hover:border-accent/50 hover:bg-subtle/40 dark:border-night-line dark:bg-night-surface dark:hover:border-accent-light/50 dark:hover:bg-night-subtle/50"
            >
              <div className="mt-0.5 rounded-lg bg-subtle p-1.5 text-accent dark:bg-night-subtle dark:text-accent-light">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-ink group-hover:text-accent dark:text-slate-100 dark:group-hover:text-accent-light">
                    {course.name}
                  </span>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted opacity-60 group-hover:opacity-100 dark:text-slate-400" />
                </div>
                <div className="mt-0.5 text-xs text-muted dark:text-slate-400">
                  {course.institution} · {course.instructors} · {course.format}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 dark:text-slate-300">
                  <span className="font-semibold text-ink dark:text-slate-100">
                    {note.lectureTopic}:
                  </span>{' '}
                  {note.takeaway}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
