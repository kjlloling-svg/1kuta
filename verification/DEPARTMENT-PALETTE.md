# Department palette and contrast

WCAG relative luminance; text/tint minimum 4.5:1; edge/surface minimum 3:1. Department names remain visible alongside every accent.

| Department slug | Theme | Text | Tint | Edge | Bright accent | Text/tint | Edge/surface |
|---|---|---|---|---|---|---|---|
| bsba-hrdm | Light | #654600 | #e6e1d6 | #654600 | #654600 | 6.63:1 | 8.64:1 |
| bs-nursing-midwifery | Light | #862347 | #ecdce2 | #862347 | #862347 | 6.78:1 | 8.95:1 |
| bsit-computer-technology | Light | #154d78 | #dae3e9 | #154d78 | #154d78 | 6.83:1 | 8.88:1 |
| bsed-social-studies | Light | #60386e | #e6dfe8 | #60386e | #60386e | 7.03:1 | 9.18:1 |
| bsed-mathematics | Light | #205537 | #dbe4df | #205537 | #205537 | 6.69:1 | 8.69:1 |
| dit-computer-technology | Light | #753911 | #e9dfd9 | #753911 | #753911 | 6.82:1 | 8.94:1 |
| dit-mechanical-technology | Light | #394767 | #dfe2e7 | #394767 | #394767 | 7.12:1 | 9.25:1 |
| bsba-hrdm | Dark | #f2d178 | #36442c | #f2d178 | #f2d178 | 7.01:1 | 10.41:1 |
| bs-nursing-midwifery | Dark | #ffb7cf | #384039 | #ffb7cf | #ffb7cf | 6.59:1 | 9.50:1 |
| bsit-computer-technology | Dark | #a7d3ff | #2a4441 | #a7d3ff | #a7d3ff | 6.70:1 | 9.85:1 |
| bsed-social-studies | Dark | #e2b8fc | #334041 | #e2b8fc | #e2b8fc | 6.41:1 | 9.18:1 |
| bsed-mathematics | Dark | #abe0bc | #2a4636 | #abe0bc | #abe0bc | 6.96:1 | 10.38:1 |
| dit-computer-technology | Dark | #ffc18f | #38412f | #ffc18f | #ffc18f | 6.76:1 | 9.76:1 |
| dit-mechanical-technology | Dark | #c1caf2 | #2e433f | #c1caf2 | #c1caf2 | 6.53:1 | 9.55:1 |

Approximate severity-1 linear-sRGB Machado simulations (screening, not an accessibility certification):

| Simulation | Minimum text/tint ratio across both themes |
|---|---|
| protanopia | 6.06:1 |
| deuteranopia | 6.13:1 |
| tritanopia | 6.37:1 |

Hue differences can converge under these simulations. Department names and program-card numbers preserve identification without color. [Machado primary-source thesis, Appendix A](https://www.inf.ufrgs.br/~oliveira/students_dissertations/Masters/Gustavo_Machado_Masters_thesis_UFRGS_2010.pdf).

Unknown department fallback: muted text, soft tint, line edge; its displayed name is retained. See THEME-CONTRAST.md for neutral fallback measurements.

Common color-vision deficiencies: color is never the only identifier; program names and program-card numbers remain visible. Physical-device testing is listed separately in HEADER-UPDATE.md.

[W3C text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [W3C non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
