bien d'ajouté

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

French-speaking university students (typically master's / 3rd-year engineering school) preparing an exam in stochastic calculus for finance. They arrive days or weeks before the exam, alone, at a desk or on a phone between classes, and their job is to become able to *solve* exam problems (conditional expectation, martingales, Brownian motion, stochastic integral, Itô, Girsanov), not to read more notes. Many follow the course « Calcul stochastique pour la finance » the material is built from; others arrive from elsewhere and need the same path.

## Product Purpose

An exam-training environment built on one complete, consistent course: six chapters, revision sheets, methods, 68 chapter exercises, 26 real past-exam questions, 10 external exercises (Lamberton–Lapeyre), 181 flashcards, 178 quiz questions and a seven-day plan. Success means a student can sit the real 3-hour paper (Examen 2026), finish it, and know which topics still cost them points.

## Positioning

Every exercise, correction, flashcard and quiz item comes from the same course and uses its exact notation (\E, \F_n, W, \Pt, « Le cours derrière l'exercice »). The real past papers are corrected step by step and can be sat under exam conditions. A generic stochastic-calculus site cannot copy that coherence.

## Operating Context

Static site on GitHub Pages (https://redasalhi.github.io/calcul-stochastique/). Content is authored in LaTeX (Cours/, Fiches/, Corriges/, Plan_7_jours/) and converted by `construire_site.py` into `contenu.json`; `flashcards.json` and `quiz.json` are authored directly. Formulas render client-side with KaTeX and the course macros. Progress lives in localStorage on the student's device; there are no accounts and no backend.

## Capabilities and Constraints

- Single `index.html` (vanilla JS, no build step) + JSON data. Must stay GitHub Pages compatible with no server.
- Language: French only.
- Content must never be invented: no new theorems, exercises or solutions. Doubtful existing solutions are flagged, not silently changed.
- Exercises are open proofs/calculations: they cannot be machine-graded; only quiz items (QCM / vrai-faux) are auto-graded. Written answers are self-assessed against the correction.
- Exam date: optional, set by the student, stored locally.
- Images: Wikimedia Commons, credited in `credits.json`.

## Evidence on Hand

- Real past papers: « Examen 2026 » (6 questions de cours + 3 exercices) and « Anciens examens » (4 questions courtes + 2 exercices longs + 1 variante), both real papers of the course, with full corrections.
- 10 external exercises adapted from Lamberton & Lapeyre, labelled as such.
- No testimonials, statistics about users, or pass rates exist: none may be invented.

## Product Principles

1. Solve before you read: every surface pushes toward attempting a problem, then the correction.
2. One source of truth: the course's own notation and wording everywhere; nothing generic.
3. Honest feedback: scores show what is weak by topic; self-assessment is labelled as such; simulations are labelled as simulations, not proofs.
4. Progress is the student's: local, private, resettable, no account.

## Accessibility & Inclusion

WCAG AA contrast, full keyboard use (flashcards, quiz, exam navigation), reduced-motion respected, formulas readable at 390px without page-level horizontal scroll.
