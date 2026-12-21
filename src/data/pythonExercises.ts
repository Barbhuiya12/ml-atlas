import type { ExerciseTestCase } from '../lib/pyodideRunner';

export interface PythonExerciseSpec {
  slug: string;
  title: string;
  prompt: string;
  hint: string;
  starterCode: string;
  solutionCode: string;
  tests: ExerciseTestCase[];
}

export const PYTHON_EXERCISES: Record<string, PythonExerciseSpec> = {
  'linear-algebra-svd': {
    slug: 'linear-algebra-svd',
    title: 'Drop a Shadow (Vector Projection)',
    prompt: 'Implement project_onto(x, b) to return the orthogonal projection of 2D/ND vector x onto vector b.',
    hint: 'Compute dot(b, x) / dot(b, b), then multiply each element of b by that scalar.',
    starterCode: `def project_onto(x, b):
    # TODO: compute proj_b(x) = ((b . x) / (b . b)) * b
    return [0.0 for _ in b]

print(project_onto([3, 4], [1, 0]))
`,
    solutionCode: `def project_onto(x, b):
    bb = sum(bi * bi for bi in b)
    bx = sum(bi * xi for bi, xi in zip(b, x))
    scale = bx / bb
    return [scale * bi for bi in b]

print(project_onto([3, 4], [1, 0]))
`,
    tests: [
      { name: 'Projects [3, 4] onto x-axis [1, 0]', assertCode: 'r = project_onto([3, 4], [1, 0])\nassert abs(r[0] - 3) < 1e-6 and abs(r[1]) < 1e-6, f"Got {r}"' },
      { name: 'Projects [2, 2] onto [1, 1] unchanged', assertCode: 'r = project_onto([2, 2], [1, 1])\nassert abs(r[0] - 2) < 1e-6 and abs(r[1] - 2) < 1e-6, f"Got {r}"' },
      { name: 'Perpendicular vectors project to zero', assertCode: 'r = project_onto([0, 5], [2, 0])\nassert abs(r[0]) < 1e-6 and abs(r[1]) < 1e-6, f"Got {r}"' },
    ],
  },

  'matrix-calculus-autograd': {
    slug: 'matrix-calculus-autograd',
    title: 'One Neuron Learning Step',
    prompt: 'Implement neuron_step(x, w, y, lr) for y_hat = w * x and loss L = (y_hat - y)^2. Return the updated weight w_new.',
    hint: 'By the chain rule: grad = 2 * (w * x - y) * x, then w_new = w - lr * grad.',
    starterCode: `def neuron_step(x, w, y, lr):
    # Forward guess: y_hat = w * x
    # Loss: (y_hat - y) ** 2
    # TODO: compute gradient dL/dw and update w
    return w

print(neuron_step(x=2.0, w=0.5, y=2.0, lr=0.1))
`,
    solutionCode: `def neuron_step(x, w, y, lr):
    y_hat = w * x
    grad = 2.0 * (y_hat - y) * x
    return w - lr * grad

print(neuron_step(x=2.0, w=0.5, y=2.0, lr=0.1))
`,
    tests: [
      { name: 'Matches worked example (0.5 -> 0.9)', assertCode: 'r = neuron_step(2.0, 0.5, 2.0, 0.1)\nassert abs(r - 0.9) < 1e-6, f"Expected 0.9, got {r}"' },
      { name: 'Zero error leaves weight unchanged', assertCode: 'r = neuron_step(2.0, 1.0, 2.0, 0.1)\nassert abs(r - 1.0) < 1e-6, f"Expected 1.0, got {r}"' },
      { name: 'Lowers weight when prediction is too high', assertCode: 'r = neuron_step(1.0, 5.0, 2.0, 0.1)\nassert abs(r - 4.4) < 1e-6, f"Expected 4.4, got {r}"' },
    ],
  },

  'probability-gaussians-bayes': {
    slug: 'probability-gaussians-bayes',
    title: "Bayes' Rule Posterior",
    prompt: 'Implement bayes_posterior(prior, sensitivity, false_alarm) returning P(Condition | Positive test).',
    hint: 'true_pos = prior * sensitivity, false_pos = (1 - prior) * false_alarm, then return true_pos / (true_pos + false_pos).',
    starterCode: `def bayes_posterior(prior, sensitivity, false_alarm):
    # TODO: return P(H | E)
    return 0.0

print(round(bayes_posterior(0.01, 0.95, 0.05), 3))
`,
    solutionCode: `def bayes_posterior(prior, sensitivity, false_alarm):
    true_pos = prior * sensitivity
    false_pos = (1.0 - prior) * false_alarm
    return true_pos / (true_pos + false_pos)

print(round(bayes_posterior(0.01, 0.95, 0.05), 3))
`,
    tests: [
      { name: 'Rare disease paradox (~0.161)', assertCode: 'r = bayes_posterior(0.01, 0.95, 0.05)\nassert abs(r - 0.0095 / 0.059) < 1e-6, f"Got {r}"' },
      { name: '50/50 prior equals sensitivity when false_alarm = 1 - sens', assertCode: 'r = bayes_posterior(0.5, 0.9, 0.1)\nassert abs(r - 0.9) < 1e-6, f"Got {r}"' },
      { name: 'Zero false alarms gives 100% certainty', assertCode: 'r = bayes_posterior(0.02, 0.8, 0.0)\nassert abs(r - 1.0) < 1e-6, f"Got {r}"' },
    ],
  },

  'information-theory-kl': {
    slug: 'information-theory-kl',
    title: 'Shannon Entropy in Bits',
    prompt: 'Implement entropy_bits(probs) computing H(p) = -sum(p * log2(p)) while safely skipping any 0 probabilities.',
    hint: 'Loop over p in probs; if p > 0, subtract p * math.log2(p) from total.',
    starterCode: `import math

def entropy_bits(probs):
    # TODO: compute H(p) in bits (skip p == 0)
    return 0.0

print(entropy_bits([0.5, 0.25, 0.125, 0.125]))
`,
    solutionCode: `import math

def entropy_bits(probs):
    total = 0.0
    for p in probs:
        if p > 0:
            total -= p * math.log2(p)
    return total

print(entropy_bits([0.5, 0.25, 0.125, 0.125]))
`,
    tests: [
      { name: 'Certain event [1, 0] has 0 bits', assertCode: 'r = entropy_bits([1.0, 0.0])\nassert abs(r - 0.0) < 1e-6, f"Expected 0, got {r}"' },
      { name: 'Fair 4-way choice has 2.0 bits', assertCode: 'r = entropy_bits([0.25, 0.25, 0.25, 0.25])\nassert abs(r - 2.0) < 1e-6, f"Expected 2.0, got {r}"' },
      { name: 'Weather example gives 1.75 bits', assertCode: 'r = entropy_bits([0.5, 0.25, 0.125, 0.125])\nassert abs(r - 1.75) < 1e-6, f"Expected 1.75, got {r}"' },
    ],
  },

  'optimization-sgd-adamw': {
    slug: 'optimization-sgd-adamw',
    title: 'Momentum Update Step',
    prompt: 'Implement momentum_step(w, v, grad, lr, beta) returning the tuple (w_new, v_new).',
    hint: 'First update v_new = beta * v + (1 - beta) * grad, then w_new = w - lr * v_new.',
    starterCode: `def momentum_step(w, v, grad, lr=0.1, beta=0.9):
    # TODO: update velocity v_new and weight w_new
    return (w, v)

print(momentum_step(2.0, 0.0, 4.0, lr=0.1, beta=0.9))
`,
    solutionCode: `def momentum_step(w, v, grad, lr=0.1, beta=0.9):
    v_new = beta * v + (1.0 - beta) * grad
    w_new = w - lr * v_new
    return (w_new, v_new)

print(momentum_step(2.0, 0.0, 4.0, lr=0.1, beta=0.9))
`,
    tests: [
      { name: 'First step from v=0', assertCode: 'w, v = momentum_step(2.0, 0.0, 4.0, 0.1, 0.9)\nassert abs(v - 0.4) < 1e-6 and abs(w - 1.96) < 1e-6, f"Got {(w, v)}"' },
      { name: 'Zero gradient coasts with existing velocity', assertCode: 'w, v = momentum_step(1.0, 2.0, 0.0, 0.1, 0.5)\nassert abs(v - 1.0) < 1e-6 and abs(w - 0.9) < 1e-6, f"Got {(w, v)}"' },
      { name: 'Beta=0 reduces to plain SGD', assertCode: 'w, v = momentum_step(3.0, 9.0, 2.0, 0.5, 0.0)\nassert abs(v - 2.0) < 1e-6 and abs(w - 2.0) < 1e-6, f"Got {(w, v)}"' },
    ],
  },

  'bias-variance-ols': {
    slug: 'bias-variance-ols',
    title: 'Mean Squared Error (MSE)',
    prompt: 'Implement mse_loss(preds, targets) returning the average squared gap between predictions and targets.',
    hint: 'Sum (p - t) ** 2 for each pair and divide by len(targets).',
    starterCode: `def mse_loss(preds, targets):
    # TODO: return mean squared error
    return 0.0

print(mse_loss([1.0, 2.0], [3.0, 5.0]))
`,
    solutionCode: `def mse_loss(preds, targets):
    return sum((p - t) ** 2 for p, t in zip(preds, targets)) / len(targets)

print(mse_loss([1.0, 2.0], [3.0, 5.0]))
`,
    tests: [
      { name: 'Matches worked example MSE = 6.5', assertCode: 'assert abs(mse_loss([1.0, 2.0], [3.0, 5.0]) - 6.5) < 1e-6' },
      { name: 'Perfect predictions give 0.0', assertCode: 'assert abs(mse_loss([4, 5], [4, 5])) < 1e-6' },
      { name: 'Handles negative errors cleanly', assertCode: 'assert abs(mse_loss([2, 0], [0, 2]) - 4.0) < 1e-6' },
    ],
  },

  'ridge-lasso-elastic-net': {
    slug: 'ridge-lasso-elastic-net',
    title: 'Lasso Soft-Thresholding',
    prompt: 'Implement soft_threshold(z, gamma) that shrinks z toward 0 by gamma and snaps small values to exact 0.0.',
    hint: 'If z > gamma return z - gamma; if z < -gamma return z + gamma; otherwise return 0.0.',
    starterCode: `def soft_threshold(z, gamma):
    # TODO: shrink z by gamma or snap to 0
    return z

print(soft_threshold(0.35, 0.5), soft_threshold(1.4, 0.5))
`,
    solutionCode: `def soft_threshold(z, gamma):
    if z > gamma:
        return z - gamma
    if z < -gamma:
        return z + gamma
    return 0.0

print(soft_threshold(0.35, 0.5), soft_threshold(1.4, 0.5))
`,
    tests: [
      { name: 'Small positive snaps to 0', assertCode: 'assert soft_threshold(0.35, 0.5) == 0.0' },
      { name: 'Small negative snaps to 0', assertCode: 'assert soft_threshold(-0.2, 0.5) == 0.0' },
      { name: 'Large weight shrinks cleanly', assertCode: 'assert abs(soft_threshold(1.4, 0.5) - 0.9) < 1e-6 and abs(soft_threshold(-1.4, 0.5) + 0.9) < 1e-6' },
    ],
  },

  'logistic-softmax-regression': {
    slug: 'logistic-softmax-regression',
    title: 'Sigmoid Probability Function',
    prompt: 'Implement sigmoid(z) = 1 / (1 + e^-z) to map any raw score into (0, 1).',
    hint: 'Use math.exp(-z) inside the denominator.',
    starterCode: `import math

def sigmoid(z):
    # TODO: return 1 / (1 + exp(-z))
    return 0.5

print(round(sigmoid(2.0), 4))
`,
    solutionCode: `import math

def sigmoid(z):
    return 1.0 / (1.0 + math.exp(-z))

print(round(sigmoid(2.0), 4))
`,
    tests: [
      { name: 'sigmoid(0) == 0.5', assertCode: 'assert abs(sigmoid(0.0) - 0.5) < 1e-6' },
      { name: 'sigmoid(2) ≈ 0.8808', assertCode: 'assert abs(sigmoid(2.0) - 0.880797) < 1e-4' },
      { name: 'Symmetry: sigmoid(-z) = 1 - sigmoid(z)', assertCode: 'assert abs(sigmoid(-3.0) - (1 - sigmoid(3.0))) < 1e-6' },
    ],
  },

  'svm-kernel-trick': {
    slug: 'svm-kernel-trick',
    title: 'RBF Kernel Similarity',
    prompt: 'Implement rbf_kernel(x, y, gamma) = exp(-gamma * ||x - y||^2).',
    hint: 'Compute sq_dist = sum((a - b) ** 2 for a, b in zip(x, y)), then return math.exp(-gamma * sq_dist).',
    starterCode: `import math

def rbf_kernel(x, y, gamma=1.0):
    # TODO: return exp(-gamma * squared distance)
    return 0.0

print(round(rbf_kernel([0, 0], [1, 0], 1.0), 4))
`,
    solutionCode: `import math

def rbf_kernel(x, y, gamma=1.0):
    sq_dist = sum((a - b) ** 2 for a, b in zip(x, y))
    return math.exp(-gamma * sq_dist)

print(round(rbf_kernel([0, 0], [1, 0], 1.0), 4))
`,
    tests: [
      { name: 'Identical points return 1.0', assertCode: 'assert abs(rbf_kernel([2, 3], [2, 3], 1.5) - 1.0) < 1e-6' },
      { name: 'Unit distance with gamma=1 gives 1/e', assertCode: 'assert abs(rbf_kernel([0, 0], [1, 0], 1.0) - math.exp(-1)) < 1e-6' },
      { name: 'Is symmetric K(x, y) == K(y, x)', assertCode: 'assert abs(rbf_kernel([1, 2], [3, -1], 0.5) - rbf_kernel([3, -1], [1, 2], 0.5)) < 1e-6' },
    ],
  },

  'decision-trees-random-forests': {
    slug: 'decision-trees-random-forests',
    title: 'Gini Impurity Score',
    prompt: 'Implement gini_impurity(labels) returning 1 - sum(p_k^2) for a list of class labels.',
    hint: 'Count how often each unique label appears, divide by len(labels), square each probability, and subtract the sum from 1.',
    starterCode: `def gini_impurity(labels):
    # TODO: return 0.0 for pure groups, 0.5 for 50/50 binary mix
    return 0.0

print(gini_impurity([0, 0, 1, 1]))
`,
    solutionCode: `def gini_impurity(labels):
    if not labels:
        return 0.0
    counts = {}
    for lbl in labels:
        counts[lbl] = counts.get(lbl, 0) + 1
    n = len(labels)
    return 1.0 - sum((c / n) ** 2 for c in counts.values())

print(gini_impurity([0, 0, 1, 1]))
`,
    tests: [
      { name: 'Pure group returns 0.0', assertCode: 'assert abs(gini_impurity([1, 1, 1, 1])) < 1e-6' },
      { name: '50/50 binary mix returns 0.5', assertCode: 'assert abs(gini_impurity([0, 0, 1, 1]) - 0.5) < 1e-6' },
      { name: 'Equal 3-class mix returns 2/3', assertCode: 'assert abs(gini_impurity(["a", "b", "c"]) - 2/3) < 1e-6' },
    ],
  },

  'adaboost-gradient-boosting': {
    slug: 'adaboost-gradient-boosting',
    title: 'Gradient Boosting Residual Step',
    prompt: 'Implement boosting_residual_step(preds, targets, tree_out, lr) returning the updated predictions after adding lr * tree_out.',
    hint: 'Return [p + lr * h for p, h in zip(preds, tree_out)].',
    starterCode: `def boosting_residual_step(preds, tree_out, lr=0.5):
    # TODO: return updated ensemble predictions
    return preds

print(boosting_residual_step([150.0], [40.0], lr=0.5))
`,
    solutionCode: `def boosting_residual_step(preds, tree_out, lr=0.5):
    return [p + lr * h for p, h in zip(preds, tree_out)]

print(boosting_residual_step([150.0], [40.0], lr=0.5))
`,
    tests: [
      { name: 'Matches worked example (150 -> 170)', assertCode: 'assert abs(boosting_residual_step([150.0], [40.0], 0.5)[0] - 170.0) < 1e-6' },
      { name: 'Handles negative corrections', assertCode: 'assert abs(boosting_residual_step([10.0, 20.0], [-4.0, 2.0], 0.5)[0] - 8.0) < 1e-6' },
      { name: 'lr=0 leaves predictions untouched', assertCode: 'assert boosting_residual_step([1.0, 2.0], [99.0, 99.0], 0.0) == [1.0, 2.0]' },
    ],
  },

  'pca-kmeans-gmm-em': {
    slug: 'pca-kmeans-gmm-em',
    title: 'K-Means Center Update',
    prompt: 'Implement centroid_mean(points) returning the average [x, y] center of a list of 2D points.',
    hint: 'Average all p[0] values and all p[1] values separately.',
    starterCode: `def centroid_mean(points):
    # TODO: return [mean_x, mean_y]
    return [0.0, 0.0]

print(centroid_mean([[1, 2], [3, 6]]))
`,
    solutionCode: `def centroid_mean(points):
    n = len(points)
    return [sum(p[0] for p in points) / n, sum(p[1] for p in points) / n]

print(centroid_mean([[1, 2], [3, 6]]))
`,
    tests: [
      { name: 'Matches worked example [2.0, 4.0]', assertCode: 'r = centroid_mean([[1, 2], [3, 6]])\nassert abs(r[0] - 2.0) < 1e-6 and abs(r[1] - 4.0) < 1e-6' },
      { name: 'Single point returns itself', assertCode: 'assert centroid_mean([[5, -1]]) == [5.0, -1.0]' },
      { name: 'Balanced points center at origin', assertCode: 'r = centroid_mean([[-1, -1], [1, 1], [-1, 1], [1, -1]])\nassert abs(r[0]) < 1e-6 and abs(r[1]) < 1e-6' },
    ],
  },

  'mlp-backprop-graph': {
    slug: 'mlp-backprop-graph',
    title: 'Build a Tent Shape with Two ReLUs',
    prompt: 'Implement relu(x) and tent(x) = relu(x) - 2 * relu(x - 1).',
    hint: 'relu(x) is max(0.0, x).',
    starterCode: `def relu(x):
    # TODO: return max(0, x)
    return x

def tent(x):
    # TODO: return relu(x) - 2 * relu(x - 1)
    return 0.0

print([tent(x) for x in [0, 1, 2]])
`,
    solutionCode: `def relu(x):
    return max(0.0, x)

def tent(x):
    return relu(x) - 2.0 * relu(x - 1.0)

print([tent(x) for x in [0, 1, 2]])
`,
    tests: [
      { name: 'relu(-5) == 0 and relu(4) == 4', assertCode: 'assert relu(-5) == 0 and relu(4) == 4' },
      { name: 'tent peaks at 1.0 when x = 1', assertCode: 'assert abs(tent(1.0) - 1.0) < 1e-6' },
      { name: 'tent returns to 0 at x = 0 and x = 2', assertCode: 'assert abs(tent(0.0)) < 1e-6 and abs(tent(2.0)) < 1e-6' },
    ],
  },

  'batchnorm-layernorm-rmsnorm': {
    slug: 'batchnorm-layernorm-rmsnorm',
    title: 'Implement RMSNorm',
    prompt: 'Implement rms_norm(vec, eps=1e-6) dividing each value by sqrt(mean(x^2) + eps).',
    hint: 'rms = math.sqrt(sum(v * v for v in vec) / len(vec) + eps), then divide every v by rms.',
    starterCode: `import math

def rms_norm(vec, eps=1e-6):
    # TODO: normalize vector by root-mean-square
    return vec

print([round(x, 3) for x in rms_norm([3.0, 4.0])])
`,
    solutionCode: `import math

def rms_norm(vec, eps=1e-6):
    rms = math.sqrt(sum(v * v for v in vec) / len(vec) + eps)
    return [v / rms for v in vec]

print([round(x, 3) for x in rms_norm([3.0, 4.0])])
`,
    tests: [
      { name: 'Matches worked example [0.85, 1.13]', assertCode: 'r = rms_norm([3.0, 4.0])\nassert abs(r[0] - 0.848528) < 1e-3 and abs(r[1] - 1.13137) < 1e-3' },
      { name: 'Output has mean square ≈ 1.0', assertCode: 'r = rms_norm([10, 20, 30])\nms = sum(v*v for v in r)/len(r)\nassert abs(ms - 1.0) < 1e-4' },
      { name: 'Constant positive vector normalizes to all 1s', assertCode: 'r = rms_norm([5, 5, 5])\nassert all(abs(v - 1.0) < 1e-4 for v in r)' },
    ],
  },

  'cnn-receptive-field': {
    slug: 'cnn-receptive-field',
    title: 'CNN Output Size Calculator',
    prompt: 'Implement conv_output_size(h_in, k=3, stride=1, padding=0, dilation=1) returning the integer spatial output size.',
    hint: 'Use (h_in + 2 * padding - dilation * (k - 1) - 1) // stride + 1.',
    starterCode: `def conv_output_size(h_in, k=3, stride=1, padding=0, dilation=1):
    # TODO: return output height/width
    return h_in

print(conv_output_size(32, k=3, stride=2, padding=1))
`,
    solutionCode: `def conv_output_size(h_in, k=3, stride=1, padding=0, dilation=1):
    return (h_in + 2 * padding - dilation * (k - 1) - 1) // stride + 1

print(conv_output_size(32, k=3, stride=2, padding=1))
`,
    tests: [
      { name: '3x3 padding=1 keeps 32 -> 32', assertCode: 'assert conv_output_size(32, 3, 1, 1, 1) == 32' },
      { name: 'Stride 2 halves 32 -> 16', assertCode: 'assert conv_output_size(32, 3, 2, 1, 1) == 16' },
      { name: 'Dilation 2 without padding shrinks 32 -> 28', assertCode: 'assert conv_output_size(32, 3, 1, 0, 2) == 28' },
    ],
  },

  'residual-highway-networks': {
    slug: 'residual-highway-networks',
    title: 'Residual Skip Connection',
    prompt: 'Implement residual_add(x, fx) returning elementwise x + fx for a skip-connection block.',
    hint: 'Return [a + b for a, b in zip(x, fx)].',
    starterCode: `def residual_add(x, fx):
    # TODO: combine identity path x with residual tweak fx
    return fx

print(residual_add([1.0, 2.0, 3.0], [0.1, -0.2, 0.5]))
`,
    solutionCode: `def residual_add(x, fx):
    return [a + b for a, b in zip(x, fx)]

print(residual_add([1.0, 2.0, 3.0], [0.1, -0.2, 0.5]))
`,
    tests: [
      { name: 'Zero residual acts as identity', assertCode: 'assert residual_add([1, 2, 3], [0, 0, 0]) == [1, 2, 3]' },
      { name: 'Adds positive and negative tweaks', assertCode: 'r = residual_add([1.0, 2.0], [0.5, -0.5])\nassert abs(r[0] - 1.5) < 1e-6 and abs(r[1] - 1.5) < 1e-6' },
      { name: 'Preserves vector length', assertCode: 'assert len(residual_add([1, 2, 3, 4], [1, 1, 1, 1])) == 4' },
    ],
  },

  'rnn-lstm-gru': {
    slug: 'rnn-lstm-gru',
    title: 'LSTM Memory Highway Update',
    prompt: 'Implement lstm_cell_step(c_prev, f, i, g) returning c_new = f * c_prev + i * g.',
    hint: 'Multiply previous memory by forget gate f and add new gated input i * g.',
    starterCode: `def lstm_cell_step(c_prev, f, i, g):
    # TODO: return next memory state c_t
    return 0.0

print(round(lstm_cell_step(10.0, 0.95, 0.0, 0.0), 3))
`,
    solutionCode: `def lstm_cell_step(c_prev, f, i, g):
    return f * c_prev + i * g

print(round(lstm_cell_step(10.0, 0.95, 0.0, 0.0), 3))
`,
    tests: [
      { name: 'f=1, i=0 preserves memory forever', assertCode: 'assert abs(lstm_cell_step(7.5, 1.0, 0.0, 99.0) - 7.5) < 1e-6' },
      { name: 'f=0, i=1 replaces memory cleanly', assertCode: 'assert abs(lstm_cell_step(7.5, 0.0, 1.0, 3.0) - 3.0) < 1e-6' },
      { name: 'Mixes old memory and new candidate', assertCode: 'assert abs(lstm_cell_step(10.0, 0.5, 0.5, 4.0) - 7.0) < 1e-6' },
    ],
  },

  'transformer-attention-rope': {
    slug: 'transformer-attention-rope',
    title: 'Scaled Dot-Product Score',
    prompt: 'Implement scaled_dot_score(q, k) returning (q . k) / sqrt(len(q)).',
    hint: 'Divide the dot product by math.sqrt(len(q)).',
    starterCode: `import math

def scaled_dot_score(q, k):
    # TODO: return (q . k) / sqrt(d_k)
    return 0.0

print(scaled_dot_score([1, 1, 1, 1], [2, 2, 2, 2]))
`,
    solutionCode: `import math

def scaled_dot_score(q, k):
    dot = sum(a * b for a, b in zip(q, k))
    return dot / math.sqrt(len(q))

print(scaled_dot_score([1, 1, 1, 1], [2, 2, 2, 2]))
`,
    tests: [
      { name: '4D dot scaled by sqrt(4)=2', assertCode: 'assert abs(scaled_dot_score([1, 1, 1, 1], [2, 2, 2, 2]) - 4.0) < 1e-6' },
      { name: 'Orthogonal Q and K score 0', assertCode: 'assert abs(scaled_dot_score([1, 0], [0, 1])) < 1e-6' },
      { name: '1D score equals plain product', assertCode: 'assert abs(scaled_dot_score([3.0], [4.0]) - 12.0) < 1e-6' },
    ],
  },

  'vision-transformer-vit': {
    slug: 'vision-transformer-vit',
    title: 'ViT Patch Token Counter',
    prompt: 'Implement patch_token_count(h, w, patch, include_cls=True) returning the total sequence length fed into ViT.',
    hint: 'Number of patches is (h // patch) * (w // patch); add 1 if include_cls is True.',
    starterCode: `def patch_token_count(h, w, patch, include_cls=True):
    # TODO: count patches (+1 for [CLS] if enabled)
    return 0

print(patch_token_count(224, 224, 16))
`,
    solutionCode: `def patch_token_count(h, w, patch, include_cls=True):
    n = (h // patch) * (w // patch)
    return n + (1 if include_cls else 0)

print(patch_token_count(224, 224, 16))
`,
    tests: [
      { name: '224x224, P=16 with CLS = 197', assertCode: 'assert patch_token_count(224, 224, 16, True) == 197' },
      { name: '224x224, P=16 without CLS = 196', assertCode: 'assert patch_token_count(224, 224, 16, False) == 196' },
      { name: '224x224, P=8 without CLS = 784', assertCode: 'assert patch_token_count(224, 224, 8, False) == 784' },
    ],
  },

  'swin-transformer': {
    slug: 'swin-transformer',
    title: 'Swin Window Compute Savings',
    prompt: 'Implement window_speedup(h, w, win_size) returning how many times fewer attention pairs Swin uses vs full ViT: (h * w) / (win_size^2).',
    hint: 'Global pairs = (h*w)^2, Swin pairs = (win_size^2)*(h*w), ratio = (h*w) / (win_size*win_size).',
    starterCode: `def window_speedup(h, w, win_size=7):
    # TODO: return global_pairs / swin_window_pairs
    return 1.0

print(window_speedup(56, 56, 7))
`,
    solutionCode: `def window_speedup(h, w, win_size=7):
    return (h * w) / (win_size * win_size)

print(window_speedup(56, 56, 7))
`,
    tests: [
      { name: '56x56 map with 7x7 window is 64x fewer pairs', assertCode: 'assert abs(window_speedup(56, 56, 7) - 64.0) < 1e-6' },
      { name: 'Full-image window gives 1.0x', assertCode: 'assert abs(window_speedup(8, 8, 8) - 1.0) < 1e-6' },
      { name: '16x16 map with 4x4 window is 16x', assertCode: 'assert abs(window_speedup(16, 16, 4) - 16.0) < 1e-6' },
    ],
  },

  'vae-elbo-gan': {
    slug: 'vae-elbo-gan',
    title: 'VAE Reparameterization Trick',
    prompt: 'Implement reparameterize(mu, sigma, eps) returning z = mu + sigma * eps.',
    hint: 'Keep randomness in eps so gradients flow smoothly through mu and sigma.',
    starterCode: `def reparameterize(mu, sigma, eps):
    # TODO: return z = mu + sigma * eps
    return 0.0

print(reparameterize(2.0, 0.5, -1.0))
`,
    solutionCode: `def reparameterize(mu, sigma, eps):
    return mu + sigma * eps

print(reparameterize(2.0, 0.5, -1.0))
`,
    tests: [
      { name: 'Matches worked example (1.5)', assertCode: 'assert abs(reparameterize(2.0, 0.5, -1.0) - 1.5) < 1e-6' },
      { name: 'Zero noise returns exact mean', assertCode: 'assert abs(reparameterize(3.2, 0.9, 0.0) - 3.2) < 1e-6' },
      { name: 'Zero spread returns exact mean', assertCode: 'assert abs(reparameterize(-1.0, 0.0, 5.0) + 1.0) < 1e-6' },
    ],
  },

  'ddpm-diffusion': {
    slug: 'ddpm-diffusion',
    title: 'DDPM Forward Noising Step',
    prompt: 'Implement ddpm_noisy_sample(x0, eps, alpha_bar) = sqrt(alpha_bar) * x0 + sqrt(1 - alpha_bar) * eps.',
    hint: 'Use math.sqrt for both signal and noise weights.',
    starterCode: `import math

def ddpm_noisy_sample(x0, eps, alpha_bar):
    # TODO: blend clean pixel x0 with Gaussian noise eps
    return x0

print(round(ddpm_noisy_sample(1.0, -0.5, 0.64), 4))
`,
    solutionCode: `import math

def ddpm_noisy_sample(x0, eps, alpha_bar):
    return math.sqrt(alpha_bar) * x0 + math.sqrt(1.0 - alpha_bar) * eps

print(round(ddpm_noisy_sample(1.0, -0.5, 0.64), 4))
`,
    tests: [
      { name: 'Matches worked example (0.50)', assertCode: 'assert abs(ddpm_noisy_sample(1.0, -0.5, 0.64) - 0.5) < 1e-6' },
      { name: 'alpha_bar=1 returns clean x0', assertCode: 'assert abs(ddpm_noisy_sample(3.0, 9.0, 1.0) - 3.0) < 1e-6' },
      { name: 'alpha_bar=0 returns pure noise eps', assertCode: 'assert abs(ddpm_noisy_sample(3.0, -2.0, 0.0) + 2.0) < 1e-6' },
    ],
  },

  'ddim-cfg': {
    slug: 'ddim-cfg',
    title: 'Classifier-Free Guidance (CFG)',
    prompt: 'Implement cfg_guidance(eps_uncond, eps_cond, w) = eps_uncond + w * (eps_cond - eps_uncond).',
    hint: 'Subtract unconditional from conditional, scale by w, and add back to unconditional.',
    starterCode: `def cfg_guidance(eps_uncond, eps_cond, w=3.0):
    # TODO: amplify prompt direction by scale w
    return eps_cond

print(cfg_guidance(1.0, 2.0, 3.0))
`,
    solutionCode: `def cfg_guidance(eps_uncond, eps_cond, w=3.0):
    return eps_uncond + w * (eps_cond - eps_uncond)

print(cfg_guidance(1.0, 2.0, 3.0))
`,
    tests: [
      { name: 'Matches worked example (4.0)', assertCode: 'assert abs(cfg_guidance(1.0, 2.0, 3.0) - 4.0) < 1e-6' },
      { name: 'w=0 gives unconditional', assertCode: 'assert abs(cfg_guidance(1.0, 5.0, 0.0) - 1.0) < 1e-6' },
      { name: 'w=1 gives conditional', assertCode: 'assert abs(cfg_guidance(1.0, 5.0, 1.0) - 5.0) < 1e-6' },
    ],
  },

  'latent-diffusion-dit': {
    slug: 'latent-diffusion-dit',
    title: 'DiT adaLN-Zero Gate',
    prompt: 'Implement adaln_zero(x, norm_x, gamma, beta, alpha) returning x + alpha * ((1 + gamma) * norm_x + beta).',
    hint: 'Modulate norm_x with (1 + gamma) and + beta, then scale the residual by alpha.',
    starterCode: `def adaln_zero(x, norm_x, gamma, beta, alpha):
    # TODO: return modulated DiT residual output
    return x

print(adaln_zero(2.0, 1.0, 0.5, 0.2, 0.0))
`,
    solutionCode: `def adaln_zero(x, norm_x, gamma, beta, alpha):
    return x + alpha * ((1.0 + gamma) * norm_x + beta)

print(adaln_zero(2.0, 1.0, 0.5, 0.2, 0.0))
`,
    tests: [
      { name: 'alpha=0 acts as safe identity', assertCode: 'assert abs(adaln_zero(2.0, 9.0, 5.0, 3.0, 0.0) - 2.0) < 1e-6' },
      { name: 'alpha=1 applies full modulation', assertCode: 'assert abs(adaln_zero(2.0, 1.0, 0.5, 0.2, 1.0) - 3.7) < 1e-6' },
      { name: 'alpha=0.5 applies half residual', assertCode: 'assert abs(adaln_zero(0.0, 2.0, 0.0, 0.0, 0.5) - 1.0) < 1e-6' },
    ],
  },

  'flow-matching-rectified-flow': {
    slug: 'flow-matching-rectified-flow',
    title: 'Straight-Line Flow Interpolant & Velocity',
    prompt: 'Implement ot_flow_step(x0, x1, t) returning the tuple (x_t, target_v) for x_t = (1 - t)*x0 + t*x1.',
    hint: 'target_v is simply x1 - x0 (constant everywhere!).',
    starterCode: `def ot_flow_step(x0, x1, t):
    # TODO: return (x_t, target_v)
    return (x0, 0.0)

print(ot_flow_step(0.0, 4.0, 0.5))
`,
    solutionCode: `def ot_flow_step(x0, x1, t):
    x_t = (1.0 - t) * x0 + t * x1
    target_v = x1 - x0
    return (x_t, target_v)

print(ot_flow_step(0.0, 4.0, 0.5))
`,
    tests: [
      { name: 'Matches worked example (2.0, 4.0)', assertCode: 'xt, v = ot_flow_step(0.0, 4.0, 0.5)\nassert abs(xt - 2.0) < 1e-6 and abs(v - 4.0) < 1e-6' },
      { name: 'Endpoint t=0 gives x0', assertCode: 'xt, _ = ot_flow_step(1.5, 9.0, 0.0)\nassert abs(xt - 1.5) < 1e-6' },
      { name: 'Endpoint t=1 gives x1', assertCode: 'xt, _ = ot_flow_step(1.5, 9.0, 1.0)\nassert abs(xt - 9.0) < 1e-6' },
    ],
  },

  'meanflow': {
    slug: 'meanflow',
    title: 'MeanFlow One-Step Jump',
    prompt: 'Implement meanflow_1step(z1, avg_velocity) returning z0 = z1 - avg_velocity.',
    hint: 'Jumping over the entire interval [0, 1] simply subtracts avg_velocity once.',
    starterCode: `def meanflow_1step(z1, avg_velocity):
    # TODO: return 1-NFE output z0
    return z1

print(meanflow_1step([5.0, 3.0], [1.0, 2.0]))
`,
    solutionCode: `def meanflow_1step(z1, avg_velocity):
    return [a - b for a, b in zip(z1, avg_velocity)]

print(meanflow_1step([5.0, 3.0], [1.0, 2.0]))
`,
    tests: [
      { name: 'Jumps cleanly in 1 step', assertCode: 'assert meanflow_1step([5.0, 3.0], [1.0, 2.0]) == [4.0, 1.0]' },
      { name: 'Zero velocity stays put', assertCode: 'assert meanflow_1step([2.0, -1.0], [0.0, 0.0]) == [2.0, -1.0]' },
      { name: 'Handles negative velocity', assertCode: 'assert meanflow_1step([0.0, 0.0], [-2.0, 3.0]) == [2.0, -3.0]' },
    ],
  },

  'swin-dit': {
    slug: 'swin-dit',
    title: 'Swin-DiT Window Ratio',
    prompt: 'Implement pswa_ratio(h, w, win_size) returning the fraction of attention pairs kept by local windows vs dense DiT.',
    hint: 'Return (win_size * win_size) / (h * w).',
    starterCode: `def pswa_ratio(h, w, win_size=8):
    # TODO: return local_pairs / global_pairs
    return 1.0

print(pswa_ratio(32, 32, 8))
`,
    solutionCode: `def pswa_ratio(h, w, win_size=8):
    return (win_size * win_size) / (h * w)

print(pswa_ratio(32, 32, 8))
`,
    tests: [
      { name: '32x32 with 8x8 keeps 1/16 (0.0625)', assertCode: 'assert abs(pswa_ratio(32, 32, 8) - 0.0625) < 1e-6' },
      { name: 'Same size keeps 1.0', assertCode: 'assert abs(pswa_ratio(8, 8, 8) - 1.0) < 1e-6' },
      { name: '16x16 with 4x4 keeps 1/16', assertCode: 'assert abs(pswa_ratio(16, 16, 4) - 0.0625) < 1e-6' },
    ],
  },

  'llada-language-diffusion': {
    slug: 'llada-language-diffusion',
    title: 'Weighted Masked Diffusion Loss',
    prompt: 'Implement llada_weighted_loss(mean_mask_ce, t) returning mean_mask_ce / t.',
    hint: 'Dividing by mask fraction t keeps sparse and heavy mask levels equally weighted.',
    starterCode: `def llada_weighted_loss(mean_mask_ce, t):
    # TODO: return 1/t weighted loss
    return mean_mask_ce

print(llada_weighted_loss(0.4, 0.2))
`,
    solutionCode: `def llada_weighted_loss(mean_mask_ce, t):
    return mean_mask_ce / t

print(llada_weighted_loss(0.4, 0.2))
`,
    tests: [
      { name: 't=0.2 gives 5x weight', assertCode: 'assert abs(llada_weighted_loss(0.4, 0.2) - 2.0) < 1e-6' },
      { name: 't=1.0 gives 1x weight', assertCode: 'assert abs(llada_weighted_loss(1.5, 1.0) - 1.5) < 1e-6' },
      { name: 't=0.5 doubles loss', assertCode: 'assert abs(llada_weighted_loss(0.8, 0.5) - 1.6) < 1e-6' },
    ],
  },

  'lora-sparse-moe': {
    slug: 'lora-sparse-moe',
    title: 'LoRA Parameter Savings',
    prompt: 'Implement lora_param_count(d_in, d_out, r) returning the total trainable params in matrices A and B.',
    hint: 'Matrix A has r * d_in params and B has d_out * r params.',
    starterCode: `def lora_param_count(d_in, d_out, r):
    # TODO: return params in A + params in B
    return d_in * d_out

print(lora_param_count(1000, 1000, 8))
`,
    solutionCode: `def lora_param_count(d_in, d_out, r):
    return r * (d_in + d_out)

print(lora_param_count(1000, 1000, 8))
`,
    tests: [
      { name: 'Matches worked example (16,000)', assertCode: 'assert lora_param_count(1000, 1000, 8) == 16000' },
      { name: 'Handles rectangular layers', assertCode: 'assert lora_param_count(512, 1024, 4) == 6144' },
      { name: 'Rank 0 has 0 params', assertCode: 'assert lora_param_count(100, 100, 0) == 0' },
    ],
  },

  'mamba-ssm': {
    slug: 'mamba-ssm',
    title: 'Selective SSM Step',
    prompt: 'Implement ssm_step(h_prev, x, a_bar, b_bar, c) returning (y, h_next).',
    hint: 'h_next = a_bar * h_prev + b_bar * x; y = c * h_next.',
    starterCode: `def ssm_step(h_prev, x, a_bar, b_bar, c):
    # TODO: return (y, h_next)
    return (0.0, h_prev)

print(ssm_step(10.0, 2.0, 0.9, 0.5, 1.0))
`,
    solutionCode: `def ssm_step(h_prev, x, a_bar, b_bar, c):
    h_next = a_bar * h_prev + b_bar * x
    y = c * h_next
    return (y, h_next)

print(ssm_step(10.0, 2.0, 0.9, 0.5, 1.0))
`,
    tests: [
      { name: 'Computes state and readout accurately', assertCode: 'y, h = ssm_step(10.0, 2.0, 0.9, 0.5, 2.0)\nassert abs(h - 10.0) < 1e-6 and abs(y - 20.0) < 1e-6' },
      { name: 'a_bar=0 flushes old memory completely', assertCode: 'y, h = ssm_step(99.0, 4.0, 0.0, 0.5, 1.0)\nassert abs(h - 2.0) < 1e-6 and abs(y - 2.0) < 1e-6' },
      { name: 'a_bar=1, b_bar=0 preserves state', assertCode: '_, h = ssm_step(5.0, 99.0, 1.0, 0.0, 1.0)\nassert abs(h - 5.0) < 1e-6' },
    ],
  },

  'mamba-2-ssd': {
    slug: 'mamba-2-ssd',
    title: 'SSD Causal Decay Entry',
    prompt: 'Implement ssd_decay(i, j, a) returning L[i, j]: a^(i - j) when i >= j, else 0.0.',
    hint: 'Return 0.0 if j > i (causal!), otherwise return a ** (i - j).',
    starterCode: `def ssd_decay(i, j, a=0.8):
    # TODO: causal semiseparable decay entry
    return 0.0

print(round(ssd_decay(3, 1, 0.8), 4))
`,
    solutionCode: `def ssd_decay(i, j, a=0.8):
    if j > i:
        return 0.0
    return a ** (i - j)

print(round(ssd_decay(3, 1, 0.8), 4))
`,
    tests: [
      { name: 'Matches worked example L[3, 1] = 0.64', assertCode: 'assert abs(ssd_decay(3, 1, 0.8) - 0.64) < 1e-6' },
      { name: 'Future entry L[1, 3] is 0.0', assertCode: 'assert ssd_decay(1, 3, 0.8) == 0.0' },
      { name: 'Diagonal L[2, 2] is 1.0', assertCode: 'assert abs(ssd_decay(2, 2, 0.8) - 1.0) < 1e-6' },
    ],
  },

  'gated-deltanet': {
    slug: 'gated-deltanet',
    title: 'Gated Delta Rule Edit',
    prompt: 'Implement delta_rule_edit(old_val, new_val, alpha, beta) returning alpha*old_val + beta*(new_val - alpha*old_val).',
    hint: 'Decay old_val to kept = alpha * old_val, then return kept + beta * (new_val - kept).',
    starterCode: `def delta_rule_edit(old_val, new_val, alpha=1.0, beta=1.0):
    # TODO: decay + surgical delta update
    return old_val

print(delta_rule_edit(1.0, 0.2, 1.0, 1.0))
`,
    solutionCode: `def delta_rule_edit(old_val, new_val, alpha=1.0, beta=1.0):
    kept = alpha * old_val
    return kept + beta * (new_val - kept)

print(delta_rule_edit(1.0, 0.2, 1.0, 1.0))
`,
    tests: [
      { name: 'Full overwrite replaces 1.0 with 0.2', assertCode: 'assert abs(delta_rule_edit(1.0, 0.2, 1.0, 1.0) - 0.2) < 1e-6' },
      { name: 'beta=0 only applies decay alpha', assertCode: 'assert abs(delta_rule_edit(2.0, 9.0, 0.5, 0.0) - 1.0) < 1e-6' },
      { name: 'Partial edit blends cleanly', assertCode: 'assert abs(delta_rule_edit(1.0, 0.0, 1.0, 0.5) - 0.5) < 1e-6' },
    ],
  },

  'mamba-3': {
    slug: 'mamba-3',
    title: 'Trapezoid vs Left Step Area',
    prompt: 'Implement trapezoid_area(y0, y1, dt) returning the trapezoidal area estimate over step width dt.',
    hint: 'Average the start and end heights: 0.5 * (y0 + y1) * dt.',
    starterCode: `def trapezoid_area(y0, y1, dt=1.0):
    # TODO: return trapezoidal area
    return 0.0

print(trapezoid_area(0.0, 2.0, 1.0))
`,
    solutionCode: `def trapezoid_area(y0, y1, dt=1.0):
    return 0.5 * (y0 + y1) * dt

print(trapezoid_area(0.0, 2.0, 1.0))
`,
    tests: [
      { name: 'Matches worked example (1.0)', assertCode: 'assert abs(trapezoid_area(0.0, 2.0, 1.0) - 1.0) < 1e-6' },
      { name: 'Constant height equals rectangle', assertCode: 'assert abs(trapezoid_area(3.0, 3.0, 2.0) - 6.0) < 1e-6' },
      { name: 'Zero width gives 0.0', assertCode: 'assert trapezoid_area(5.0, 8.0, 0.0) == 0.0' },
    ],
  },

  'titans-test-time-memory': {
    slug: 'titans-test-time-memory',
    title: 'Titans Surprise Memory Update',
    prompt: 'Implement titans_update(mem, surprise_s, grad, eta, theta, alpha) returning (mem_next, s_next).',
    hint: 's_next = eta * surprise_s - theta * grad; mem_next = (1 - alpha) * mem + s_next.',
    starterCode: `def titans_update(mem, surprise_s, grad, eta=0.8, theta=0.1, alpha=0.05):
    # TODO: return (mem_next, s_next)
    return (mem, surprise_s)

print(titans_update(1.0, 0.0, -2.0))
`,
    solutionCode: `def titans_update(mem, surprise_s, grad, eta=0.8, theta=0.1, alpha=0.05):
    s_next = eta * surprise_s - theta * grad
    mem_next = (1.0 - alpha) * mem + s_next
    return (mem_next, s_next)

print(titans_update(1.0, 0.0, -2.0))
`,
    tests: [
      { name: 'High negative grad boosts memory', assertCode: 'm, s = titans_update(1.0, 0.0, -2.0, 0.8, 0.1, 0.05)\nassert abs(s - 0.2) < 1e-6 and abs(m - 1.15) < 1e-6' },
      { name: 'Zero surprise fades memory by alpha', assertCode: 'm, s = titans_update(2.0, 0.0, 0.0, 0.8, 0.1, 0.1)\nassert abs(s) < 1e-6 and abs(m - 1.8) < 1e-6' },
      { name: 'Carries momentum forward', assertCode: 'm, s = titans_update(0.0, 1.0, 0.0, 0.5, 0.1, 0.0)\nassert abs(s - 0.5) < 1e-6 and abs(m - 0.5) < 1e-6' },
    ],
  },

  'native-sparse-attention': {
    slug: 'native-sparse-attention',
    title: 'Three-Branch NSA Fusion',
    prompt: 'Implement nsa_blend(o_cmp, o_slc, o_win, g_cmp, g_slc, g_win) returning the gated weighted sum.',
    hint: 'Return g_cmp * o_cmp + g_slc * o_slc + g_win * o_win.',
    starterCode: `def nsa_blend(o_cmp, o_slc, o_win, g_cmp, g_slc, g_win):
    # TODO: combine coarse, selected, and local branches
    return 0.0

print(nsa_blend(1.0, 2.0, 3.0, 0.2, 0.5, 0.3))
`,
    solutionCode: `def nsa_blend(o_cmp, o_slc, o_win, g_cmp, g_slc, g_win):
    return g_cmp * o_cmp + g_slc * o_slc + g_win * o_win

print(nsa_blend(1.0, 2.0, 3.0, 0.2, 0.5, 0.3))
`,
    tests: [
      { name: 'Weighted mix equals 2.1', assertCode: 'assert abs(nsa_blend(1.0, 2.0, 3.0, 0.2, 0.5, 0.3) - 2.1) < 1e-6' },
      { name: 'Single active branch returns it exactly', assertCode: 'assert abs(nsa_blend(4.0, 9.0, 2.0, 0.0, 1.0, 0.0) - 9.0) < 1e-6' },
      { name: 'All zero gates return 0', assertCode: 'assert nsa_blend(1, 2, 3, 0, 0, 0) == 0.0' },
    ],
  },

  'kan-bspline': {
    slug: 'kan-bspline',
    title: 'Weighted B-Spline Combination',
    prompt: 'Implement eval_spline_sum(coeffs, basis_vals) returning sum(c * b) across local B-spline hills.',
    hint: 'Use sum(c * b for c, b in zip(coeffs, basis_vals)).',
    starterCode: `def eval_spline_sum(coeffs, basis_vals):
    # TODO: compute weighted sum of basis functions
    return 0.0

print(eval_spline_sum([0.5, 0.5, 0.5], [0.2, 0.5, 0.3]))
`,
    solutionCode: `def eval_spline_sum(coeffs, basis_vals):
    return sum(c * b for c, b in zip(coeffs, basis_vals))

print(eval_spline_sum([0.5, 0.5, 0.5], [0.2, 0.5, 0.3]))
`,
    tests: [
      { name: 'Constant coeffs equal 0.5 (partition of unity)', assertCode: 'assert abs(eval_spline_sum([0.5, 0.5, 0.5], [0.2, 0.5, 0.3]) - 0.5) < 1e-6' },
      { name: 'Matches dot product', assertCode: 'assert abs(eval_spline_sum([1.0, 2.0], [0.25, 0.75]) - 1.75) < 1e-6' },
      { name: 'Zero coeffs return 0.0', assertCode: 'assert eval_spline_sum([0, 0, 0], [0.3, 0.4, 0.3]) == 0.0' },
    ],
  },

  'jepa-vjepa-2': {
    slug: 'jepa-vjepa-2',
    title: 'JEPA Latent Prediction Error',
    prompt: 'Implement latent_mse(pred_vec, target_vec) measuring squared distance in abstract latent space.',
    hint: 'Return sum((p - t) ** 2 for p, t in zip(pred_vec, target_vec)) / len(pred_vec).',
    starterCode: `def latent_mse(pred_vec, target_vec):
    # TODO: mean squared error in latent space
    return 0.0

print(latent_mse([1.0, 2.0], [1.0, 4.0]))
`,
    solutionCode: `def latent_mse(pred_vec, target_vec):
    return sum((p - t) ** 2 for p, t in zip(pred_vec, target_vec)) / len(pred_vec)

print(latent_mse([1.0, 2.0], [1.0, 4.0]))
`,
    tests: [
      { name: 'Computes MSE cleanly (2.0)', assertCode: 'assert abs(latent_mse([1.0, 2.0], [1.0, 4.0]) - 2.0) < 1e-6' },
      { name: 'Exact match gives 0.0', assertCode: 'assert abs(latent_mse([3, -1], [3, -1])) < 1e-6' },
      { name: 'Handles higher-dim vectors', assertCode: 'assert abs(latent_mse([0, 0, 0, 0], [1, 1, 1, 1]) - 1.0) < 1e-6' },
    ],
  },

  'grpo-reasoning-rl': {
    slug: 'grpo-reasoning-rl',
    title: 'GRPO Group Advantages (No Critic!)',
    prompt: 'Implement grpo_advantages(rewards) returning normalized scores (r - mean) / (std + 1e-6).',
    hint: 'Compute mean = sum(r)/n, std = sqrt(sum((x - mean)**2)/n), then normalize every r.',
    starterCode: `import math

def grpo_advantages(rewards):
    # TODO: normalize rewards relative to the group average
    return [0.0 for _ in rewards]

print([round(a, 2) for a in grpo_advantages([1, 1, 0, 0])])
`,
    solutionCode: `import math

def grpo_advantages(rewards):
    n = len(rewards)
    mean = sum(rewards) / n
    var = sum((r - mean) ** 2 for r in rewards) / n
    std = math.sqrt(var)
    return [(r - mean) / (std + 1e-6) for r in rewards]

print([round(a, 2) for a in grpo_advantages([1, 1, 0, 0])])
`,
    tests: [
      { name: 'Matches worked example [+1, +1, -1, -1]', assertCode: 'r = grpo_advantages([1, 1, 0, 0])\nassert abs(r[0] - 1.0) < 1e-4 and abs(r[2] + 1.0) < 1e-4' },
      { name: 'Advantages sum to ~0', assertCode: 'r = grpo_advantages([1, 0, 0, 1, 1])\nassert abs(sum(r)) < 1e-5' },
      { name: 'All identical rewards give all 0', assertCode: 'r = grpo_advantages([1, 1, 1, 1])\nassert all(abs(a) < 1e-6 for a in r)' },
    ],
  },

  'frontier-papers-queue': {
    slug: 'frontier-papers-queue',
    title: 'Sanity-Check Tensor Scaling',
    prompt: 'Implement attention_pairs(seq_len, linear=False) returning seq_len for linear models (SSM) or seq_len^2 for dense Transformers.',
    hint: 'If linear is True return seq_len, else return seq_len * seq_len.',
    starterCode: `def attention_pairs(seq_len, linear=False):
    # TODO: compare O(T) vs O(T^2) scaling
    return 0

print("Dense 1000:", attention_pairs(1000, False))
print("Linear 1000:", attention_pairs(1000, True))
`,
    solutionCode: `def attention_pairs(seq_len, linear=False):
    return seq_len if linear else seq_len * seq_len

print("Dense 1000:", attention_pairs(1000, False))
print("Linear 1000:", attention_pairs(1000, True))
`,
    tests: [
      { name: 'Dense 1000 = 1,000,000 pairs', assertCode: 'assert attention_pairs(1000, False) == 1000000' },
      { name: 'Linear 1000 = 1,000 steps', assertCode: 'assert attention_pairs(1000, True) == 1000' },
      { name: 'Small length 10 check', assertCode: 'assert attention_pairs(10, False) == 100 and attention_pairs(10, True) == 10' },
    ],
  },
};
