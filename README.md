# Adhithya’s Codeforces practice

[Profile](https://codeforces.com/profile/adhithyapandiri) · Python · 60 minutes a day · Target date 31 August 2027

**Goal** — Become comfortable turning an unfamiliar problem into a correct algorithm, explaining why it works and estimating how long it runs. Aim for 1200, with 1400 as a stretch. Reassess monthly using independent solves and contest performance.

[Start week one](week-01.md) · Local log in `practice.csv` · [Starting history](baseline.csv)

## Hosted dashboard

Vercel builds the `dashboard` directory from GitHub's `main` branch using the hosted Vite mode. The hosted app reads a public Codeforces snapshot and refreshes it directly from Codeforces with a read-only Vercel function as fallback. Run `node server/snapshot.mjs` in `dashboard` to refresh the bundled snapshot before a future commit.

Training progress stays in each browser under the site origin. Use the stable production URL and export progress in Settings before clearing site data. The hosted site has no access to the local SQLite file, CSV practice log or solution archive. Those files are excluded from Git.

## Ascend dashboard on Mac

[Open the dashboard](http://127.0.0.1:4317) on this Mac. If the server is stopped, double-click `Open Ascend.command` in Finder. Keep its Terminal window open while training. Use Control-C there to stop the server.

1. Start training to begin the first timer. Select a task title to open its lesson or practice log. Use the play buttons to switch timers.
2. Solve on Codeforces. Return to Ascend and use **Sync Codeforces** to refresh submissions, ratings, contests and the local solution library. A new accepted submission can check off a scheduled problem. Enter your help level and time to improve recommendations.
3. Log practice or check off completed tasks, then write your reflection. Review due problems before revealing notes. Adjust your time and rating goal under Settings.

The app uses your Mac's local date. After a day with recorded activity, the next plan carries unfinished work forward before adding due reviews and fresh problems. Opening the app alone does not advance the plan. Difficulty adjusts by 100 points based on the last eight practice logs with a help level. The roadmap is a 34-week guide, followed by advanced study prompts.

### Storage and development

The server binds only to the loopback interface. Progress and the last Codeforces snapshot live in `dashboard/data/ascend.db`. Back up that file with the server stopped, along with `practice.csv` and `solutions/`. Settings also exports a readable JSON copy of your training state. The app imports new CSV rows by date and problem ID. Edit existing entries through the practice form. Use one active dashboard tab at a time.

The dashboard uses React, TypeScript, Vite and Node's built-in SQLite on Node 24. In `dashboard/`, use `npm ci` for a fresh install, `npm start` to build and run, or `npm run serve` to serve the current build. Once the first full sync has completed, run `npm test` with Chrome installed. The tests use a temporary database and never submit code.

## Saving a problem

Send the problem ID and accepted code, for example `266A AC` followed by your Python solution. I'll save only accepted code. Drafts and failed submissions stay in chat.

```text
solutions/
  266A/
    solution.py
    notes.md
```

The notes explain why the solution works, its complexity and one useful edge case. On a retry, solve the problem from scratch before opening either file.

## The daily hour

- **5 minutes** — Recall yesterday’s key idea without notes.
- **30 minutes** — Restate the task, work through a tiny example by hand, then code.
- **15 minutes** — Test boundaries and a tricky case. If stuck, ask for one hint and try again. If finished early, attempt the bonus problem.
- **10 minutes** — Explain why the algorithm works and how its work grows with the input. Record the attempt. Retry assisted problems after two days from a blank file.

When asking for help, share the problem link, your idea and any code or failing example. Ask for a hint, a code review or a walkthrough. Start with small hints by default.

## Roadmap

| Period | What to study | What to demonstrate |
| --- | --- | --- |
| Dec–Jan | Python lists and strings, counting, simulation, basic arithmetic, input limits and time complexity | Solve 7 of 10 fresh 800s independently within 25 minutes each and explain the edge cases. |
| Feb–Mar | Sets, dictionaries, sorting, prefix sums, gcd, divisibility and simple greedy choices | Solve 5 of 10 fresh 900s independently. Explain why a shortcut works or find a counterexample. |
| Apr–May | Two pointers, binary search, cumulative counts and greedy proofs | Solve 5 of 10 fresh 1000s independently. Compare a slow approach with a faster one. |
| Jun–Jul | Stacks, queues, recursion, BFS and DFS on grids, basic tree traversal | Solve mixed 1000–1100 problems without topic labels. Try two early contest problems in an hour. |
| August | Mixed timed practice, weakest topics and introductory one-dimensional dynamic programming if ready | Explain a state and transition on a small example. Retry missed contest problems without notes. |

Use the dates as guides. If the current difficulty is overwhelming, mix in easier problems and revisit the sticking point. Once core topics are solid, progress to more dynamic programming, shortest paths, disjoint sets, Fenwick trees and segment trees. Python is fine for the current plan. A C++ transition can wait.

## Weekly review

Use four days for new problems, one for retries, one for a timed set and one for reviewing the first missed problem. Join a rated Div. 4 or Div. 3 when the schedule works. For a strict one-hour day, use the first hour of a past round for practice. Only rated participation changes the rating.

Log one row per problem per practice session. Keep only metadata and short lessons in the log. Mark help as none, hint, editorial or walkthrough. Count a fresh independent solve only on a first encounter with no help. Each month compare independent solves by difficulty, time to first acceptance, and repeated mistakes. Choose one weakness for the next week.

## Starting point on 22 December 2026

[Rating history](https://codeforces.com/api/user.rating?handle=adhithyapandiri) shows two rated rounds, 383 then 610. [Submission history](https://codeforces.com/api/user.status?handle=adhithyapandiri) shows 25 distinct accepted problems out of 27 attempted. Past help and time spent are unknown. Revisit [2295B](https://codeforces.com/contest/2295/problem/B) for time complexity and [1407A](https://codeforces.com/problemset/problem/1407/A) for correctness after the foundations.
