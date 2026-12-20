"""Reference PyTorch implementations for Stage 0 Lesson 3: Probability & Bayes."""

from __future__ import annotations

import math
import torch


def bayes_posterior(prior: float, sensitivity: float, false_alarm: float) -> float:
    # Eq. (1): P(H | E) = P(E | H) P(H) / P(E)
    true_pos = prior * sensitivity
    false_pos = (1.0 - prior) * false_alarm
    return true_pos / (true_pos + false_pos)


def gaussian_log_pdf_2d(
    x: torch.Tensor, mean: torch.Tensor, cov: torch.Tensor
) -> torch.Tensor:
    # Eq. (2): Multivariate Gaussian log density
    # x: [N, 2], mean: [2], cov: [2, 2] -> [N]
    diff = x - mean  # [N, 2]
    cov_inv = torch.linalg.inv(cov)  # [2, 2]
    quad = torch.einsum("ni,ij,nj->n", diff, cov_inv, diff)  # [N]
    log_det = torch.linalg.slogdet(cov).logabsdet
    return -0.5 * (2 * math.log(2 * math.pi) + log_det + quad)


def coin_mle_vs_map(heads: int, tails: int, alpha: float = 2.0) -> tuple[float, float]:
    # Eq. (3): MLE = h / (h + t)
    mle = heads / max(1, heads + tails)
    # Eq. (4): Beta(alpha, alpha) prior gives symmetric MAP estimate
    map_est = (heads + alpha - 1.0) / max(1e-9, heads + tails + 2.0 * alpha - 2.0)
    return mle, map_est


if __name__ == "__main__":
    p = bayes_posterior(prior=0.01, sensitivity=0.95, false_alarm=0.05)
    print(f"P(Condition | Positive test) = {p:.3f}")  # ~0.161

    mle, map_est = coin_mle_vs_map(heads=3, tails=0, alpha=2.0)
    print(f"3 heads in a row -> MLE: {mle:.2f}, MAP: {map_est:.2f}")
