"""Reference PyTorch implementations for Stage 0 Lesson 5: AdamW & Cosine Warmup."""

from __future__ import annotations

import math
import torch


@torch.no_grad()
def adamw_step(
    param: torch.Tensor,
    grad: torch.Tensor,
    m: torch.Tensor,
    v: torch.Tensor,
    step: int,
    lr: float = 1e-3,
    beta1: float = 0.9,
    beta2: float = 0.999,
    eps: float = 1e-8,
    weight_decay: float = 0.01,
) -> None:
    # Eq. (1): First moment (momentum)
    m.mul_(beta1).add_(grad, alpha=1.0 - beta1)
    # Eq. (2): Second moment (recent squared slope)
    v.mul_(beta2).addcmul_(grad, grad, value=1.0 - beta2)

    # Eq. (3): Bias correction so early steps aren't stuck near zero
    m_hat = m / (1.0 - beta1 ** step)
    v_hat = v / (1.0 - beta2 ** step)

    # Eq. (4): Decoupled weight decay shrinks weights gently on its own
    param.mul_(1.0 - lr * weight_decay)
    # Eq. (5): Adaptive downhill step
    param.addcdiv_(m_hat, v_hat.sqrt().add_(eps), value=-lr)


def cosine_warmup_lr(
    step: int, total_steps: int, warmup_steps: int, peak_lr: float, min_lr: float = 0.0
) -> float:
    if step < warmup_steps:
        return peak_lr * (step / max(1, warmup_steps))
    progress = (step - warmup_steps) / max(1, total_steps - warmup_steps)
    progress = min(1.0, max(0.0, progress))
    return min_lr + 0.5 * (peak_lr - min_lr) * (1.0 + math.cos(math.pi * progress))


if __name__ == "__main__":
    w = torch.tensor([2.0, -1.5], dtype=torch.float64)
    m = torch.zeros_like(w)
    v = torch.zeros_like(w)
    for t in range(1, 201):
        grad = torch.tensor([0.4 * w[0], 4.0 * w[1]], dtype=torch.float64)
        lr = cosine_warmup_lr(t, total_steps=200, warmup_steps=20, peak_lr=0.1)
        adamw_step(w, grad, m, v, step=t, lr=lr)
    print("Final weights:", w.tolist())
