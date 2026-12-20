"""Reference PyTorch implementations for Stage 0: Matrix Calculus & Autograd.

Matches the Jacobian, VJP, Hessian, and linear-layer backward equations in Tab 2.
"""

from __future__ import annotations

import torch


class ManualLinearFn(torch.autograd.Function):
    """Custom linear layer Y = X W^T + b with explicit reverse-mode VJPs."""

    @staticmethod
    def forward(ctx, X: torch.Tensor, W: torch.Tensor, b: torch.Tensor) -> torch.Tensor:
        # X: [B, D_in], W: [D_out, D_in], b: [D_out] -> Y: [B, D_out]
        ctx.save_for_backward(X, W)
        return X @ W.T + b

    @staticmethod
    def backward(ctx, grad_Y: torch.Tensor):
        # Eq. (3): Reverse-mode VJPs for linear projection
        # grad_Y: [B, D_out]
        X, W = ctx.saved_tensors

        # dL/dX = grad_Y @ W   -> [B, D_in]
        grad_X = grad_Y @ W
        # dL/dW = grad_Y^T @ X -> [D_out, D_in]
        grad_W = grad_Y.T @ X
        # dL/db = sum_batch(grad_Y) -> [D_out]
        grad_b = grad_Y.sum(dim=0)
        return grad_X, grad_W, grad_b


def demonstrate_jvp_vjp_and_hessian() -> None:
    torch.manual_seed(0)

    # Eq. (1) & (2): Check custom VJP against finite differences with gradcheck
    X = torch.randn(3, 4, dtype=torch.float64, requires_grad=True)  # [B, D_in]
    W = torch.randn(2, 4, dtype=torch.float64, requires_grad=True)  # [D_out, D_in]
    b = torch.randn(2, dtype=torch.float64, requires_grad=True)     # [D_out]
    assert torch.autograd.gradcheck(ManualLinearFn.apply, (X, W, b), eps=1e-6, atol=1e-6)

    # Compare JVP (forward-mode) and VJP (reverse-mode) via torch.func
    def quadratic(w: torch.Tensor) -> torch.Tensor:
        # w: [2] -> scalar
        Q = torch.tensor([[3.0, 1.0], [1.0, 2.0]], dtype=torch.float64)
        return 0.5 * (w @ Q @ w)

    w0 = torch.tensor([1.2, -0.8], dtype=torch.float64)
    v = torch.tensor([1.0, 0.0], dtype=torch.float64)

    # Forward-mode JVP: directional derivative grad(f)^T v
    val, jvp_out = torch.func.jvp(quadratic, (w0,), (v,))

    # Reverse-mode VJP: full gradient in one backward pass
    _, vjp_fn = torch.func.vjp(quadratic, w0)
    (grad_w,) = vjp_fn(torch.tensor(1.0, dtype=torch.float64))

    assert torch.allclose(jvp_out, torch.dot(grad_w, v))

    # Eq. (4): Exact Hessian H(w) and Newton step -H^{-1} grad
    H = torch.func.hessian(quadratic)(w0)  # [2, 2]
    newton_step = -torch.linalg.solve(H, grad_w)  # [2]
    print("f(w0):", val.item())
    print("grad:", grad_w.tolist())
    print("newton_step:", newton_step.tolist())


if __name__ == "__main__":
    demonstrate_jvp_vjp_and_hessian()
