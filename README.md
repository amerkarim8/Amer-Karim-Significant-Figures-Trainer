# Amer Karim — Significant Figures Trainer

The page is Arabic throughout: heading, labels, hints, the rule row, the drill prompt, the score and every
refusal message. Numbers and scientific notation stay Latin, inside left-to-right spans.

Counting and rounding significant figures is worth easy marks in every physics
and chemistry paper, and it is where a correct calculation loses marks for a
sloppy final line. This page teaches the rules, applies them, and then drills
them with a score.

Live page: <https://amerkarim8.github.io/Amer-Karim-Significant-Figures-Trainer/>

## What it does

- **Count** the significant figures in a written measurement, with the rule that
  decides it. Trailing zeros with no decimal point are reported as ambiguous
  rather than guessed at.
- **Round** a value to a chosen number of significant figures, plainly and in
  scientific notation, which is how an ambiguous measurement is made
  unambiguous. Rounding that crosses a decade is handled: 9.99 to two figures is
  10, which is 1.0 × 10¹.
- **Drill** with a new question each time, checking the answer and keeping a
  score. An answer in scientific notation is accepted when it has the same
  value.

## What it does not do

It does not decide how many figures an answer to a calculation should have (the
rule of the least precise input); it rounds to the number you ask for. It does
not handle uncertainties; for that see the error budget notebook.

## Why the numbers can be trusted

`lib.js` holds the rules and is loaded by both the page and the test suite. The
suite checks the counting rules on ten cases (0.00450 is three, 1200. is four,
1200 is two with a warning, 0.0007 is one, a bare 0 is one), the refusals, the
rounding cases including the decade-crossing 9.99 to 10, the scientific
notation, the drill being repeatable from its seed and always marked right when
answered with its own answer, and a scientific answer being accepted.

## Run it

```sh
git clone https://github.com/amerkarim8/Amer-Karim-Significant-Figures-Trainer.git
cd Amer-Karim-Significant-Figures-Trainer
node --test        # 8 tests, Node 18 or newer
```

Open `index.html` in a browser. No build step, no network calls.

## Files

- `lib.js` — the counting rules, the rounding and the drill (UMD: `require("./lib.js")` in Node, `SigFigLib` in the browser).
- `index.html` — the page.
- `test/sigfig.test.mjs` — rules tests and page wiring.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.
