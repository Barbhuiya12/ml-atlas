import type { AlgoMeta } from '../../types/module';

export const meta: AlgoMeta = {
  id: 'linear-algebra-svd',
  slug: 'linear-algebra-svd',
  title: 'Vectors, Projections, Gram-Schmidt & SVD',
  shortTitle: 'Linear Algebra & SVD',
  stage: 0,
  year: 1873,
  lastResearched: '2026-12-21',
  tags: ['linear-algebra', 'svd', 'gram-schmidt', 'projections', 'eigenvalues', 'eckart-young'],
  difficulty: 'foundations',
  prerequisites: [],
  lineageParentIds: [],
  summary:
    'Geometric view of linear maps, orthonormal bases via Modified Gram-Schmidt, symmetric eigendecomposition, SVD, and Eckart-Young rank-k matrix approximation.',
  sources: [
    {
      kind: 'book',
      title: 'Mathematics for Machine Learning',
      authors: 'M. P. Deisenroth, A. A. Faisal, C. S. Ong',
      year: 2020,
      venueOrPublisher: 'Cambridge University Press (Open Access)',
      sectionOrChapter: 'Ch. 2, Ch. 3 (3.1–3.8), Ch. 4 (4.1–4.6)',
      url: 'https://mml-book.github.io/book/mml-book.pdf',
    },
    {
      kind: 'book',
      title: 'Deep Learning',
      authors: 'I. Goodfellow, Y. Bengio, A. Courville',
      year: 2016,
      venueOrPublisher: 'MIT Press (Open Access)',
      sectionOrChapter: 'Ch. 2 (2.1–2.12)',
      url: 'https://www.deeplearningbook.org/contents/linear_algebra.html',
    },
    {
      kind: 'book',
      title: 'Probabilistic Machine Learning: An Introduction',
      authors: 'K. P. Murphy',
      year: 2022,
      venueOrPublisher: 'MIT Press (Open Access)',
      sectionOrChapter: 'Ch. 7 (7.1–7.7)',
      url: 'https://probml.github.io/pml-book/book1.html',
    },
  ],
  hasInteractiveLab: true,
};
