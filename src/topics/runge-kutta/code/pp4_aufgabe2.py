"""PP4 Aufgabe 2 – sechs Runge-Kutta-Verfahren über ihre Butcher-Tableaus.

Testgleichung y' = lam*y, y(0) = 1, T = 1; Fehler bei t = T für h = 2^-1 ... 2^-10.
"""
import numpy as np
from scipy.optimize import fsolve

# >>> problem
def f(t, y, lam=-4.0):
    """Rechte Seite der Testgleichung y' = lam*y."""
    return lam * y


def exakt(t, y0=1.0, lam=-4.0):
    return y0 * np.exp(lam * t)
# <<< problem


# >>> euler-implizit
def tableau_euler_implizit():
    return np.array([[1.0]]), np.array([1.0]), np.array([1.0])


def rk_schritt(f, A, b, c, t, y, h):
    """Ein Schritt nach (RK): k_i = f(t + c_i h, y + h sum_n a_in k_n), y_neu = y + h sum b_i k_i."""
    s = len(b)

    def G(k):                                  # Stufengleichungen G(k) = 0
        return k - np.array([f(t + c[i] * h, y + h * A[i] @ k) for i in range(s)])

    if np.allclose(np.triu(A), 0):             # explizit: der Reihe nach
        k = np.zeros(s)
        for i in range(s):
            k[i] = f(t + c[i] * h, y + h * A[i] @ k)
    else:                                      # implizit: fertiger Löser
        k0 = np.full(s, f(t, y))               # Startwert k_i = f(t_j, y_j)
        k = fsolve(G, k0, full_output=True)[0]
        assert np.linalg.norm(G(k)) < 1e-10, "fsolve nicht konvergiert"
    return y + h * b @ k
# <<< euler-implizit


# >>> crank-nicolson
def tableau_crank_nicolson():
    A = np.array([[0.0, 0.0],
                  [0.5, 0.5]])
    return A, np.array([0.5, 0.5]), np.array([0.0, 1.0])
# <<< crank-nicolson


# >>> gauss2
def tableau_gauss2():
    r = np.sqrt(3) / 6                         # c = Gauß-Legendre-Punkte auf [0, 1]
    A = np.array([[1/4,     1/4 - r],
                  [1/4 + r, 1/4]])
    return A, np.array([0.5, 0.5]), np.array([0.5 - r, 0.5 + r])
# <<< gauss2


# >>> euler-explizit
def tableau_euler_explizit():
    return np.array([[0.0]]), np.array([1.0]), np.array([0.0])
# <<< euler-explizit


# >>> heun
def tableau_heun():
    A = np.array([[0.0, 0.0],
                  [1.0, 0.0]])
    return A, np.array([0.5, 0.5]), np.array([0.0, 1.0])
# <<< heun


# >>> rk4
def tableau_rk4():
    A = np.array([[0.0, 0.0, 0.0, 0.0],
                  [0.5, 0.0, 0.0, 0.0],
                  [0.0, 0.5, 0.0, 0.0],
                  [0.0, 0.0, 1.0, 0.0]])
    return A, np.array([1, 2, 2, 1]) / 6, np.array([0.0, 0.5, 0.5, 1.0])
# <<< rk4


# >>> ordnung
def loese(f, A, b, c, y0, T, N):
    h, y = T / N, y0
    for j in range(N):
        y = rk_schritt(f, A, b, c, j * h, y, h)
    return y                                   # Näherung für y(T)


def experiment():
    tableaus = {"Euler explizit": tableau_euler_explizit(), "Heun": tableau_heun(),
                "RK4": tableau_rk4(), "Euler implizit": tableau_euler_implizit(),
                "Crank-Nicolson": tableau_crank_nicolson(), "Gauß (s=2)": tableau_gauss2()}
    Ns = 2 ** np.arange(1, 11)
    hs = 1 / Ns
    for name, (A, b, c) in tableaus.items():
        fehler = np.array([abs(loese(f, A, b, c, 1.0, 1.0, N) - exakt(1.0)) for N in Ns])
        q = np.polyfit(np.log(hs[3:]), np.log(fehler[3:]), 1)[0]     # Steigung, h <= 1/16
        print(f"{name:16s} q = {q:.2f}")


if __name__ == "__main__":
    experiment()
# <<< ordnung
