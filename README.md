# Git Wrapped 2026

**Your GitHub year, wrapped.** A Spotify Wrapped-style animated recap of your coding activity, built with Next.js.

Enter a GitHub username, and Git Wrapped pulls their contribution data for the **2026 calendar year** via the GitHub GraphQL API, then plays back an animated slideshow of their year in code, with customizable slides and a gamification layer.

## How it works

1. Enter a GitHub username on the homepage
2. The app fetches that user's contributions for the wrapped year (Jan 1 – Dec 31, or up to today if the year is still running) via the GitHub GraphQL API
3. Preview your stats on a cover card, then customize which slides to include
4. Hit "Play Wrapped" for an animated, slide-by-slide recap of your coding year

## Slides

Each slide is a self-contained, animated component:

| Slide | What it shows |
|---|---|
| `intro` | Animated GitHub logo + username reveal |
| `totalCommits` | Total contributions with animated counter, plus total commits and days of coding |
| `commitRank` | Contribution milestone badge based on your yearly total |
| `topLanguages` | Top 3 languages from your repos |
| `topRepos` | Top repositories by year-scoped activity (commits/PRs/issues), with new vs maintained summary |
| `mostActiveDay` | Most active weekday, plus the calendar date with the most contributions |
| `mostActiveMonth` | Month with highest activity |
| `longestStreak` | Longest consecutive-day streak |
| `starsEarned` | Total stars across all repos |
| `persona` | Assigns a character class based on your stats |
| `archetype` | New year archetype (e.g. The 3 AM Shipper, The Refactorer) plus a one-sentence year summary |
| `codingHour` | 24-hour UTC clock of when you commit (from commit timestamps), with Night Owl / Early Bird / 9-to-5er label, weekend share, and longest session |
| `commitWords` | Commit-message word cloud, "fix / wip / final / asdf / please work" counts, and monthly emotional arc |
| `commitTypes` | Conventional-commit donut (`feat:`, `fix:`, `chore:`, …) and share of prefixed commits |
| `pullRequests` | PRs opened, merged, reviewed, issues closed, and median time to merge |
| `yearOverYear` | Contribution comparison against the previous calendar year |
| `achievements` | Unlockable badges (Wildfire, Polyglot, Weekend Warrior, etc.) |
| `summary` | Final recap card (card + receipt, downloadable PNG) |

Commit-message, PR, and issue stats come from GitHub's search API using a sample of up to 100 public commits per quarter (up to 400 across the year) so the hour, word, and mood stats span the whole year. The UI shows the sample size on affected slides. If search is unavailable or rate-limited, the affected slides show a graceful empty state instead of failing the whole wrapped. Successful responses are cached in memory for 10 minutes to keep search usage low.

## Gamification

Based on your stats, you get assigned a persona:

- **The Machine** - 30+ day streak
- **The Architect** - 5+ languages
- **The Artist** - 1000+ commits
- **The Ghost** - fewer than 50 commits
- **The Fixer** - everyone else

Plus unlockable badges: Wildfire (14+ day streak), Polyglot (5+ languages), Weekend Warrior (most active on Sat/Sun), Stargazer (earned a star), Top Tier (high contribution total).

## Stack

- **Framework:** Next.js 16 + React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Components:** shadcn/ui (Radix primitives)
- **Animations:** Framer Motion (`motion` package)
- **Charts:** Chart.js + react-chartjs-2
- **GitHub API:** Octokit (GraphQL)
- **Package manager:** Bun

## Getting started

```bash
# Clone
git clone https://github.com/nalindalal/git-wrapped.git
cd git-wrapped

# Install dependencies
bun install

# Set up environment variable
cp .env.example .env.local
```

Add your GitHub token to `.env.local`:

```
GITHUB_TOKEN=ghp_your_token_here
```

You need a [GitHub personal access token](https://github.com/settings/tokens) with `read:user` and `repo:read` scopes.

```bash
# Run dev server
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

## Configuration

The wrapped year lives in `wrapped.config.ts` and is the single source of truth for the API query and every year label in the UI:

```ts
export const WRAPPED_YEAR = 2026; // bump this each wrapped season
```

Edit `wrapped.config.ts` to change the other defaults:

```ts
export const defaultWrappedConfig: WrappedConfig = {
    theme: "neon",          // "neon" | "dark" | "minimal" | "doomsday" | "dune"
    slides: [
        "intro", "totalCommits", "commitRank", "topLanguages",
        "archetype", "codingHour", "commitWords", "commitTypes",
        "pullRequests", "yearOverYear", "mostActiveDay",
        "mostActiveMonth", "longestStreak", "heatmap",
        "starsEarned", "summary",
    ],
    animations: "smooth",   // "smooth" | "fast" | "none"
    showHeatmap: true,
};
```

## Themes

Pick a theme in the customize panel before playing; the cover card previews it live.

| Theme | Id | Direction |
|---|---|---|
| **Neon Terminal** | `neon` | Midnight glass and GitHub green |
| **Midnight** | `dark` | Cool blue on deep navy |
| **Paper** | `minimal` | Editorial ink on warm cream, serif display |
| **Doomsday** | `doomsday` | Hazard yellow and alarm red, condensed caps, scanlines |
| **Dune** | `dune` | Spice amber over a desert horizon, classical serif display |

Themes are a token system in `lib/themes.ts` (colors, fonts, radius) applied through `components/ThemeProvider.tsx` as `--w-*` CSS variables and Tailwind `w-*` utilities, so every slide, chart, and the exported summary PNG follow the selected theme. To add one, extend `ThemeId` in `types/wrapped.ts` and add its token set to `THEMES` in `lib/themes.ts`.

### Year-scoped API

`GET /api/stats?username=<login>` returns stats for `WRAPPED_YEAR`. To preview another year (any year from 2008 up to the current one), pass it explicitly:

```bash
curl "http://localhost:3000/api/stats?username=octocat&year=2025"
```

The response includes the resolved `year`, and `totalCommits` is the sum of contributions inside that calendar year only. Alongside the core contribution stats it returns `commitAnalysis`, `pullRequests`, `issuesClosed`, `yearOverYear`, `archetype`, and `yearInOneLine`.

## License

MIT
