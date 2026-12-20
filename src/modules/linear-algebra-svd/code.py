"""Reference PyTorch implementations for Stage 0: Linear Algebra, MGS & SVD.

Every equation matches the derivations in Tab 2 line by line.
"""

from __future__ import annotations

import torch


def orthogonal_projection(x: torch.Tensor, b: torch.Tensor, eps: float = 1e-12) -> torch.Tensor:
    # Eq. (1): proj_b(x) = ((b^T x) / (b^T b)) * b
    # x: [D], b: [D] -> [D]
    denom = torch.dot(b, b).clamp_min(eps)
    return (torch.dot(b, x) / denom) * b


def modified_gram_schmidt(A: torch.Tensor, eps: float = 1e-10) -> tuple[torch.Tensor, torch.Tensor]:
    # Eq. (2): Modified Gram-Schmidt factorization A = Q R
    # A: [M, N] -> Q: [M, N] (orthonormal cols), R: [N, N] (upper triangular)
    m, n = A.shape
    V = A.clone()  # [M, N]
    Q = torch.zeros((m, n), dtype=A.dtype, device=A.device)  # [M, N]
    R = torch.zeros((n, n), dtype=A.dtype, device=A.device)  # [N, N]

    for j in range(n):
        v = V[:, j]  # [M]
        for i in range(j):
            # Project the *updated* working vector v onto q_i for better orthogonality
            r_ij = torch.dot(Q[:, i], v)  # scalar
            R[i, j] = r_ij
            v = v - r_ij * Q[:, i]  # [M]

        norm_v = torch.linalg.norm(v)  # scalar
        R[j, j] = norm_v
        if norm_v > eps:
            Q[:, j] = v / norm_v
    return Q, R


def power_iteration(
    A: torch.Tensor, num_iters: int = 100
) -> tuple[torch.Tensor, torch.Tensor]:
    # Dominant eigenpair of symmetric matrix A: [N, N]
    n = A.shape[0]
    v = torch.randn(n, dtype=A.dtype, device=A.device)  # [N]
    v = v / torch.linalg.norm(v).clamp_min(1e-12)

    for _ in range(num_iters):
        Av = A @ v  # [N]
        v = Av / torch.linalg.norm(Av).clamp_min(1e-12)

    # Rayleigh quotient: lambda = v^T A v
    eigenvalue = torch.dot(v, A @ v)  # scalar
    return eigenvalue, v


def svd_rank_k_approx(A: torch.Tensor, k: int) -> dict[str, torch.Tensor]:
    # Eq. (3): Full/reduced SVD A = U diag(S) V^T
    # A: [M, N] -> U: [M, R], S: [R], Vh: [R, N], R = min(M, N)
    U, S, Vh = torch.linalg.svd(A, full_matrices=False)
    k = max(1, min(k, S.shape[0]))

    # Eq. (4): Eckart-Young-Mirsky best rank-k approximation
    # A_k = sum_{i=1}^k sigma_i u_i v_i^T = (U[:, :k] * S[:k]) @ Vh[:k, :]
    A_k = (U[:, :k] * S[:k].unsqueeze(0)) @ Vh[:k, :]  # [M, N]

    # Exact Frobenius error equals the L2 norm of discarded singular values
    frob_error = torch.linalg.norm(A - A_k, ord="fro")  # scalar
    tail_bound = torch.linalg.norm(S[k:], ord=2) if k < S.shape[0] else torch.tensor(0.0)

    # Condition number kappa(A) = sigma_1 / sigma_r
    cond = S[0] / S[-1].clamp_min(1e-12)

    return {
        "U": U,
        "S": S,
        "Vh": Vh,
        "A_k": A_k,
        "frob_error": frob_error,
        "tail_bound": tail_bound,
        "cond": cond,
    }


if __name__ == "__main__":
    torch.manual_seed(0)
    A = torch.tensor([[3.0, 1.0], [1.0, 2.0]], dtype=torch.float64)
    Q, R = modified_gram_schmidt(A)
    assert torch.allclose(Q @ R, A, atol=1e-10)
    assert torch.allclose(Q.T @ Q, torch.eye(2, dtype=torch.float64), atol=1e-10)

    out = svd_rank_k_approx(A, k=1)
    assert torch.allclose(out["frob_error"], out["tail_bound"], atol=1e-10)
    print("SVD singular values:", out["S"].tolist())
    print("Rank-1 Frobenius error:", out["frob_error"].item())
