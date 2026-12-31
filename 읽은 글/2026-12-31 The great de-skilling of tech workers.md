---
title: "The great de-skilling of tech workers"
url: "https://johncodes.com/archive/2026/12-29-im-angry/"
published: 2026-12-29
saved: 2026-12-31
tags:
  - AI-Agents
  - Job-Displacement
  - Software-Architecture
  - Career-Development
  - AI-Literacy
  - Code-Review
---
## 한 줄

AI 에이전트 코딩이 만연해지면서 개발자의 기술이 빠르게 퇴화하고 있으며, 그 대가로 소프트웨어의 내구성·보안·유지보수가 전반적으로 나빠지고 있다.

## 인사이트

- **AI 코딩은 기술 퇴화를 초래한다**: 저자는 Claude Code와 Codex가 "쉬운 모드" 버튼을 만들어 개발자가 코드 구조를 이해하지 못한 채 결과물만 쌓이게 했다고 주장한다. 저자 자신도 Go와 Rust 실력이 크게 퇴보했다고 인정한다.
- **AI가 만든 소프트웨어는 빠르게 작동하지만 내구성이 없다**: 이케아 가구 비유로, MDF와 입자판처럼 당장은 조립되지만 습기나 압력 아래 쉽게 망가진다고non다.
- **노력의 증명이 사라지면 소프트웨어의 품질 신호도 사라진다**: 과거에 GitHub issue나 PR이 존재하기만 해도 기여자의 "proof of work"였지만, 이제 반쯤 완성된 프롬프트만으로 견고한 소프트웨어가 나온다고 저자는 본다.
- **주니어 인재 파이프라인이 마를 수 있다**: AI 코딩이 주니어의 성장 기회를 빼앗고 최악의 취업 시장까지 겹치면, 나중에 "이해"를 유지하는 소수만 남게 되어 slop을 치우는 부담을 떠안게 된다고 저자는 경고한다.

## 기억할 문장

> Simply enter your credit card info first.
>
> (그냥 신용카드 정보를 먼저 입력하세요.)
>
> [원문에서 보기](https://johncodes.com/archive/2026/12-29-im-angry/#:~:text=Simply%20enter%20your%20credit%20card%20info%20first)

> Once upon a time, software that would simply run meant a person put the time, effort, and intent into making it.
>
> (한때, 소프트웨어가 그냥 실행된다는 것은 누군가가 그것을 만드는 데 시간과 노력과 의도를 기울였다는 것을 의미했습니다.)
>
> [원문에서 보기](https://johncodes.com/archive/2026/12-29-im-angry/#:~:text=Once%20upon%20a%20time%2C,intent%20into%20making%20it)

## 관련 글

- [2026-12-15 Oxide의 기술 리뷰 방식 GeekNews](2026-12-15%20Oxide%EC%9D%98%20%EA%B8%B0%EC%88%A0%20%EB%A6%AC%EB%B7%B0%20%EB%B0%A9%EC%8B%9D%20GeekNews.md) (Software-Architecture, Code-Review)
- [2026-12-09 Projections](2026-12-09%20Projections.md) (Software-Architecture, Code-Review)
- [2026-12-23 Hunger beats tenure Advice for junior engineers](2026-12-23%20Hunger%20beats%20tenure%20Advice%20for%20junior%20engineers.md) (Job-Displacement, Career-Development)

## 원문

# The great de-skilling of tech workers

Dec 29, 2026

2026 in the tech industry, with scars towering above many previous years, will be remembered as the year AI agent coding became ubiquitous and the great de-skilling of tech workers began.

I’m pretty angry about it and I think you should be too. It has consequences for us all and likely touches every computer program or digital service you use.

This year, Anthropic and OpenAI successfully got programmers hooked on a big ol’ “easy-mode” button. Claude Code and Codex. They successfully started the de-skilling of programmers in the midst of one of the most chaotic and unstable periods in our industry. With just a simple prompt, you can materialize out of thin air a game, a new SaaS service, a native GUI program for your desktop, a fork of that library you’ve always wanted, or a totally new programming language. No design necessary, no need to understand how the code components fit together, no knowledge required, no users needed, no justification.

Simply enter your credit card info first.

Like a piece of Ikea furniture, it works, is typically functional (maybe with a few annoying extra pieces or screws or hex keys you aren’t sure about), and you can build alot of it really really quickly. But will it last? Most certainly not: MDF and particle-board are brittle, break, and rarely stand the test of time. Screws easily sheer out of their sockets, humidity and moisture easily warp the material.

What happens when a skilled craftsman, with years of training and understanding, abandons their wood workshop and tools to go and build Ikea furniture full time?

Embarrassingly, I see this in my own technical skills: over the last year building a company, I’ve leaned on AI agents to dramatically accelerate the work. But I don’t understand most of it and I have no pleasure in it: I don’t truly know how it works beyond the system level. My hands are unsoiled and uncalloused by the intricate work. I look back on previous projects and blog posts to find that I’m not confident I could pick them back up with the same technical understanding I once had. My Go and Rust skills have dramatically atrophied (languages I once prided myself on) and I doubt, without great effort, I would be able to build those same projects again from scratch without the use of AI: a temptation, siren, and siphon that has grown too great.

From a consumer perspective, the great de-skilling seems to be obvious: software and digital services have never been more broken, complex, and bug-ridden. Days long outages now being commonplace. Events that would have once raised an “all hands on deck”, promises to do better, renewed KPIs, and honest postmortems. But those are apparently the bygone times that I should make an effort to forget.

Everywhere I see software now, I see AI. Excruciatingly busy splash pages, no design or forethought in site. Slop games with no identity and befuddling mechanics befitting numerous clashing genres. Online spaces once tended to with human intent now filled and spilling-over with AI machinations. Words not typed but prompted. Frameworks and languages with dizzying syntax “intended for agents first”, often with broken or missing security features.

Once upon a time, software that would simply run meant a person put the time, effort, and intent into making it. You knew that if it simply existed, it was of some sort of quality and necessity. If someone took the time and effort to write a GitHub issue and make a PR to your open source project, you could be assured of their “proof of work” by it simply existing.

Now, AI uses its weighted averages of all-things-everywhere-all-at-once from across the corpus of stolen human knowledge to make some well-meaning, very accurate guesses. Simply speaking a half formed thought into the genie’s lamp results in some robust software regardless of effort.

Some find this illuminating, I find this mildly horrifying.

In a truly ironic tale of two cities, we are living in a plentiful time where anyone can build anything, only limited by their token spend budget and hubris. More software than ever is being created, patched, and shipped. But, eventually the junior talent pipeline will completely dry up as current students move on in the face of one of the worst job markets we’ve seen in years. Security incidents and outages will get worse the more we rely on slop solutions ontop of slop solutions. Customer expectations will reach an uncomfortable level of disgruntled. AI labs will begin to squeeze their customers (you and me) cutting off the token Melange we all have been using to gain speed and prescience. All while those few who cling on to “understanding” will be mortified and burned out and left with the burden to clean up the slop with our mops of knowledge.
