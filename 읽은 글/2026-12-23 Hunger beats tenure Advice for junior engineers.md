---
title: "Hunger beats tenure: Advice for junior engineers"
url: "https://felixrieseberg.com/hunger-beats-tenure-advice-for-junior-engineers/"
author: "Felix Rieseberg"
published: 2026-10-27
saved: 2026-12-23
tags:
  - Job-Displacement
  - Career-Development
  - Workplace-Motivation
  - Rapid-Prototyping
  - User-Research
  - Product-Design
  - AI-Capability-Diffusion
---
## 한 줄

AI가 실행을 싸게 만들었기 때문에, 이제 주니어 엔지니어는 코딩 실력이나 경력이 아니라 ambitious한 아이디어와 작동하는 프로토타입으로 조직에서 영향력을 만들 수 있다.

## 인사이트

- **코딩 인터뷰는 더 이상 유효한 예측 도구가 아니다**: Anthropic은 더 이상 코딩 인터뷰를 하지 않는데, Claude가 이미 그 테스트보다 잘하기 때문이다. 가장 임팩트 있는 빌더들은 이 테스트에서 잘하든 못하든 성공한다.
- **새로 온 사람의 무지는 실제로 조직이 놓치는 것을 발견하게 한다**: 저자는 Notion에서 offline-mode를 "불가능"이라고 믿는 사람이 아무도 확인 안 해봐서 실제로 가능했다는 걸 새로 온 자신만 알 수 있었다고 쓴다.
- **같은 아이디어도 누가 먼저 말하느냐로 결정된다**: 저자가 Notion에서 TV 대시보드 아이디어로 실패한 1년 후, Ji Pei가 같은 아이디어로 다음 날 TV를 손에 넣었다 — 저자가 "old-timer"가 되어가는 과정이었다.
- **프로토타입은 좋은 아이디어에 집중해야 한다**: 여러 아이디어를 하나의 프로토타입에 넣으면 성공하지 못한다. 작동하는 프로토타입의 목적은 리더가 기회와 당신이 그 실행자임을 빠르게 이해하게 만드는 것이다.
- **주니어의 사용자 공감은 외부 사용자만 가진 것**: Slack과 Notion의 동료들은 외부 사용자가 제품을 어떻게 사용하는지 내부화하는 데 어려움이 있었다.

## 기억할 문장

> Hunger beats tenure.
>
> (갈망이 경력을 이긴다.)
>
> [원문에서 보기](https://felixrieseberg.com/hunger-beats-tenure-advice-for-junior-engineers/#:~:text=Hunger%20beats%20tenure)

> Execution isn't expensive anymore.
>
> (실행은 더 이상 비싸지 않다.)
>
> [원문에서 보기](https://felixrieseberg.com/hunger-beats-tenure-advice-for-junior-engineers/#:~:text=Execution%20isn%E2%80%99t%20expensive%20anymore)

## 관련 글

- [2026-12-09 Designers aren't being replaced by AI. They're being replaced by colleagues with](2026-12-09%20Designers%20aren't%20being%20replaced%20by%20AI.%20They're%20being%20replaced%20by%20colleagues%20with.md) (Job-Displacement, Rapid-Prototyping, User-Research, Product-Design)
- [2026-12-23 성과는 그대로인데 보람이 사라졌다면, 번아웃이 아니라 러스트아웃일 수도](2026-12-23%20%EC%84%B1%EA%B3%BC%EB%8A%94%20%EA%B7%B8%EB%8C%80%EB%A1%9C%EC%9D%B8%EB%8D%B0%20%EB%B3%B4%EB%9E%8C%EC%9D%B4%20%EC%82%AC%EB%9D%BC%EC%A1%8C%EB%8B%A4%EB%A9%B4%2C%20%EB%B2%88%EC%95%84%EC%9B%83%EC%9D%B4%20%EC%95%84%EB%8B%88%EB%9D%BC%20%EB%9F%AC%EC%8A%A4%ED%8A%B8%EC%95%84%EC%9B%83%EC%9D%BC%20%EC%88%98%EB%8F%84.md) (Career-Development, Workplace-Motivation)
- [2026-12-23 개발자가 기술 문서를 잘 쓰려면 어떻게 연습해야 할까요 GeekNews](2026-12-23%20%EA%B0%9C%EB%B0%9C%EC%9E%90%EA%B0%80%20%EA%B8%B0%EC%88%A0%20%EB%AC%B8%EC%84%9C%EB%A5%BC%20%EC%9E%98%20%EC%93%B0%EB%A0%A4%EB%A9%B4%20%EC%96%B4%EB%96%BB%EA%B2%8C%20%EC%97%B0%EC%8A%B5%ED%95%B4%EC%95%BC%20%ED%95%A0%EA%B9%8C%EC%9A%94%20GeekNews.md) (User-Research, Product-Design)

## 원문

This month, I laid the traditional coding interview to rest. As a hiring manager at Anthropic, I stopped asking candidates to do them. It had a good run: Being able to quickly define problems and find elegant solutions was a weak but useful predictor for how successful you’d be on my teams. Small coding challenges in real code did tell us something meaningful about candidates.

That’s no longer true. There’s no more point in giving you a little React challenge than there is in quizzing people about assembly; Claude is now better at both. Our most impactful builders are successful regardless of how good they are at these tests.

The coding interview was, despite its ubiquity, never popular. I suspect that established engineers will still have strong reactions to its disappearance — if only for what it says about the evolution of our roles. Plenty of ink has been spilled to describe how AI is a challenge for junior developers, especially those trying to land a job. Now that I’ve seen junior people work with AI for a bit, I have a more hopeful take: Impact is less bounded by how many years of accumulated knowledge in frameworks and libraries you’ve gathered.

I’m seeing engineers who are comparatively new fly past people who are probably better coders and have been around much longer. Hunger beats tenure.

This post is my best advice for junior engineers, though “junior” is the wrong word. It’s really for engineers without social capital, status, or power.

## All vision, no voice

First, know both your advantage and handicap.

Fresh eyes, even naive ones, have long been considered powerful. When I joined Stripe, founder Patrick Collison implored us newcomers to pay close attention to things that seem odd to us. His bet was that newcomers would spot friction and opportunities that old-timers had long stopped noticing.

In 1991, James March wrote that organizations depend on “maintaining an influx of the naive and ignorant”. When Orson Welles was asked how he got the confidence to try shots nobody had tried, he said: “Ignorance, sheer ignorance — you know there’s no confidence to equal it. It’s only when you know something about a profession, I think, that you’re timid or careful.”

When I joined Notion, one of my interviews involved designing an offline-mode architecture. I was baffled to hear that they considered it a “trick” interview, since an offline mode was deemed impossible. The data model was too complex for easily syncing an entire Notion workspace, and downloading individual pages was a user experience CEO Ivan Zhao would never allow. The data model complexity turned out to be true; the founder resistance didn’t. People considered it such common knowledge that nobody had checked. I, an ignorant newcomer, didn’t know better than to just ask.

It’s easy to read anecdotes like this one and see people making bad decisions. I cannot overstate how hard it is to spot these mistakes when you’re the one making them. Shortly after joining Notion, I wanted to outfit teams with large TVs to display live dashboards. I ran into organizational walls, failed, and didn’t care enough to start a whole fight.

A year later, Ji Pei joined as a new hire with the same idea. I scoffed and told him not to bother; I’d already tried. He’d already asked. The TVs showed up the next day. Somewhere in that year, I had become the old-timer.

The only problem with all that ignorant power: Nobody cares what you think. Most tech companies have layers of middle management to translate larger business goals into execution. Structurally, companies are often built around the idea of a few people green-lighting or blocking individual ideas. In a world where execution is expensive, you normally have to grind your way to some social status before the entire organization would “take a bet” on your idea. Org charts tend to change at a glacial pace, so even companies that believe in AI often expect junior people to simply execute their tasks faster rather than ambitiously go after business goals.

Well, good news: Execution isn’t expensive anymore.

## What to do

(1) Pick business impact over backlog: In pre-AI-coding 2011, Patrick McKenzie wrote “engineers are hired to create business value, not to program things.” Attach yourself, he advised, to the parts of a company that make money. Start there: Understand what your company is actually trying to accomplish (or, at a larger one, what your group or department is). Then find the right altitude — understanding what kind of goals your manager’s manager has is often a useful proxy.

(2) Pick a radical idea: Come up with a few ideas that would, if successful, dramatically improve the chances that your organization achieves those goals. Be ambitious!

(3) Build it over a weekend: I have seen small groups and solo engineers fly past the usual process of writing product requirements documents (PRDs), getting buy-in, and lobbying for time with designers or product managers by building a working prototype.

(4) Focus on one good idea: In my experience, junior people often make the mistake of cramming multiple ideas into a single prototype, hiding three excellent ideas among 20 bad ones. If your prototype involves the creation of a new programming language, a backend, and also somehow mobile apps, you’re not going to be successful. The point of creating a working prototype is to communicate an idea so well that leadership quickly understands both the opportunity and that you’re the one who can run with it.

(5) Lean into your fresh perspective: If you’re working on something user-facing, you have a unique amount of empathy for users and thus a much better sense for how the product works or doesn’t work for them. My colleagues at Slack and Notion had a hard time internalizing what using Slack or Notion is like as an external user.

If you’re working on infrastructure or tooling, you have the benefit of never having learned all the reasons things are considered “impossible”.

## The future is bright

I don’t think the coding interview is going to come back. It’s easy to get sentimental given how many copies of “Algorithms and Data Structures” were bought in hopes of unlocking good jobs and a better future — or how the death of the coding interview is another milestone in software engineering reaching a new level of abstraction.

At the same time, as a longtime hater of promotions by tenure, I can’t help but be optimistic. I’ve already seen my fair share of popular apps and products made this way.

At Anthropic, people got so used to using Claude Code as a command-line interface (CLI) that it took two relatively new engineers (Anthony Morris and Alice Zhao) to whip up a working prototype over one weekend. The first public version shipped roughly eight days later. You won’t be surprised to hear that a good graphical interface for Claude Code is a very popular product.

I’m probably not the only manager trying to figure out how to interview for people who build well with AI. I haven’t quite gotten there yet — but I’m scanning resumes and portfolios for little prototypes that exhibit taste, empathy, and principled thinking. If you have figured out something better, I’d love to hear how.

The image for this post is by J. M. W. Turner, “The Fighting Temeraire” (1839)
