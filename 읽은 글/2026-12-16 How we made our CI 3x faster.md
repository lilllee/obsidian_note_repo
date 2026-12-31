---
url: "https://glass.ramp.com/news/how-we-made-our-ci-3x-faster"
saved: 2026-12-16
tags:
  - Continuous-Integration
  - Software-Testing
  - Performance-Profiling
  - Test-Parallelization
  - CI-Pipeline-Optimization
---
## 한 줄

CI를 빠르게 만드는 가장 큰 효과는 도구를 바꾸는 것이 아니라, 시간이 어디에서 쓰이는지 측정하고 그 병목을 직접 없애는 데서 나온다.

## 인사이트

- **측정 전에는 병목을 짐작하지 못한다**: 이 팀의 두 가지 최대 개선 효과—jsdom의 computed styles 계산과 테스트당 앱 재빌드—는 누구의 예상 목록에도 없었고, 한 달간 빌드 타이밍을 읽으면서 발견됐다.
- **테스트 시간의 절반이 jsdom의 스타일 계산이었다**: 약 4,600개 테스트에서 매칭 불가능한 CSS 규칙을 건너뛰도록 jsdom을 패치하자 CPU 시간이 72분에서 34분으로 줄었다.
- **샤드는 파일 수가 아니라 기록된 실행 시간으로 채운다**: 파일 개수나 크기로 나누면 어떤 샤드는 다른 샤드의 2~3배 일을 맡게 되고, 가장 느린 파일이 전체 빌드를 결정한다.
- **CI를 빠르게 유지하려면 자동 감사가 필요하다**: 빌드는 새 의존성, 커지는 테스트 파일 등으로 매일 몇 초씩 느려지므로, Inspect가 매일 파이프라인을 점검하고 드리프트를 PR로 수정한다.

## 기억할 문장

> A check that needs a retry has a bug; find it.
>
> (재시도가 필요한 체크는 버그가 있다; 찾아라.)

> Audit before you parallelize. Split every job into waiting, setup and running, and fix the biggest part first.
>
> (병렬화하기 전에 감사하라. 모든 작업을 대기, 설정, 실행으로 나누고 가장 큰 부분부터 수정하라.)

## 관련 글

- [2026-12-04 1년간 시행착오 끝에 내 소프트웨어 공장이 마침내 순조롭게 돌아간다 GeekNews](2026-12-04%201%EB%85%84%EA%B0%84%20%EC%8B%9C%ED%96%89%EC%B0%A9%EC%98%A4%20%EB%81%9D%EC%97%90%20%EB%82%B4%20%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4%20%EA%B3%B5%EC%9E%A5%EC%9D%B4%20%EB%A7%88%EC%B9%A8%EB%82%B4%20%EC%88%9C%EC%A1%B0%EB%A1%AD%EA%B2%8C%20%EB%8F%8C%EC%95%84%EA%B0%84%EB%8B%A4%20GeekNews.md) (Software-Testing)

## 원문

Two months ago a build of Glass took six minutes. Today a full build, frontend and backend, takes 1 minute 50 seconds. A change that only touches the frontend gets lint, type check, build and tests back in 50 seconds.

Most of our code is now written by Inspect, our collaborative cloud coding agent. We ship far more changes than we used to, and the number keeps growing. Every one of them goes through CI, so every minute of build time is paid on every change.

The short version is one prompt you can hand to your coding agent on your own repository. I first shared it on X; vendor names are left out here.

```
Make this repo's CI as fast as possible without letting it lie. Target: a PR gets
its result in under 1 minute at the median and under 2 at p95.

Three rules outrank speed:
- The full suite runs before anything reaches main, in a merge queue. Selection only
  narrows PR feedback.
- Never hide failures. No retries, wider timeouts or skipped tests. A check that
  needs a retry has a bug; find it.
- Never check less. Lint rules and required checks only stay or grow.

First, audit. Pull the last 150 runs and split every job into waiting, setup and
running, at p50 and p95. Fix the biggest bucket first.

Then hit these budgets:
- Waiting, under 5 seconds: move every job onto faster runners and keep machines
  warm. Cancel a branch's in-progress run when a new commit lands.
- Setup, under 15 seconds: bake the toolchain into the runner image. Get PR cache
  hits above 95% by seeding caches from main, and cache node_modules itself. Use a
  blobless clone (`filter: blob:none`).
- Slowest job, under 35 seconds. No required job waits on another.
- Lint, under 1 second: `bun lint`. It reads the existing `.oxlintrc.json`. Turn on
  every rule you can.
- Format, under 1 second: `bun fmt`.
- Typecheck, under 5 seconds: `bun check` on TypeScript 7.
- Tests, under 30 seconds per shard: `bun test`. Test files keep their `vitest`
  imports. Isolate modules, not processes, reset state after every file, and run in
  random order to flush out leaks.
- Install and scripts: bun. Delete npm, yarn, pnpm, Prettier, ESLint, oxlint, Vitest
  and Jest. If a tool only exists in a canary, pin that exact canary.
- Shards: buy cores before shards, match workers to cores, and give each shard its
  own throwaway database. Split any test file over 20 seconds. Balance shards from
  file times that main records on every full run, and prove the shards together ran
  every file.
- Fewer tests, on evidence: for two weeks, log every test failure you fix as a
  caught regression or a change detector. Delete the files that only detect change
  and ban their patterns in AGENTS.md. Never delete tests for authorization, privacy,
  migrations or concurrency.
- Shape: run lint, typecheck, build and tests in parallel. Fold the small checks
  into one job that lists every failure.
- Selection: on PRs, run only the tests the diff can reach, and list the inputs
  that rerun everything. Then hide a real change from it on purpose and confirm CI
  goes red.
- Local, under 9 seconds: hk hooks. Pre-commit formats and lints staged files;
  pre-push runs the same check as CI. A hook, not a line in AGENTS.md, because agents
  skip steps.
- Keep it fast: fail any job that exceeds its budget.

The tools above are defaults; you need a measured reason to keep an old one. Before
each switch, run old and new side by side and list anything the new one misses.

One small PR per change, with before and after numbers from real runs. Do everything
you can without me first; bring anything that needs an account, a secret or a bigger
bill as one list with expected monthly cost. End with total CI time and cost, before
and after.
```

The rest of this post is what those instructions turned into on our repository. There were two kinds of work: moving every JavaScript check onto one tool, Bun, and measuring where the time went, which was rarely where we had assumed.

## Three rules that outrank speed

We set three rules before any speed target, so that the pipeline could not get faster by catching less.

- The full suite runs before anything reaches the main branch. It runs in the merge queue, on the merged result. The steps below that narrow what a pull request runs only change how soon you hear back.
- Never get faster by hiding failures. No blanket retries, no wider timeouts, no skipped tests. A check that needs a retry has a bug; find it.
- Never check less. Lint rules and required checks only stay or grow.

## Where six minutes went

We started by reading a month of build timings instead of guessing.

- The backend tests were the critical path: one job, a little over five minutes, and bound by Python's CPU use. Waiting on the database was 8% of it.
- Frontend test shards were held up by single files. One test file took 121 seconds, so no number of extra machines could finish sooner than that.
- Steps that did not depend on each other still ran one after another.

In the first round we split the backend suite across machines, cut the giant test files along feature lines, and stopped unrelated steps waiting on each other. That took the build from six minutes to about three.

The rest of this post is about the second round, from three minutes to under two.

## What we tried before Bun

Our tools were already the fast ones of their kind: the native TypeScript 7 compiler, oxlint, oxfmt and Vitest. So we first tried to get more out of them.

- Sharing workers between test files. This is Vitest's isolate: false, and usually the biggest win there is. For us 650 tests failed and the total time barely moved.
- Threads instead of processes. No gain, and more failures.
- A newer jsdom. It cut test time by about a fifth, but 68 tests failed: it treats the test environment as a desktop with a pointer, and hides controls that only show on hover.
- A shim for computed styles. A few lines in the test setup computed only the style property a test asked for, not all of them. Test time fell by 22%. It reached into jsdom's internals, so we did not want to keep it, but it showed where the time was.

Then we tried bun test. No stable release of Bun could run our suite: there was no DOM environment, and most of the mocking API our tests use was missing. The pre-release build had both, and the same tests ran on it without a rewrite.

Lint came last. On its own, saving 0.8 seconds was not worth a pre-release linter, and we decided to wait. Then we saw that the build already pinned for tests had the linter in it, so the switch added no new dependency and took one away.

## One tool instead of four

Our JavaScript checks used four tools: oxfmt, oxlint, tsc and Vitest. None was slow, but each was a dependency to install, a config to keep and a process to start, on every machine of every build.

Bun now does all four jobs.

Job

Was

Now

Took

Takes

Format

oxfmt

bun fmt

1.75 s

0.17 s

Lint

oxlint

bun lint

1.25 s

0.45 s

Type check

tsc

bun check

4.8 s

1.1 s

Test job

Vitest

bun test

1:50

0:42

The first three rows are the whole repository on one machine. The last is one frontend test job in CI, from checkout to green, running the full suite: nine machines took about 1:50 each under Vitest, and four take a median of 42 seconds each now.

The job that formats, lints, type checks and builds the frontend takes 47 seconds. So a frontend change has every answer in about 50.

The switch was cheap because each command reads what was already there:

- bun fmt has an oxfmt flavor, so the switch reformatted 13 files out of 1,716.
- bun lint reads the existing oxlint config, our own lint plugin and every inline suppression. With suppressions stripped, both linters reported the same 83 problems; Bun found four more.
- bun test implements the vitest module itself. Test files kept their imports, their mocks and Testing Library.

```
{
  "scripts": {
    "format:check": "bun fmt --check .",
    "lint": "bun lint --deny-warnings .",
    "types:check": "bun check -p tsconfig.json",
    "test": "bun test --parallel --isolate=modules"
  }
}
```

The cost is a pre-release dependency. The test features we needed and the linter are not in a stable release yet, so tests and lint run on a pre-release build of Bun, pinned to an exact version in the lockfile. Installs and builds stay on the stable release. When the release catches up, removing the pin means deleting three files.

## Half of test time was computed styles

To see what the runner alone was worth, we ran the whole suite, about 4,600 tests, on one 17-core machine. Swapping Vitest for bun test took it from 4:48 to 3:17. A profile of what was left showed that about half of test time was jsdom computing styles.

Role queries, toBeVisible and our component library's positioning all call getComputedStyle. For every element, jsdom ran full selector matching against every rule it could not look up by key, which is most rules that are scoped by an ancestor.

We patched jsdom to skip rules that cannot match: if a selector needs a tag, class, id or attribute that neither the element nor its ancestors have, there is nothing to check. Rules are also indexed by what they target, so an element only visits rules filed under its own keys. A test compares the patch with unpatched jsdom for every selector shape, so the patch cannot change a result without that test failing.

That took the suite from 3:17 to 2:37 on that one machine, and CPU time from 72 minutes under Vitest to 34. Spread over four machines in CI, that is the 42-second job above.

## Shards filled by recorded time

Splitting tests across machines by file count, or by file size, does not balance them. Some of our shards did two to three times the work of others, and a build is as slow as its slowest shard.

So shards are now filled by time. Every test file has a recorded duration, and files go longest first onto whichever shard is lightest. With bun test this is two flags, --shard and --timings; the Python suite does the same with a small pytest plugin.

Three details keep it working:

- The record updates itself. Each build on the main branch reports what its files took, and the weights move halfway toward the new measurement. Nobody refreshes a file by hand, and one noisy run cannot swing the plan.
- Every shard reads the same record. A build pins one version of the record when it starts. Shards that plan from different weights skip files or run them twice.
- Long files are split. A shard cannot finish before its longest file, so test files stay under about 35 seconds, and a Python module too heavy for one shard is dealt out test by test.

## Only the tests the diff can reach

A pull request that changes one screen does not need 4,600 tests. On pull requests, the runner follows each test file's imports and runs only the tests that reach a file changed since the merge base.

```
base=$(git merge-base HEAD origin/main)
bun test --changed="$base" --pass-with-no-tests
```

Imports do not capture every dependency, so a change to any of a short list of inputs runs everything: the lockfile, config files, patches, the generated API client and the test setup itself. A pull request that touches only the backend skips the frontend tests altogether.

The main branch and the merge queue always run the full suite, so selection affects how soon a pull request gets its result, not whether a change is safe to merge.

Test the selection too: hide a real breaking change from it on purpose and confirm the build goes red.

## Build the app once per process

The Python suite needed a different fix. A profile showed most of its CPU going to the same work over and over: nearly every test builds a fresh app.

- Our web framework rebuilds every route, with its request and response models, for each new app instance: about a third of a second for 266 routes, and 18% of all CPU.
- Registering about a hundred tool schemas for every app was another 10%.
- Emptying the database with TRUNCATE cost 45 ms per test, because it replaces every table's files.
- Our tracing library held every test process open for about ten seconds at exit, looking for a collector that was not there.

Routes and schemas do not change between tests, so the test setup now builds them once per process and hands the built ones to each new app. Nothing in the service changed.

The TRUNCATE became one statement that deletes from every table, at about 2 ms. The telemetry writer is switched off in tests. Together these took a backend test job from 150 seconds to about 100 before any change to sharding. Today a backend test job takes a median of 44 seconds.

## Everything at once

The last step was to remove every wait between steps that do not depend on each other.

- Lint, type check, build and tests start together. Nothing waits for lint to pass before testing. Each of those jobs now takes under a minute: about 45 seconds for a test shard or the frontend build, and 16 for the backend checks.
- The small checks share one machine, and the machines that frees became test shards.
- Databases start while dependencies install, not after.
- The cheapest checks do not wait for CI at all. A pre-push hook runs format, lint and type check in a few seconds. It is a hook, not a line in the agents' instructions, because agents skip steps.
- The two test suites share a fixed pool of machines, split so their slowest shards finish together. When one suite drifts, we move a machine across; we do not add one.

## Keeping it fast

A build slows down a few seconds at a time: a new dependency, a test file that grows, a job that starts waiting on another. No single change is large enough to notice.

So Inspect checks every day. A daily automation audits the pipeline for drift, and when it finds some, it opens a pull request with the fix. Most of the work in this post was done with Inspect too.

The prompt at the top works the same way. Hand it to your coding agent on your own repository and it will start with the audit.

## What we would tell another team

- Audit before you parallelize. Split every job into waiting, setup and running, and fix the biggest part first. Our two biggest wins, computed styles in jsdom and rebuilding the app per test, were not on anyone's list.
- Use one tool where you can. It means fewer installs, fewer configs and fewer processes to start, on every machine.
- Switch tools side by side. Run the old one and the new one on the same code and list what the new one misses. That is how we knew the linter swap lost nothing.
- Balance shards by time, and update the record automatically. A record someone has to refresh by hand goes out of date.
- Split your slowest test file before you buy machines. No shard finishes sooner than its longest file.
- One small change at a time, with numbers from real runs. Every step here was its own pull request with a before and an after, so a step that did not help was easy to see and to drop.
