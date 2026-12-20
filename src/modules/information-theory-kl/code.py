"""Reference PyTorch implementations for Stage 0 Lesson 4: Entropy & KL Divergence."""

from __future__ import annotations

import torch
import torch.nn.functional as F


def entropy_bits(p: torch.Tensor, eps: float = 1e-12) -> torch.Tensor:
    # Eq. (1): H(p) = -sum_i p_i * log2(p_i)
    safe = p.clamp_min(eps)
    return -(p * torch.log2(safe)).sum()


def cross_entropy_bits(p: torch.Tensor, q: torch.Tensor, eps: float = 1e-12) -> torch.Tensor:
    # Eq. (2): H(p, q) = -sum_i p_i * log2(q_i)
    return -(p * torch.log2(q.clamp_min(eps))).sum()


def kl_divergence_bits(p: torch.Tensor, q: torch.Tensor, eps: float = 1e-12) -> torch.Tensor:
    # Eq. (3): D_KL(p || q) = sum_i p_i * log2(p_i / q_i) = H(p, q) - H(p)
    p_s = p.clamp_min(eps)
    q_s = q.clamp_min(eps)
    return (p * (torch.log2(p_s) - torch.log2(q_s))).sum()


if __name__ == "__main__":
    p = torch.tensor([0.5, 0.25, 0.125, 0.125])
    q = torch.tensor([0.25, 0.25, 0.25, 0.25])

    h = entropy_bits(p)
    ce = cross_entropy_bits(p, q)
    kl = kl_divergence_bits(p, q)
    assert torch.allclose(ce, h + kl, atol=1e-6)
    print(f"Entropy H(p)      = {h.item():.3f} bits")
    print(f"Cross-Ent H(p, q) = {ce.item():.3f} bits")
    print(f"KL gap D_KL(p||q) = {kl.item():.3f} bits")

    # PyTorch built-in KL in nats (note: F.kl_div expects log_q first, target p second!)
    kl_pt = F.kl_div(torch.log(q), p, reduction="sum")
    print(f"PyTorch F.kl_div  = {kl_pt.item():.3f} nats")
