# Breach Response Simulator

A branching decision simulation where you play incident lead during a live data breach at a fictional Nigerian fintech. Every choice costs time against a ticking 72-hour NDPR notification clock, and shifts four hidden metrics — Containment, Data Exposure Risk, Regulatory Risk, and Public Trust — toward one of several possible outcomes.

[Live demo](#) · *(replace with your GitHub Pages link once deployed)*

## Why this exists

Most compliance portfolio pieces are checklists — useful, but they test knowledge, not judgment. Real incident response is a sequence of imperfect decisions made under time pressure with incomplete information. This simulator tries to put the player in that position: the "right" answer usually involves trade-offs, not a clean checkbox.

The scenario is built around NDPR Article 2.10's 72-hour breach notification requirement, because it's a real, specific, time-bound legal obligation that creates genuine tension — wait for more facts and you risk missing the deadline; act fast and you risk acting on incomplete information.

## How it works

- 7 sequential decisions, each with 2–3 options
- Each option costs simulated hours and shifts the four metrics by a fixed amount
- The notification-timing decision (SITREP 04) is the centerpiece: choosing to wait for a full forensic report adds enough simulated hours that, combined with earlier delays, it can push you past the 72-hour window — which is checked dynamically and scored as an actual regulatory violation, not just a slow choice
- A live incident log builds a timeline of every decision as you go
- The debrief screen grades the run (Textbook Response / Contained but Costly / Exposure Mounted / Total Loss of Control / Regulatory Breach if the deadline was missed) and reviews each choice individually

## Tech stack

Vanilla HTML, CSS, and JavaScript. No build step, no dependencies, deployable directly to GitHub Pages.

## Running it locally

```bash
git clone https://github.com/<your-username>/breach-response-simulator.git
cd breach-response-simulator
```

Open `index.html` directly in a browser, or serve it locally:

```bash
npx serve .
```

## Disclaimer

This is a fictional training scenario. PayNova is not a real company, no real breach or data is involved, and the scoring model is illustrative — built to demonstrate trade-off thinking in incident response, not to model real regulatory risk precisely.

## What I'd do next

- Add a second scenario (e.g. a ransomware incident) to show the engine isn't hardcoded to one story
- Let the consequence text reference earlier choices, so the narrative branches more visibly, not just the metrics
- Add a shareable results card (image export) so a finished run is easy to post
