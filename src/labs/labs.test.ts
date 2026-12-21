import { describe, expect, it } from 'vitest';
import roadmap from '../data/roadmap.json';
import { LESSON_COURSE_NOTES, OPEN_COURSE_MAP, OPEN_COURSES } from '../data/openCourses';
import { PYTHON_EXERCISES } from '../data/pythonExercises';
import { CHAPTER_VISUAL_GUIDES } from '../data/visualGlossary';
import { STAGE_CHAPTER_SLUGS } from '../data/chapters';
import { STAGE1_CHAPTERS } from '../data/chapters/stage1';
import { STAGE2_CHAPTERS } from '../data/chapters/stage2';
import { STAGE3_CHAPTERS } from '../data/chapters/stage3';
import { STAGE4_CHAPTERS } from '../data/chapters/stage4';
import { STAGE5_CHAPTERS } from '../data/chapters/stage5';
import { STAGE6_CHAPTERS } from '../data/chapters/stage6';
import {
  bsplineBasis,
  ddpmForwardSample,
  otFlowInterpolate,
  scaledDotProductAttention,
  uniformClampedKnots,
} from '../lib/mathEngine';

const ALL_STAGE_CHAPTERS = {
  ...STAGE1_CHAPTERS,
  ...STAGE2_CHAPTERS,
  ...STAGE3_CHAPTERS,
  ...STAGE4_CHAPTERS,
  ...STAGE5_CHAPTERS,
  ...STAGE6_CHAPTERS,
};

const STAGE0_SLUGS = new Set([
  'linear-algebra-svd',
  'matrix-calculus-autograd',
  'probability-gaussians-bayes',
  'information-theory-kl',
  'optimization-sgd-adamw',
]);

describe('full 39-chapter curriculum integrity & lab math', () => {
  it('ensures all 39 roadmap slugs map to a live chapter with worked examples and quizzes', () => {
    expect(roadmap.length).toBe(39);
    for (const item of roadmap) {
      if (STAGE0_SLUGS.has(item.slug)) continue;
      expect(STAGE_CHAPTER_SLUGS.has(item.slug)).toBe(true);
      const spec = ALL_STAGE_CHAPTERS[item.slug as keyof typeof ALL_STAGE_CHAPTERS];
      expect(spec, `Missing spec for ${item.slug}`).toBeDefined();
      expect(spec.mathFlow.length).toBeGreaterThanOrEqual(3);
      expect(spec.workedExample.steps.length).toBeGreaterThanOrEqual(2);
      expect(spec.quiz.length).toBe(3);
    }
  });

  it('verifies Lasso soft-thresholding snaps small weights to exact zero', () => {
    const soft = (z: number, g: number) => (z > g ? z - g : z < -g ? z + g : 0);
    expect(soft(0.35, 0.5)).toBe(0);
    expect(soft(-0.2, 0.5)).toBe(0);
    expect(soft(1.4, 0.5)).toBeCloseTo(0.9, 9);
  });

  it('verifies Gini impurity bounds and CNN receptive field growth', () => {
    const gini = (p1: number) => 1 - p1 * p1 - (1 - p1) * (1 - p1);
    expect(gini(1)).toBeCloseTo(0, 9);
    expect(gini(0.5)).toBeCloseTo(0.5, 9);

    // Two 3x3 stride-1 convs give 5x5 receptive field
    let rf = 1;
    let jump = 1;
    for (let l = 0; l < 2; l++) {
      rf += (3 - 1) * jump;
      jump *= 1;
    }
    expect(rf).toBe(5);
  });

  it('verifies causal attention masking, DDPM endpoints, and OT flow line', () => {
    const Q = [[1, 0], [0, 1]];
    const K = [[1, 0], [0, 1]];
    const V = [[1, 2], [3, 4]];
    const mask = [[0, -1e9], [0, 0]];
    const { weights } = scaledDotProductAttention(Q, K, V, mask);
    expect(weights[0][1]).toBeLessThan(1e-6);
    expect(weights[0][0]).toBeCloseTo(1, 6);

    expect(ddpmForwardSample([1, 2], [9, 9], 1)).toEqual([1, 2]);
    expect(otFlowInterpolate([0, 0], [4, 2], 0.5)).toEqual([2, 1]);
  });

  it('verifies GRPO advantage mean = 0 and KAN B-spline partition of unity', () => {
    const rewards = [1, 1, 0, 0];
    const mean = rewards.reduce((a, b) => a + b, 0) / rewards.length;
    const std = Math.sqrt(rewards.reduce((s, r) => s + (r - mean) ** 2, 0) / rewards.length);
    const adv = rewards.map((r) => (r - mean) / std);
    expect(adv.reduce((a, b) => a + b, 0)).toBeCloseTo(0, 9);
    expect(adv[0]).toBeCloseTo(1, 9);
    expect(adv[2]).toBeCloseTo(-1, 9);

    const knots = uniformClampedKnots(6, 3);
    const sum = Array.from({ length: 6 }, (_, i) => bsplineBasis(i, 3, 0.37, knots)).reduce(
      (a, b) => a + b,
      0
    );
    expect(sum).toBeCloseTo(1, 9);
  });

  it('provides a Python coding exercise with 3 tests for every single one of the 39 lessons', () => {
    expect(Object.keys(PYTHON_EXERCISES).length).toBe(39);
    for (const item of roadmap) {
      const ex = PYTHON_EXERCISES[item.slug];
      expect(ex, `Missing Python exercise for ${item.slug}`).toBeDefined();
      expect(ex.starterCode.length).toBeGreaterThan(20);
      expect(ex.solutionCode.length).toBeGreaterThan(20);
      expect(ex.hint.length).toBeGreaterThan(10);
      expect(ex.tests.length).toBe(3);
    }
  });

  it('provides visual term guides and theory breakdowns for all 34 Stage 1–6 chapters', () => {
    expect(STAGE_CHAPTER_SLUGS.size).toBe(34);
    for (const slug of STAGE_CHAPTER_SLUGS) {
      const guide = CHAPTER_VISUAL_GUIDES[slug];
      expect(guide, `Missing visual guide for ${slug}`).toBeDefined();
      expect(guide.terms.length).toBeGreaterThanOrEqual(3);
      expect(guide.theoryWhy.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('maps all 39 lessons to verified open-source courses with HTTPS URLs', () => {
    expect(OPEN_COURSES.length).toBe(36);
    for (const course of OPEN_COURSES) {
      expect(course.url.startsWith('https://')).toBe(true);
    }
    for (const item of roadmap) {
      const notes = LESSON_COURSE_NOTES[item.slug];
      expect(notes, `Missing open-course notes for ${item.slug}`).toBeDefined();
      expect(notes.length).toBeGreaterThanOrEqual(2);
      for (const note of notes) {
        expect(OPEN_COURSE_MAP[note.courseId], `Unknown courseId ${note.courseId}`).toBeDefined();
      }
    }
  });
});
