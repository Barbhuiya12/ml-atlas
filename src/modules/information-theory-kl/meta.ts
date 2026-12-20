import type { AlgoMeta } from '../../types/module';

export const meta: AlgoMeta = {
  id: 'information-theory-kl',
  slug: 'information-theory-kl',
  title: 'Measuring Surprise: Entropy & KL Divergence',
  shortTitle: 'Entropy & KL',
  stage: 0,
  year: 1948,
  lastResearched: '2026-12-21',
  tags: ['information-theory', 'entropy', 'kl-divergence', 'cross-entropy', 'bits'],
  difficulty: 'foundations',
  prerequisites: ['probability-gaussians-bayes'],
  lineageParentIds: ['probability-gaussians-bayes'],
  summary:
    'Understand surprise in bits, why Cross-Entropy punishes overconfident mistakes, and how KL divergence measures the gap between truth and a model guess.',
  sources: [
    {
      kind: 'book',
      title: 'Deep Learning',
      authors: 'I. Goodfellow, Y. Bengio, A. Courville',
      year: 2016,
      venueOrPublisher: 'MIT Press (Open Access)',
      sectionOrChapter: 'Ch. 3.13',
      url: 'https://www.deeplearningbook.org/contents/prob.html',
    },
    {
      kind: 'book',
      title: 'Probabilistic Machine Learning: An Introduction',
      authors: 'K. P. Murphy',
      year: 2022,
      venueOrPublisher: 'MIT Press (Open Access)',
      sectionOrChapter: 'Ch. 6',
      url: 'https://probml.github.io/pml-book/book1.html',
    },
  ],
  hasInteractiveLab: true,
};
