const STORAGE_KEY = "exercise-split-selector-state-v2";
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DEFAULT_STATE = {
  goal: "strength",
  experience: "intermediate",
  days: 4,
  length: 60
};
const EMPTY_STATE = {
  goal: "",
  experience: "",
  days: DEFAULT_STATE.days,
  length: DEFAULT_STATE.length
};
let lastGeneratedState = null;

const PRESETS = {
  busy: {
    label: "Busy Week",
    goal: "general",
    experience: "beginner",
    days: 3,
    length: 40
  },
  build: {
    label: "Build Muscle",
    goal: "hypertrophy",
    experience: "intermediate",
    days: 5,
    length: 70
  },
  lean: {
    label: "Lean Out",
    goal: "fatloss",
    experience: "intermediate",
    days: 4,
    length: 45
  },
  performance: {
    label: "Performance",
    goal: "strength",
    experience: "advanced",
    days: 4,
    length: 75
  }
};

const GOAL_COPY = {
  strength: "The plan prioritizes repeated practice on the lifts that drive force production and keeps enough room for hard sets and full recovery between them.",
  hypertrophy: "The plan spreads volume across the week so more of your sets stay high quality instead of becoming junk volume in one long workout.",
  fatloss: "The plan keeps lifting in place to preserve muscle while using enough weekly frequency to support energy expenditure and consistency.",
  general: "The plan balances strength work, movement variety, and recovery so the routine stays easy to repeat week after week."
};

const EXPERIENCE_COPY = {
  beginner: "As a beginner, simple exercise selection and repeatable sessions will beat variety for its own sake.",
  intermediate: "At the intermediate stage, progress usually comes from balancing productive volume with enough recovery to keep performance steady.",
  advanced: "Advanced lifters usually benefit from cleaner fatigue management, tighter exercise choices, and at least one easier day each week."
};

const SESSION_LIBRARY = {
  upper: {
    title: "Upper Body",
    kind: "train",
    minutes: 1,
    effort: {
      strength: "Heavy focus",
      hypertrophy: "High-volume",
      fatloss: "Dense pace",
      general: "Balanced effort"
    },
    note: {
      strength: "Open with a press or weighted pull, then build the rest of the session around upper-body compounds.",
      hypertrophy: "Pair horizontal and vertical patterns so chest, back, and shoulders all get enough direct work.",
      fatloss: "Use opposing supersets to keep rest short without turning the whole workout into cardio.",
      general: "Mix one main press, one main pull, and a few accessories that you can progress steadily."
    }
  },
  lower: {
    title: "Lower Body",
    kind: "train",
    minutes: 1,
    effort: {
      strength: "Heavy focus",
      hypertrophy: "Tension first",
      fatloss: "Steady pace",
      general: "Balanced effort"
    },
    note: {
      strength: "Prioritize a squat or hinge pattern first, then add lower-volume accessory work that does not crush recovery.",
      hypertrophy: "Split knee-dominant and hip-dominant work so quads, glutes, and hamstrings all get enough quality sets.",
      fatloss: "Choose a manageable lower-body main lift, then move to circuits that keep total work high.",
      general: "Cover squat, hinge, and single-leg patterns while keeping the total session recoverable."
    }
  },
  full: {
    title: "Full Body",
    kind: "train",
    minutes: 1,
    effort: {
      strength: "Low exercise count",
      hypertrophy: "High coverage",
      fatloss: "Fast transitions",
      general: "Balanced effort"
    },
    note: {
      strength: "Hit one lower-body lift, one upper-body push, and one upper-body pull so skill practice stays high each week.",
      hypertrophy: "Touch every major movement pattern with a moderate amount of work instead of trying to do everything at once.",
      fatloss: "Use a lower-body lift plus two upper-body pairings to keep total-body demand high.",
      general: "A full-body day keeps the plan efficient while still training the big movement patterns."
    }
  },
  push: {
    title: "Push",
    kind: "train",
    minutes: 1,
    effort: {
      strength: "Press priority",
      hypertrophy: "High-volume",
      fatloss: "Dense pace",
      general: "Controlled pace"
    },
    note: {
      strength: "Center the session on one main press, then add shoulders and triceps only after the key work is done.",
      hypertrophy: "Layer compounds and isolation work so chest, shoulders, and triceps all see enough weekly volume.",
      fatloss: "Superset presses with smaller accessories so the workout moves without sacrificing form.",
      general: "Keep pressing volume moderate and use accessories to round out shoulder health."
    }
  },
  pull: {
    title: "Pull",
    kind: "train",
    minutes: 1,
    effort: {
      strength: "Back priority",
      hypertrophy: "High-volume",
      fatloss: "Dense pace",
      general: "Controlled pace"
    },
    note: {
      strength: "Lead with rows or weighted pulls and save grip-heavy accessory work for the back half of the session.",
      hypertrophy: "Give lats, upper back, and biceps their own work instead of relying on one big pulling movement.",
      fatloss: "Use chest-supported rows, pulldowns, and curls in compact pairings to keep output steady.",
      general: "Balance vertical and horizontal pulling to support posture and shoulder comfort."
    }
  },
  legs: {
    title: "Legs",
    kind: "train",
    minutes: 1,
    effort: {
      strength: "Heavy lower",
      hypertrophy: "Tension first",
      fatloss: "Steady pace",
      general: "Balanced effort"
    },
    note: {
      strength: "Use one lower-body main lift, one secondary pattern, and only the accessory work you can recover from.",
      hypertrophy: "Spread quad, glute, and hamstring work across a few exercises so the volume stays productive.",
      fatloss: "Keep the first lower-body movement strong, then shift to shorter-rest accessory blocks.",
      general: "Build the day around a squat or hinge pattern and add a small amount of unilateral work."
    }
  },
  conditioning: {
    title: "Conditioning",
    kind: "recover",
    minutes: 0.7,
    effort: {
      strength: "Light aerobic",
      hypertrophy: "Light aerobic",
      fatloss: "Calorie-focused",
      general: "Cardio mix"
    },
    note: {
      strength: "Keep conditioning easy enough that tomorrow's lifting still feels sharp.",
      hypertrophy: "Short, low-impact cardio is enough here. The goal is recovery support, not another hard leg day.",
      fatloss: "Pick a repeatable machine, incline walk, or circuit that adds output without blowing up recovery.",
      general: "Choose a short cardio session, loaded carries, or easy intervals to keep the week varied."
    }
  },
  mobility: {
    title: "Mobility and Core",
    kind: "recover",
    minutes: 0.45,
    effort: {
      strength: "Reset day",
      hypertrophy: "Reset day",
      fatloss: "Reset day",
      general: "Reset day"
    },
    note: {
      strength: "Use this day to move, breathe, and keep stiffness from stacking up between heavy sessions.",
      hypertrophy: "A shorter reset day helps you feel fresher for the next higher-volume workout.",
      fatloss: "Walk, do a little core work, and resist the urge to turn every day into a max-effort day.",
      general: "A short mobility block plus easy cardio keeps the week sustainable."
    }
  },
  recovery: {
    title: "Recovery Focus",
    kind: "recover",
    minutes: 0.35,
    effort: {
      strength: "Recovery",
      hypertrophy: "Recovery",
      fatloss: "Recovery",
      general: "Recovery"
    },
    note: {
      strength: "Aim for steps, food, and sleep. Recovery is part of the program, not a missed workout.",
      hypertrophy: "Growth depends on recovery too, so use this day to eat well and come back stronger.",
      fatloss: "Keep activity light and repeatable so you can stay consistent for the whole week.",
      general: "Take an easy day so the rest of the schedule stays fun and sustainable."
    }
  },
  off: {
    title: "Off Day",
    kind: "off",
    minutes: 0.2,
    effort: {
      strength: "Off",
      hypertrophy: "Off",
      fatloss: "Off",
      general: "Off"
    },
    note: {
      strength: "Stay loose, take a walk, and let fatigue drop before the next hard lift.",
      hypertrophy: "Keep recovery easy. More is not always better when weekly volume is already solid.",
      fatloss: "A full off day often makes the rest of the week easier to stick to.",
      general: "Use the extra room for life outside the gym so the plan remains realistic."
    }
  }
};

function clampNumber(value, min, max, fallback) {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return fallback;
  }
  return Math.min(Math.max(parsed, min), max);
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function sanitizeState(state, options = {}) {
  const allowBlank = options.allowBlank === true;
  const goalOptions = ["strength", "hypertrophy", "fatloss", "general"];
  const experienceOptions = ["beginner", "intermediate", "advanced"];

  return {
    goal: goalOptions.includes(state.goal)
      ? state.goal
      : allowBlank && state.goal === ""
        ? ""
        : DEFAULT_STATE.goal,
    experience: experienceOptions.includes(state.experience)
      ? state.experience
      : allowBlank && state.experience === ""
        ? ""
        : DEFAULT_STATE.experience,
    days: clampNumber(state.days, 2, 7, DEFAULT_STATE.days),
    length: clampNumber(state.length, 20, 120, DEFAULT_STATE.length)
  };
}

function readStateFromInputs() {
  return sanitizeState({
    goal: document.getElementById("goal").value,
    experience: document.getElementById("experience").value,
    days: document.getElementById("days").value,
    length: document.getElementById("length").value
  }, { allowBlank: true });
}

function applyStateToInputs(state) {
  const safeState = sanitizeState(state, { allowBlank: true });
  document.getElementById("goal").value = safeState.goal;
  document.getElementById("experience").value = safeState.experience;
  document.getElementById("days").value = safeState.days;
  document.getElementById("length").value = safeState.length;
}

function loadStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (!["goal", "experience", "days", "length"].some((key) => params.has(key))) {
    return null;
  }

  return sanitizeState({
    goal: params.get("goal"),
    experience: params.get("experience"),
    days: params.get("days"),
    length: params.get("length")
  }, { allowBlank: true });
}

function loadStoredState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return sanitizeState(JSON.parse(raw), { allowBlank: true });
  } catch (error) {
    return null;
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeState(state, { allowBlank: true })));
  } catch (error) {
    // Ignore storage failures so the rest of the app still works offline.
  }
}

function buildShareUrl(state) {
  const safeState = sanitizeState(state);
  const url = new URL(window.location.href);
  url.searchParams.set("goal", safeState.goal);
  url.searchParams.set("experience", safeState.experience);
  url.searchParams.set("days", safeState.days);
  url.searchParams.set("length", safeState.length);
  return url.toString();
}

function syncUrl(state) {
  const url = new URL(window.location.href);
  url.searchParams.set("goal", state.goal);
  url.searchParams.set("experience", state.experience);
  url.searchParams.set("days", state.days);
  url.searchParams.set("length", state.length);
  history.replaceState({}, "", url);
}

function setStatus(message) {
  document.getElementById("statusMessage").textContent = message || "";
}

function isStateComplete(state) {
  return Boolean(state.goal && state.experience);
}

function statesMatch(firstState, secondState) {
  if (!firstState || !secondState) {
    return false;
  }

  return (
    firstState.goal === secondState.goal &&
    firstState.experience === secondState.experience &&
    firstState.days === secondState.days &&
    firstState.length === secondState.length
  );
}

function getStartupState(sharedState, storedState) {
  if (sharedState) {
    return sharedState;
  }

  if (storedState) {
    return {
      ...EMPTY_STATE,
      days: storedState.days,
      length: storedState.length
    };
  }

  return EMPTY_STATE;
}

function updateActionState(state) {
  const isComplete = isStateComplete(state);
  const matchesGeneratedPlan = statesMatch(state, lastGeneratedState);

  document.getElementById("generateBtn").disabled = !isComplete;
  document.getElementById("shareBtn").disabled = !isComplete || !matchesGeneratedPlan;
}

function clearResults() {
  document.getElementById("summaryStrip").innerHTML = "";

  const output = document.getElementById("output");
  output.hidden = true;
  output.innerHTML = "";
}

function clearUrlState() {
  const url = new URL(window.location.href);
  ["goal", "experience", "days", "length"].forEach((key) => {
    url.searchParams.delete(key);
  });
  history.replaceState({}, "", url);
}

function handleFormChange(statusMessage) {
  const state = readStateFromInputs();
  applyStateToInputs(state);
  syncPresetHighlight(state);
  updateActionState(state);
  saveState(state);

  if (!lastGeneratedState) {
    clearResults();
    clearUrlState();
  }

  if (statusMessage) {
    setStatus(statusMessage);
    return state;
  }

  if (!isStateComplete(state)) {
    setStatus(
      lastGeneratedState
        ? "Choose both dropdown menus and press Build My Split to update your plan."
        : "Choose both dropdown menus and press Build My Split to generate your split."
    );
    return state;
  }

  if (!lastGeneratedState) {
    setStatus("Press Build My Split to generate your plan.");
    return state;
  }

  if (!statesMatch(state, lastGeneratedState)) {
    setStatus("Inputs changed. Press Build My Split to update your plan.");
    return state;
  }

  setStatus("Plan is up to date.");
  return state;
}

function getBaseSplit(days) {
  if (days <= 2) {
    return "Full Body";
  }
  if (days === 3) {
    return "Upper / Lower / Full Body";
  }
  if (days === 4) {
    return "Upper / Lower";
  }
  if (days === 5) {
    return "Push / Pull / Legs + Upper / Lower";
  }
  if (days === 6) {
    return "Push / Pull / Legs";
  }
  return "High-frequency hybrid split";
}

function getSplitLabel(state) {
  let split = getBaseSplit(state.days);

  if (state.goal === "strength" && state.days >= 4) {
    split += " with compound lift priority";
  } else if (state.goal === "hypertrophy" && state.days >= 5) {
    split += " with extra volume slots";
  } else if (state.goal === "fatloss") {
    split += " plus conditioning finishers";
  } else if (state.goal === "general" && state.days >= 4) {
    split += " with mobility balance";
  }

  if (state.experience === "beginner") {
    split += " and simple progression";
  }

  return split;
}

function getWeeklyMinutes(state) {
  return state.days * state.length;
}

function getDoseScore(state) {
  const weeklyMinutes = getWeeklyMinutes(state);
  const goalMultiplier = {
    strength: 1.06,
    hypertrophy: 1.16,
    fatloss: 1.02,
    general: 0.96
  }[state.goal];

  const experienceMultiplier = {
    beginner: 0.92,
    intermediate: 1,
    advanced: 1.08
  }[state.experience];

  return Math.round((weeklyMinutes / 40) * goalMultiplier * experienceMultiplier);
}

function getRecoveryScore(state) {
  let score = 92;

  score -= Math.max(0, state.days - 3) * 8;
  score -= Math.max(0, state.length - 60) * 0.35;

  if (state.length < 45) {
    score += 4;
  }

  if (state.goal === "strength" && state.days >= 5) {
    score -= 5;
  }

  if (state.goal === "hypertrophy" && state.days >= 5) {
    score -= 3;
  }

  if (state.goal === "fatloss") {
    score -= 2;
  }

  if (state.experience === "beginner") {
    score += 4;
  }

  if (state.experience === "advanced") {
    score -= 4;
  }

  return Math.max(38, Math.min(96, Math.round(score)));
}

function getRecoveryLabel(score) {
  if (score >= 82) {
    return "Excellent";
  }
  if (score >= 70) {
    return "Strong";
  }
  if (score >= 58) {
    return "Manageable";
  }
  return "Aggressive";
}

function getWarnings(state) {
  const warnings = [];

  if (state.length < 30) {
    warnings.push("Sessions under 30 minutes work best when you keep the exercise list very small and skip filler work.");
  }

  if (state.goal === "hypertrophy" && state.days < 4) {
    warnings.push("Muscle gain is usually easier with at least 4 weekly sessions so volume does not get crammed into one or two marathon days.");
  }

  if (state.goal === "strength" && state.days > 5) {
    warnings.push("Too many hard lifting days can crowd out recovery, especially when strength is the main goal.");
  }

  if (state.days >= 6 && state.length > 90) {
    warnings.push("High frequency plus long sessions can pile up fatigue quickly. Consider trimming volume or using lighter days.");
  }

  if (state.experience === "beginner" && state.days > 5) {
    warnings.push("Most beginners progress faster with 3 to 4 consistent sessions than with daily hard training.");
  }

  if (state.goal === "fatloss" && state.days < 3) {
    warnings.push("For fat loss, training only twice per week can work, but daily activity and nutrition will need to do more of the heavy lifting.");
  }

  return warnings;
}

function getWhyThisWorks(state, recoveryScore) {
  const sessionLengthNote =
    state.length < 45
      ? "Shorter sessions keep the plan efficient, so each day should center on the highest-value movements first."
      : state.length > 80
        ? "Longer sessions give you room for main lifts and accessories, but they only pay off if you manage fatigue well."
        : "This session length gives you enough room for a main lift, supporting work, and a clean finish without dragging.";

  return [
    GOAL_COPY[state.goal],
    EXPERIENCE_COPY[state.experience],
    sessionLengthNote,
    "Recovery outlook: " + getRecoveryLabel(recoveryScore).toLowerCase() + "."
  ].join(" ");
}

function getTips(state, recoveryScore) {
  const tips = [];

  if (state.goal === "strength") {
    tips.push("Anchor each workout with one main compound lift and keep your heaviest sets well-rested.");
  }

  if (state.goal === "hypertrophy") {
    tips.push("Track weekly hard sets per muscle group so volume climbs only when recovery and performance support it.");
  }

  if (state.goal === "fatloss") {
    tips.push("Keep protein high and use conditioning as support work, not as a replacement for progressive resistance training.");
  }

  if (state.goal === "general") {
    tips.push("Keep one movement pattern you care about progressing every week so general training still has direction.");
  }

  if (state.length < 45) {
    tips.push("Cap most workouts at four or five exercises so the important work fits the clock.");
  } else {
    tips.push("Use the back half of each workout for accessories that support the goal instead of adding random extra volume.");
  }

  if (state.experience === "beginner") {
    tips.push("Repeat the same main lifts for four to six weeks before changing the split or exercise menu.");
  } else if (state.experience === "advanced") {
    tips.push("Rotate hard and moderate days so performance stays stable across the whole week.");
  } else {
    tips.push("Aim to add either a little load, one rep, or slightly better execution each week before adding more total work.");
  }

  if (recoveryScore < 60) {
    tips.push("If energy or performance dips for two weeks, cut 10 to 15 percent of volume before you add anything else.");
  }

  return tips.slice(0, 4);
}

function getWeekTemplate(days) {
  const templates = {
    2: ["full", "mobility", "off", "full", "recovery", "off", "off"],
    3: ["upper", "mobility", "lower", "off", "full", "recovery", "off"],
    4: ["upper", "lower", "recovery", "upper", "lower", "mobility", "off"],
    5: ["push", "pull", "legs", "recovery", "upper", "lower", "off"],
    6: ["push", "pull", "legs", "recovery", "push", "pull", "legs"],
    7: ["push", "pull", "legs", "upper", "lower", "conditioning", "full"]
  };

  return templates[days] || templates[DEFAULT_STATE.days];
}

function getSessionTag(kind) {
  if (kind === "train") {
    return { label: "Train", className: "train" };
  }
  if (kind === "recover") {
    return { label: "Recover", className: "recover" };
  }
  return { label: "Off", className: "off" };
}

function buildWeekPlan(state) {
  const template = getWeekTemplate(state.days);

  return template.map((type, index) => {
    const session = SESSION_LIBRARY[type];
    const tag = getSessionTag(session.kind);
    const sessionMinutes = Math.max(
      type === "off" ? 10 : 20,
      Math.round((state.length * session.minutes) / 5) * 5
    );

    return {
      dayLabel: DAY_LABELS[index],
      tag,
      title: session.title,
      note: session.note[state.goal],
      effort: session.effort[state.goal],
      minutes: sessionMinutes
    };
  });
}

function renderSummary(state) {
  const weeklyMinutes = getWeeklyMinutes(state);
  document.getElementById("summaryStrip").innerHTML = `
    <div class="summary-pill">
      <span>Split Style</span>
      <strong>${getBaseSplit(state.days)}</strong>
    </div>
    <div class="summary-pill">
      <span>Weekly Time</span>
      <strong>${weeklyMinutes} minutes across ${state.days} sessions</strong>
    </div>
    <div class="summary-pill">
      <span>Training Level</span>
      <strong>${capitalize(state.experience)} lifter with a ${capitalize(state.goal === "fatloss" ? "fat loss" : state.goal)} goal</strong>
    </div>
  `;
}

function renderOutput(state) {
  const splitLabel = getSplitLabel(state);
  const weeklyMinutes = getWeeklyMinutes(state);
  const doseScore = getDoseScore(state);
  const recoveryScore = getRecoveryScore(state);
  const recoveryLabel = getRecoveryLabel(recoveryScore);
  const warnings = getWarnings(state);
  const tips = getTips(state, recoveryScore);
  const weekPlan = buildWeekPlan(state);

  renderSummary(state);

  const output = document.getElementById("output");
  output.hidden = false;
  output.innerHTML = `
    <section class="result-hero">
      <div class="panel">
        <p class="section-kicker">Recommended Split</p>
        <h2 class="result-title">${splitLabel}</h2>
        <p class="result-copy">${getWhyThisWorks(state, recoveryScore)}</p>
      </div>

      <div class="score-card">
        <span>Recovery Outlook</span>
        <strong>${recoveryScore}/100</strong>
        <p>${recoveryLabel} recovery profile for this amount of weekly work.</p>
        <div class="score-track" aria-hidden="true">
          <span style="width:${recoveryScore}%"></span>
        </div>
      </div>
    </section>

    <section class="metric-grid">
      <div class="metric-card">
        <span>Weekly Minutes</span>
        <strong>${weeklyMinutes}</strong>
        <p>Total planned training time for the week based on your current inputs.</p>
      </div>
      <div class="metric-card">
        <span>Training Dose</span>
        <strong>${doseScore}</strong>
        <p>A simple score that rises with frequency, session length, and the demands of your goal.</p>
      </div>
      <div class="metric-card">
        <span>Session Density</span>
        <strong>${state.length} min average</strong>
        <p>${state.length < 45 ? "Fast-moving sessions that need ruthless exercise selection." : "Enough time for a main focus plus meaningful supporting work."}</p>
      </div>
      <div class="metric-card">
        <span>Best Match</span>
        <strong>${capitalize(state.goal === "fatloss" ? "fat loss" : state.goal)}</strong>
        <p>${EXPERIENCE_COPY[state.experience]}</p>
      </div>
    </section>

    <section class="insight-grid">
      <div class="panel">
        <h3>How to run this plan</h3>
        <p>Use the generated split as your weekly structure, then keep the exercise menu stable long enough to actually progress it.</p>
        <ul class="bullet-list">
          ${tips.map((tip) => `<li>${tip}</li>`).join("")}
        </ul>
      </div>
      <div class="panel">
        <h3>Coach notes</h3>
        ${
          warnings.length
            ? `
              <div class="warning-list">
                ${warnings.map((warning) => `<div class="warning-item">${warning}</div>`).join("")}
              </div>
            `
            : `<div class="callout success">Your current setup looks balanced for the goal you chose. The biggest win now is sticking with it long enough to progress.</div>`
        }
        <div class="callout warning">
          ${state.goal === "strength"
            ? "Strength is driven by quality work. Leave enough room in each session for warm-ups, top sets, and full rest periods."
            : state.goal === "hypertrophy"
              ? "Hypertrophy responds well to repeatable volume. If recovery stalls, trim a few accessory sets before changing the whole split."
              : state.goal === "fatloss"
                ? "Fat loss still works best when the plan feels repeatable. The best split is the one you can hit while your nutrition stays on track."
                : "General fitness pays off most when the split fits real life. Consistency beats the perfect weekly blueprint."}
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="plan-header">
        <div>
          <p class="section-kicker">Sample Week</p>
          <h3>What the schedule could look like</h3>
        </div>
        <p>Each day below is generated from your settings so you can see how the weekly rhythm changes in real time.</p>
      </div>
      <div class="schedule-grid">
        ${weekPlan.map((day) => `
          <article class="day-card">
            <div class="day-head">
              <span class="day-name">${day.dayLabel}</span>
              <span class="tag ${day.tag.className}">${day.tag.label}</span>
            </div>
            <h4>${day.title}</h4>
            <p>${day.note}</p>
            <div class="day-meta">
              <span>${day.effort}</span>
              <span>${day.minutes} min</span>
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function syncPresetHighlight(state) {
  const buttons = document.querySelectorAll(".chip");
  buttons.forEach((button) => {
    const preset = PRESETS[button.dataset.preset];
    const isActive =
      preset.goal === state.goal &&
      preset.experience === state.experience &&
      preset.days === state.days &&
      preset.length === state.length;

    button.classList.toggle("active", isActive);
  });
}

function generateSplit() {
  const state = readStateFromInputs();
  applyStateToInputs(state);
  syncPresetHighlight(state);

  if (!isStateComplete(state)) {
    saveState(state);
    updateActionState(state);

    if (!lastGeneratedState) {
      clearUrlState();
    }

    setStatus(
      lastGeneratedState
        ? "Choose both dropdown menus and press Build My Split to update your plan."
        : "Choose both dropdown menus and press Build My Split to generate your split."
    );
    return null;
  }

  lastGeneratedState = { ...state };
  saveState(state);
  syncUrl(state);
  updateActionState(state);
  renderOutput(state);
  setStatus("Plan refreshed.");
  return state;
}

function applyPreset(presetKey) {
  const preset = PRESETS[presetKey];
  if (!preset) {
    return;
  }

  applyStateToInputs(preset);
  handleFormChange(preset.label + " preset loaded. Press Build My Split to generate the plan.");
}

function randomizedInputs() {
  const options = [
    { goal: "strength", experience: "beginner", days: 3, length: 50 },
    { goal: "strength", experience: "advanced", days: 4, length: 80 },
    { goal: "hypertrophy", experience: "intermediate", days: 5, length: 65 },
    { goal: "hypertrophy", experience: "advanced", days: 6, length: 75 },
    { goal: "fatloss", experience: "intermediate", days: 4, length: 45 },
    { goal: "general", experience: "beginner", days: 3, length: 35 },
    { goal: "general", experience: "intermediate", days: 4, length: 55 }
  ];

  const choice = options[Math.floor(Math.random() * options.length)];
  applyStateToInputs(choice);
  handleFormChange("Random training scenario loaded. Press Build My Split to generate the plan.");
}

async function copyShareLink() {
  const currentState = readStateFromInputs();
  if (!isStateComplete(currentState)) {
    setStatus("Choose both dropdown menus and build a split before copying a share link.");
    return;
  }

  if (!lastGeneratedState) {
    setStatus("Build a split before copying a share link.");
    return;
  }

  if (!statesMatch(currentState, lastGeneratedState)) {
    setStatus("Press Build My Split to update the plan before copying a share link.");
    return;
  }

  const shareUrl = buildShareUrl(lastGeneratedState);

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(shareUrl);
    } else {
      const helper = document.createElement("textarea");
      helper.value = shareUrl;
      helper.setAttribute("readonly", "");
      helper.style.position = "absolute";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
    }

    setStatus("Share link copied to your clipboard.");
  } catch (error) {
    window.prompt("Copy this link:", shareUrl);
    setStatus("Automatic copy was unavailable, so the share link was shown manually.");
  }
}

function wireEvents() {
  ["goal", "experience", "days", "length"].forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("input", () => {
      handleFormChange();
    });
    input.addEventListener("change", () => {
      handleFormChange();
    });
  });

  document.querySelectorAll(".chip").forEach((button) => {
    button.addEventListener("click", () => applyPreset(button.dataset.preset));
  });

  document.getElementById("generateBtn").addEventListener("click", () => {
    generateSplit();
  });

  document.getElementById("randomBtn").addEventListener("click", randomizedInputs);
  document.getElementById("shareBtn").addEventListener("click", copyShareLink);
}

window.addEventListener("DOMContentLoaded", () => {
  const sharedState = loadStateFromUrl();
  const storedState = sharedState ? null : loadStoredState();
  const initialState = getStartupState(sharedState, storedState);

  applyStateToInputs(initialState);
  wireEvents();
  updateActionState(initialState);

  if (isStateComplete(initialState)) {
    lastGeneratedState = { ...initialState };
    generateSplit();

    if (sharedState) {
      setStatus("Loaded settings from the shared link.");
    }
  } else {
    lastGeneratedState = null;
    clearResults();
    clearUrlState();
    syncPresetHighlight(initialState);
    setStatus("Choose both dropdown menus and press Build My Split to generate your split.");
  }
});
