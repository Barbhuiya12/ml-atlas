import type { AlgoMeta } from '../../types/module';

export const meta: AlgoMeta = {
  id: 'probability-gaussians-bayes',
  slug: 'probability-gaussians-bayes',
  title: "Probability, Bell Curves & Bayes' Rule",
  shortTitle: 'Probability & Bayes',
  stage: 0,
  year: 1763,
  lastResearched: '2026-12-21',
  tags: ['probability', 'gaussian', 'bayes', 'mle', 'map', 'bell-curve'],
  difficulty: 'foundations',
  prerequisites: ['linear-algebra-svd'],
  lineageParentIds: ['linear-algebra-svd'],
  summary:
    "See how Bayes' rule updates beliefs with new evidence, how bell curves stretch in 2D, and why blending prior beliefs (MAP) beats naive guessing (MLE).",
  sources: [
    {
      kind: 'book',
      title: 'Mathematics for Machine Learning',
      authors: 'M. P. Deisenroth, A. A. Faisal, C. S. Ong',
      year: 2020,
      venueOrPublisher: 'Cambridge University Press (Open Access)',
      sectionOrChapter: 'Ch. 6 (6.1–6.6)',
      url: 'https://mml-book.github.io/book/mml-book.pdf',
    },
    {
      kind: 'book',
      title: 'Probabilistic Machine Learning: An Introduction',
      authors: 'K. P. Murphy',
      year: 2022,
      venueOrPublisher: 'MIT Press (Open Access)',
      sectionOrChapter: 'Ch. 2–4',
      url: 'https://probml.github.io/pml-book/book1.html',
    },
  ],
  hasInteractiveLab: true,
};
