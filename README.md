# Engineering Atlas

**Live:** https://writerforight.github.io/engineering-atlas/

Interactive visualisations of engineering and mathematics concepts. Static site
(Vite + React + TypeScript + KaTeX), deployed to GitHub Pages. The UI is in
Turkish; code, comments and commits are in English.

Every topic page follows the same order:

1. **Sezgi** — short intuition
2. **Etkileşimli görsel** — the interactive part
3. **Adım adım türetme** — derivation from first principles; every step says where its formula comes from
4. **Yorum ve genelleme** — interpretation and generalisations

> The repo name `engineering-atlas` is only a default. The build uses a relative
> base path and hash routing, so renaming the repo (or using a custom domain)
> needs no code change.

![M² = −I topic](docs/screenshot-complex-structure.png)
![Laplace topic](docs/screenshot-laplace.png)

## Topics

Click to jump straight in:

- **M² = −I and e^{tM}**: [2×2 family (incl. skew-symmetric ±J)](https://writerforight.github.io/engineering-atlas/#/topic/complex-structure?tab=structure&section=etkilesim) · [similarity and commutator \[M, A\]](https://writerforight.github.io/engineering-atlas/#/topic/complex-structure?tab=similarity&section=etkilesim) · [4×4 quaternions (skew-symmetric M)](https://writerforight.github.io/engineering-atlas/#/topic/complex-structure?tab=quaternion&section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/complex-structure?section=turetme)
- **Skew-symmetric matrix [ω]× and its powers**: [draw a vector ω, pick a power k, watch [ω]×ᵏ bend 3D space](https://writerforight.github.io/engineering-atlas/#/topic/skew-symmetric?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/skew-symmetric?section=turetme)
- **Rodrigues via Taylor terms**: [set v, build V = [v]×, add the terms of e^{Vωt} one by one and watch each partial sum bend space (ω, t adjustable)](https://writerforight.github.io/engineering-atlas/#/topic/rodrigues-taylor?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/rodrigues-taylor?section=turetme)
- **Spectrum of a derivative, F{f′} = iωF**: [interactive (derivative)](https://writerforight.github.io/engineering-atlas/#/topic/fourier-derivative?tab=derivative&section=etkilesim) · [integral F/(iω)](https://writerforight.github.io/engineering-atlas/#/topic/fourier-derivative?tab=integral&section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/fourier-derivative?section=turetme) · [results table](src/topics/fourier-derivative/README.md)
- **cos/sin matrix projection, f_ω = Δt·C·f_t**: [interactive: drag N samples, see C (rows = ω, columns = t), the coefficients, and the derivative / integral by central difference, backward difference or exact spectral (a′ = ω b)](https://writerforight.github.io/engineering-atlas/#/topic/cos-sin-projection?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/cos-sin-projection?section=turetme)
- **Convolution matrix diagonalised by the DFT, F·C·F⁻¹ = diag(F a)**: [circular (circulant, adjustable N, aliasing)](https://writerforight.github.io/engineering-atlas/#/topic/convolution-dft?tab=circular&section=etkilesim) · [linear (Toeplitz, vs zero-padded circulant)](https://writerforight.github.io/engineering-atlas/#/topic/convolution-dft?tab=linear&section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/convolution-dft?section=turetme)
- **Polynomial interpolation, equidistant vs Chebyshev nodes**: [interactive: n nodes, barycentric p on a 100-point test grid, RMS / max deviation / Λₙ, error curve n = 2…40](https://writerforight.github.io/engineering-atlas/#/topic/polynomial-interpolation?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/polynomial-interpolation?section=turetme)
- **QAM-OFDM with cos/sin subcarriers**: [interactive](https://writerforight.github.io/engineering-atlas/#/topic/qam-ofdm?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/qam-ofdm?section=turetme)
- **Your own coordinate system + a scalar field**: [interactive: pick 1, 2 or 3 dimensions, type x = f₁(a,b,…), then T; shaded 3D surface / point cloud / SVD projection](https://writerforight.github.io/engineering-atlas/#/topic/coordinate-field?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/coordinate-field?section=turetme)
- **Identifying a linear map from experiments and inverting it, Â = Y X⁺, x̂ = Â⁺ y**: [interactive: choose input/output size n, m, K experiments and noise; SVD estimate of the hidden A and pseudo-inverse recovery of x](https://writerforight.github.io/engineering-atlas/#/topic/linear-identification?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/linear-identification?section=turetme)
- **Gauss–Legendre quadrature, from Gram–Schmidt to the Jacobi matrix**: [interactive: eight chapters — orthogonal family, Gram–Schmidt, three-term recurrence, N×(N+1) matrix, J = D T D⁻¹, roots as nodes, quadrature weights, exactness degree experiment](https://writerforight.github.io/engineering-atlas/#/topic/gauss-legendre?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/gauss-legendre?section=turetme)
- **Runge–Kutta: six methods, Butcher tableau and collocation**: [interactive: eight chapters — test equation y' = λy, implicit Euler, Crank–Nicolson, Gauss (s = 2) with collocation, explicit Euler, Heun, RK4, measured order](https://writerforight.github.io/engineering-atlas/#/topic/runge-kutta?section=etkilesim)
- **Vector field: divergence, curl, flux, circulation**: [interactive: Cartesian / polar / cylindrical / spherical components, point P and radius R, sweep animation](https://writerforight.github.io/engineering-atlas/#/topic/vector-field?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/vector-field?section=turetme)
- **p-n junction, depletion zone from particles**: [interactive: electrons, holes and fixed donor/acceptor ions with Coulomb forces, Langevin motion and generation-recombination; the depletion zone forms by itself and ρ, E, φ, n, p are compared live with V_bi, W, x_n, x_p (and an exact Poisson–Boltzmann solution); N_D, N_A, T, forward/reverse bias](https://writerforight.github.io/engineering-atlas/#/topic/pn-junction?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/pn-junction?section=turetme) · [standalone page](https://writerforight.github.io/engineering-atlas/pn-junction/index.html)
- **Laplace of an integral, F(s)/s**: [interactive](https://writerforight.github.io/engineering-atlas/#/topic/laplace-integration?section=etkilesim) · [derivation](https://writerforight.github.io/engineering-atlas/#/topic/laplace-integration?section=turetme)

Standalone page (not part of the site build): [`convolution-story/`](convolution-story/README.md), the convolution story as a single offline `index.html` (double-click to open, no network, no storage).

Deep links: `#/topic/<slug>?tab=<tab>&section=<sezgi|etkilesim|turetme|yorum>`. The tab in the URL
updates as you switch tabs, so the address bar is always a shareable link to the current view.

| Slug | What it shows |
| --- | --- |
| `complex-structure` | Real 2×2 matrices with M² = −I, `e^{tM} = cos t I + sin t M`, elliptic orbits as `P e^{tJ} P⁻¹`, the similarity flow `e^{tM} A e^{−tM}` and `[M, A]`, and the 4×4 quaternion case (a whole S² of complex structures). |
| `skew-symmetric` | Type any ω ∈ R³: its cross-product matrix [ω]×, the powers [ω]×ᵏ (cycle via [ω]×³ = −\|ω\|²[ω]×), and a 3D lattice morphing from I to [ω]×ᵏ: ω is crushed, space flattens onto the plane ⊥ ω and turns 90° per power. Drag the tip of ω to draw it. |
| `rodrigues-taylor` | Set any v ∈ R³ (drag its tip), V = [v]×, scalars ω and t (playable). Pick the last term N: the lattice shows the partial sum S_N = Σ (ωt)ⁿVⁿ/n!, next to the exact Rodrigues rotation, the added term, the error and det S_N. |
| `fourier-derivative` | Spectral derivative `ifft(iω·fft(x))` vs backward difference vs analytic on two sines, a Gauss pulse and a noisy signal: \|F′\| = \|ω\|\|F\|, phase ±π/2, the difference gain (2/Ts)\|sin(ωTs/2)\|, the integral F/(iω), and the leakage / Gibbs / noise pitfalls. Done criteria (< 1e-10 magnitude, < 1e-8 phase) checked in tests. |
| `cos-sin-projection` | N samples of f(t) (presets or dragged by hand) multiplied by the K×N matrices C_kn = cos(ω_k t_n) and S_kn = sin(ω_k t_n) on the DFT grid, shown with numbers and a clickable heat map; coefficients as bars. Derivative or integral (F(0) adjustable) by circulant central difference D, backward difference or exact spectral ω factor, with the ideal a′ = ω b, b′ = −ω a (integral: −b/ω, a/ω) marked, the per-row gain sin(ωΔt)/Δt or (2/Δt)sin(ωΔt/2) vs ω, the D matrix, and the non-periodic integral when the mean ≠ 0. |
| `convolution-dft` | Two random integer sequences a(n), b(n) with independently adjustable lengths (1–16) and max element value (default 20, optional negatives; also editable by hand). Linear (Toeplitz T, y = T b) or circular (N×N circulant C, N adjustable, aliasing shown when N < La+Lb−1) convolution, with every matrix printed in full: the convolution matrix, the DFT matrix F (and F⁻¹), the product F·C (= ΛF, rows of F scaled by (F a)_k) and Λ = F·C·F⁻¹ = diag(F a), with an off-diagonal check. In linear mode the square matrix is the lower Toeplitz L (not diagonalised) or the zero-padded circulant (diagonalised, same y). Complex entries as a+bj, \|z\|∠θ or colour only (hue = phase). A table checks F y = (F a) ⊙ (F b). |
| `polynomial-interpolation` | Five functions (Runge 1/(1+25x²), eˣ, \|x\|, tanh 5x, sin 4x), n = 2…40 nodes, equidistant or Chebyshev (or both). The barycentric interpolant is evaluated on a 100-point test grid and drawn in one plot with f, the nodes and the largest deviation; a table gives RMS, max\|p−f\|, the Lebesgue constant Λₙ and the mean RMS over n = 2…40; a log plot shows e_interp(n) (max or RMS) and Λₙ for both node sets. |
| `qam-ofdm` | K subcarriers (cos/sin pairs), random M-QAM levels fill the coefficient matrix C; s(t) and its samples (legend toggles); sampling matrix Φ, receiver Φᵀ, recovered Ĉ with decisions, and the same Ĉ from a DFT. Shows N = 2K losing the last sine and aliasing below it. Gray-coded bits, AWGN slider, 2ⁿ levels per axis, and a live stream (adjustable symbol rate) with a scrolling scope, a TX/RX bit console and BER over time. Panels are collapsible. |
| `coordinate-field` | Choose the dimension (1–3), type each coordinate as a formula of the parameters (`x = a cos(b)`, …, safe parser with exp/ln/log/trig/hyperbolic, implicit multiplication, variable detection) and a scalar T in parameters and/or new coordinates (T = T∘F). 1D: T over x with the a-spacing marked; 2D: shaded surface z = T over the mapped grid (colour = T optional), coordinate curves on the floor; 3D: point cloud coloured by T, or projection onto the two largest singular vectors with T as height and the kept variance. |
| `linear-identification` | Hidden random m×n matrix A (n, m = 1–6), K random experiments X → Y = AX + noise shown as heat tables; least-squares estimate Â = Y X⁺ via SVD with the singular values / rank of X; pseudo-inverse Â⁺ applied to the output of a test input, x vs x̂ bars and relative error; warnings when K < n (untested directions) or m < n (kernel lost, minimum-norm x̂), noise gain σ/σ_min. |
| `gauss-legendre` | Chapter-based explainer (8 chapters, `?ch=` deep links): vector projection and Gram matrices of monomials vs Legendre; Gram–Schmidt with monic/unit scaling; recurrence coefficients aₙ, bₙ from inner products with the tridiagonal coefficient table; T as an N×(N+1) system that becomes square at a root of p_N; D T D⁻¹ = J with eigenvectors p(λ) vs D p(λ); Legendre roots vs equidistant/Chebyshev in interpolation; quadrature on [a, b] with cell-width vs Gauss weights as rectangles, moment-system weights; exactness degree for N = 1…40 with a tol slider, condition number Σ\|wᵢ\| and perturbation, ‖p_N‖² vs tol. |
| `runge-kutta` | Chapter-based explainer (8 chapters, German): exact solutions of y' = λy for several y₀ with [0, T] and t < 0; per method the Butcher tableau as live matrices, stage equations, R(z), steps for N = 1…32 with stage points (tₙ + cᵢh, Yᵢ) and slopes kᵢ; for the implicit methods the collocation view (slope polynomial p(τ), areas 0 → cᵢ = rows of A, 0 → 1 = b); error over h = T/2 … T/1024 for all six methods with fitted and local order. Python code drawer (PP4 Aufgabe 2). |
| `vector-field` | 2D (Cartesian, polar) or 3D (Cartesian, cylindrical, spherical) vector field typed as one formula per local unit vector, with preset fields per system. Arrow plot with the unit vectors at a chosen point P; divergence and curl at P; flux through and circulation around a circle / sphere of radius R, with the ratios Φ/V and Γ/A that converge to div and curl, and a sweep animation whose filled area is the running integral. Deep link `?sys=cart2\|polar\|cart3\|cyl\|sph`. |
| `pn-junction` | Particle simulation in silicon units at 300 K (lengths in L₀ = 40.9 µm, the Debye length at n_i; potential in V_T; N = 10…60 n_i): mobile e⁻/h⁺ and fixed N_D⁺/N_A⁻, Coulomb = 1D mesh (planar far field) + direct 1/(r²+ε²) pairs within r_c (cell list), BAOAB Langevin, recombination within r_rec with detailed-balance generation (n p = n_i²). At V = 0 the device is closed and V_bi emerges; V ≠ 0 adds ohmic contacts. Live ρ, E, φ, log n/p vs the depletion formulas and a Poisson–Boltzmann solution, with deviations. The core is a classic script, `public/pn-junction/sim.js` (works from `file://`, embedded by the topic page); headless report: `node src/topics/pn-junction/check.mjs [--quick]`. |
| `laplace-integration` | `L{∫f} = F(s)/s`, the damped integrand `g(t)e^{−σt}`, the σ → 0 limit `1/(jω) + πF(0)δ(ω)`, ROC warnings, causal signal vs causal system. |

## Development

```bash
npm install
npm run dev        # local dev server
npm test           # Vitest (core math + registry)
npm run build      # type-check (strict) + production build into dist/
npm run preview    # serve dist/
```

Node 22 is used in CI.

## Project layout

```
src/
  core/
    math/      pure TS, no UI: matrices, expm, complex numbers, quaternions,
               quadrature, causal test signals (+ *.test.ts)
    ui/        shared React pieces: Canvas, Slider, Tex (KaTeX), Tabs,
               Callout, Step/Steps, plot + draw helpers, theme
    topic.ts   TopicMeta / TheoryModule types
  app/         shell: hash router, home page, topic page, registry
  topics/
    _template/             copy this to start a new topic (ignored by the registry)
    complex-structure/     meta.ts · Viz.tsx · Theory.tsx
    laplace-integration/   meta.ts · Viz.tsx · Theory.tsx
```

## Adding a topic

1. Copy `src/topics/_template/` to `src/topics/<your-slug>/` (lowercase, dashes;
   folders starting with `_` are ignored).
2. Edit `meta.ts`: `title`, `summary`, `tags`, optional `order` (home-page sort key).
3. Write `Viz.tsx` with a default-exported component. Use `Canvas` with a `draw`
   callback (CSS-pixel coordinates, theme palette passed in), `Slider`, `Tex`.
4. Write `Theory.tsx` exporting `Intuition`, `Derivation` and `Notes`. Build the
   derivation from `<Steps>` / `<Step title why>`; `why` is required and must say
   where the step comes from.
5. Put any non-trivial math in `src/core/math/` and add a `*.test.ts` next to it.
6. `npm run dev`. The topic appears on the home page automatically
   (`import.meta.glob` in `src/app/registry.ts`). No other file needs editing.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`: `npm ci` → tests →
build → deploy `dist/` to GitHub Pages. One-time setup in the repo:
**Settings → Pages → Source: GitHub Actions**.

## Roadmap

- Kalman filter
- Park / Clarke transform
- Matrix exponential and state space
- NVH spectral analysis

## Assumptions

Choices made where the brief left room:

- **Routing:** hash routes (`#/topic/<slug>`) so deep links work on GitHub Pages without a 404 redirect hack; Vite `base: './'` so the site works under any repo name.
- **Theory format:** `Theory.tsx` (not MDX), so there is no MDX toolchain and formulas use the same `Tex` component as the visualisations. A theory module exports three components (`Intuition`, `Derivation`, `Notes`), so the page shell can enforce the section order.
- **`b → 0` in `complex-structure`:** b = 0 is impossible (it would need −a² = 1), so the slider value is clamped to |b| ≥ 0.05 and a warning is shown. The sign of b sets the rotation direction.
- **Conjugator:** `P = [e₁, M e₁] = [[1, a], [0, c]]` (any non-zero first column works; e₁ keeps the formula short).
- **"How much does A rotate":** A is split into `A_c = (A − MAM)/2` (commutes with M, fixed) and `A_a = (A + MAM)/2` (anticommutes, rotates as `e^{2tM} A_a`). The UI reports `‖A_a‖ / √(‖A_c‖² + ‖A_a‖²)` next to `‖[M, A]‖`.
- **Quaternion view:** basis order (1, i, j, k), M = left multiplication by the unit pure quaternion n. "2D slice" is shown two ways: projection onto a chosen coordinate plane (ellipse in general) and the invariant plane span{p₀, M p₀} (exact circle). The sphere picker drags on the front hemisphere; the θ slider reaches the back.
- **User-drawn signal:** piecewise linear on 0 ≤ t ≤ 8, zero afterwards (finite support → F is entire; its transform is computed numerically).
- **σ range:** −0.6 … 2, deliberately reaching below the ROC so the divergence warning can be seen.
- **Animation:** starts paused when the OS asks for reduced motion.
- **Theme:** follows the system by default; the header button cycles system → light → dark and the choice is stored in `localStorage`.
- **TypeScript:** pinned to 5.9 (`strict`, `noUncheckedIndexedAccess`); TS 7 was too new to rely on.

## Author

Built by [Eren Can Almaz](https://writerforight.github.io/), an Electrical Engineering (Elektrotechnik)
student at RWTH Aachen University who builds interactive tools that make engineering visible.

## License

MIT, see [LICENSE](LICENSE).
