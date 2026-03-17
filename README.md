# Exercise Split Selector App

A lightweight, browser-based tool that suggests a weekly training split based on user goals, training frequency, workout duration, and training experience.

## Overview

This app helps users choose a workout split using simple training-science rules.
Users provide:

- Primary goal
- Training experience
- Training days per week
- Workout length in minutes

The app returns:

- A recommended training split
- A recovery score and workload summary
- A sample week preview
- Feedback warnings for potentially suboptimal inputs
- Shareable and saved setups

## Features

- Goal-based recommendations (`strength`, `hypertrophy`, `fat loss`, `general fitness`)
- Experience-aware adjustments (`beginner`, `intermediate`, `advanced`)
- Frequency-based split selection (2 to 7 days/week)
- Live workload, recovery, and schedule generation
- Quick presets, saved state, and shareable URLs
- No dependencies, build tools, or install step

## Recommendation Logic

Base split by training days:

| Days/Week | Base Recommendation |
| --- | --- |
| `<= 2` | Full Body (each session) |
| `3` | Upper / Lower / Full Body |
| `4` | Upper / Lower Split |
| `5` | Push / Pull / Legs + Upper/Lower |
| `>= 6` | Push / Pull / Legs (PPL) |

Goal adjustments:

- `strength` and `days >= 4` adds compound-lift emphasis
- `hypertrophy` and `days >= 5` adds higher weekly volume guidance
- `fat loss` adds conditioning/cardio finishers guidance

Experience adjustments:

- `beginner` favors simpler progression and warns earlier on excessive frequency
- `advanced` tolerates more training but receives stricter recovery scoring

Warning triggers:

- Workout length under 30 minutes
- Hypertrophy with fewer than 4 training days
- Strength with more than 5 training days
- 6+ days with sessions longer than 90 minutes

## Getting Started

1. Clone or download this repository.
2. Open `index.html` in your browser.
3. Enter your training inputs.
4. Click **Generate Program**.

Optional local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project Structure

```text
exercise-split-selector-app/
- index.html   # App markup
- styles.css   # App styling
- script.js    # Recommendation logic and interactivity
- README.md
```

## Tech Stack

- HTML
- CSS
- Vanilla JavaScript

## Notes

- This tool is educational and guidance-based.
- It is not medical advice or individualized coaching.
