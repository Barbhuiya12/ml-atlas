import type { AlgoMeta } from '../../types/module';

export const meta: AlgoMeta = {
  id: 'optimization-sgd-adamw',
  slug: 'optimization-sgd-adamw',
  title: 'Finding the Bottom: SGD, Momentum & AdamW',
  shortTitle: 'SGD, Momentum & AdamW',
  stage: 0,
  year: 2017,
  lastResearched: '2026-12-21',
  tags: ['optimization', 'sgd', 'momentum', 'rmsprop', 'adamw', 'cosine-warmup'],
  difficulty: 'foundations',
  prerequisites: ['matrix-calculus-autograd'],
  lineageParentIds: ['matrix-calculus-autograd'],
  summary:
    'Race SGD, Momentum, RMSProp, and AdamW across valleys and canyons to see how modern optimizers reach the lowest error quickly and smoothly.',
  sources: [
    {
      kind: 'book',
      title: 'Mathematics for Machine Learning',
      authors: 'M. P. Deisenroth, A. A. Faisal, C. S. Ong',
      year: 2020,
      venueOrPublisher: 'Cambridge University Press (Open Access)',
      sectionOrChapter: 'Ch. 7 (7.1–7.3)',
      url: 'https://mml-book.github.io/book/mml-book.pdf',
    },
    {
      kind: 'paper',
      title: 'Adam: A Method for Stochastic Optimization',
      authors: 'D. P. Kingma, J. Ba',
      year: 2014,
      venueOrPublisher: 'ICLR 2015',
      arxivId: '1412.6980',
      url: 'https://arxiv.org/abs/1412.6980',
    },
    {
      kind: 'paper',
      title: 'Decoupled Weight Decay Regularization',
      authors: 'I. Loshchilov, F. Hutter',
      year: 2019,
      venueOrPublisher: 'ICLR',
      arxivId: '1711.05101',
      url: 'https://arxiv.org/abs/1711.05101',
    },
  ],
  hasInteractiveLab: true,
};
