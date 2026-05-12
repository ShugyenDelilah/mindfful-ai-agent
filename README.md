
# MindfulAI

### AI-Powered Mindfulness, Journaling, and Habit Tracking Assistant

MindfulAI is a personal wellness companion that combines daily journaling, habit tracking, mood visualization, and AI-generated reflections into a single cohesive experience. Unlike productivity tools that optimize output, MindfulAI is designed to cultivate self-awareness — helping users understand their emotional patterns, build consistent daily habits, and receive thoughtful, empathetic feedback from an AI companion named Sage.

---

## Overview

Self-awareness is the foundation of meaningful personal growth, yet most digital tools either ignore it entirely or reduce it to streaks and step counts. MindfulAI takes a different approach. The journaling interface invites free-form writing with a daily prompt, then delivers a structured AI reflection that acknowledges feelings, identifies themes, and closes with a question worth sitting with. The habit tracker builds streaks with visual history. The mood chart turns emotional data into a readable timeline. The insights engine synthesizes everything — journal entries, mood logs, and habit completion — into honest, pattern-based observations.

Every feature is designed to feel like a journal that became intelligent, not an app that became warm.

---

## Architecture

MindfulAI is a single Next.js application with a server-side Azure OpenAI API proxy. All user data — journal entries, habit completion records, mood logs — is persisted in localStorage with no external database dependency. The AI reflection engine runs exclusively server-side, keeping API credentials off the client.

```
app/
├── api/
│   └── sage/
│       └── route.ts            # Server-side Azure OpenAI API proxy
├── page.tsx                    # Root orchestration and tab routing
├── layout.tsx
└── globals.css                 # Warm organic design system

components/
├── Sidebar.tsx                 # Navigation, breathing orb, session stats
├── JournalTab.tsx              # Daily writing interface and entry history
├── HabitsTab.tsx               # Habit check-ins, streaks, and progress
├── MoodTab.tsx                 # Mood bar chart and distribution analysis
└── InsightsTab.tsx             # AI pattern analysis across all data

lib/
├── types.ts                    # Shared types, mood config, system prompt
└── useLocalStorage.ts          # Persistent state hook
```

---

## Features

### Journal Tab

The primary interface. Each day presents a rotating writing prompt drawn from a curated set of ten introspective questions. Users select their current mood from five options — Great, Good, Okay, Low, Rough — each with a distinct color that propagates through the UI. The writing area uses Lora serif in italic rendering, deliberately chosen to feel like writing in a physical journal rather than typing into a form.

On submission, the entry and mood selection are sent to Sage, who responds with a structured reflection. The reflection acknowledges the emotional content of the entry, identifies recurring themes, and closes with a single grounding question. Responses are intentionally concise — three to five sentences — to feel intimate rather than clinical.

Past entries are accessible in a right-hand panel, each summarized with mood indicator and a two-line excerpt. Selecting a past entry surfaces its original AI reflection below the writing area.

### Habits Tab

Users can track any number of daily habits, each with a custom icon and auto-assigned color. The tab displays a progress bar for the current day, updating in real time as habits are checked off. Each habit card shows a seven-dot history row representing the past seven days — filled dots for completed days, empty for missed.

Streaks are calculated automatically. Completing a habit increments the streak counter; missing a day resets it. A flame indicator appears alongside habits with active streaks. Four default habits are pre-loaded on first run to demonstrate the feature immediately.

### Mood Tab

Visualizes the user's emotional journey over time using a bar chart of the last fourteen journal entries. Each bar is color-coded by mood type and labeled with a corresponding emoji. A mood distribution panel below the chart shows the proportion of each mood type across the full entry history, with horizontal progress bars.

Summary cards at the top surface three aggregate metrics: total entries logged, average mood score on a 1-5 scale, and the most frequently logged mood.

### Insights Tab

The most analytically powerful feature. Four AI prompt buttons ask Sage to analyze the user's data from different angles: mood patterns across recent entries, the relationship between habit completion and overall wellbeing, recurring themes in journal content, and weekly focus recommendations.

Each query sends a structured context block to Sage containing the last seven journal entries with mood labels and excerpts, plus a per-habit summary of the current week's completion rate and streak length. Sage's response is rendered in an italic serif card attributed to the AI companion.

---

## Tech Stack

| Layer             | Technology                                |
| ----------------- | ----------------------------------------- |
| Framework         | Next.js 15 (App Router)                   |
| Language          | TypeScript                                |
| AI Inference      | Azure OpenAI — gpt-4o (or similar)        |
| State Persistence | localStorage via custom hook              |
| Styling           | CSS Variables, organic design system      |
| Typography        | Lora + Caveat + DM Sans                   |

---

## Getting Started

### Prerequisites

Create a `.env.local` file in the project root:

```env
AZURE_OPENAI_API_KEY=your_azure_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com
AZURE_OPENAI_DEPLOYMENT_NAME=your_deployment_name
AZURE_OPENAI_API_VERSION=2024-02-01
```

## Sage System Prompt Design

Sage operates under a carefully constructed system prompt that prioritizes emotional acknowledgment over advice. The prompt instructs Sage to validate before advising, identify specific themes rather than generic patterns, and close every reflection with a question rather than a conclusion. Toxic positivity is explicitly prohibited. The tone target is a trusted friend who listens deeply — not a therapist, not a life coach.

For insight queries, the prompt receives a structured data block containing the user's recent journal entries and habit completion records, enabling Sage to make specific, grounded observations rather than generic wellness platitudes.

---

## Data Schema

```typescript
interface JournalEntry {
  id: string;
  date: string;           // ISO date — one entry per day
  content: string;
  mood: 'great' | 'good' | 'okay' | 'low' | 'rough';
  aiReflection: string;
  timestamp: string;
}

interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  streak: number;
  completedDates: string[];   // ISO date strings
  createdAt: string;
}
```

---

## API Reference

### POST /api/sage

Proxies requests to the Azure OpenAI inference API. Configured with a slightly elevated temperature (0.8) relative to other projects in this series, reflecting the more expressive, empathetic tone required for wellness content.

```typescript
// Request
{
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
}

// Response
{
  text: string
}
```

---

## Default Habits

Four habits are pre-loaded on first run to demonstrate the feature with populated state:

| Habit                    | Icon       | Color      |
| ------------------------ | ---------- | ---------- |
| Morning meditation       | Yoga pose  | Lavender   |
| Drink 8 glasses of water | Water drop | Sky blue   |
| Evening walk             | Leaf       | Sage green |
| Gratitude practice       | Blossom    | Blush      |
