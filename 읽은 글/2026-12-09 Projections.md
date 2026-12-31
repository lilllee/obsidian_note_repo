---
url: "https://github.com/githubnext/projections"
saved: 2026-12-09
tags:
  - Code-Visualization
  - Program-Comprehension
  - Repository-Analysis
  - Software-Architecture
  - Code-Review
  - API-Compatibility
---
## 한 줄
코드 변경을 이해하려면 모든 줄을 읽는 대신, 검토하려는 시스템 구조나 동작을 반복해서 추출할 수 있는 표현으로 만들어 변경 전후를 비교할 수 있다.

## 인사이트
- **코드 변경의 영향은 줄 단위 차이와 다른 관점에서 드러난다**: Public API는 어떤 인터페이스 변경이 호출자 코드를 깨뜨리는지 보여 준다.
- **팀만의 구조를 보여 주려고 모든 구성 요소를 새로 만들 필요는 없다**: 팀의 관례에 맞춘 Extractor를 기본 Comparator와 범용 그래프 Renderer에 조합할 수 있다.
- **같은 입력에서 같은 결과를 얻는 것이 기본이지만 필수는 아니다**: Extractor에는 결정론적 동작이 강하게 권장되지만 강제되지는 않는다.
- **지금은 호환성이 계속 유지된다고 전제할 수 없다**: Projections는 호환성을 깨는 변경이 사실상 불가피한 초기 프로토타입이다.

## 기억할 문장
> Projections is a prototype for creating repeatable, customizable representations of your codebase, for both points in time (e.g. commits) and changes (e.g. pull requests).
>
> (Projections는 특정 시점의 코드베이스(예: 커밋)와 코드베이스의 변경 사항(예: 풀 리퀘스트)을 모두 반복해서 생성할 수 있는 맞춤형 표현으로 만드는 프로토타입이다.)

## 관련 글

- [2026-12-08 Bento - 소프트웨어를 분해하며 배우는 앱 GeekNews](2026-12-08%20Bento%20-%20%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4%EB%A5%BC%20%EB%B6%84%ED%95%B4%ED%95%98%EB%A9%B0%20%EB%B0%B0%EC%9A%B0%EB%8A%94%20%EC%95%B1%20GeekNews.md) (Code-Visualization, Program-Comprehension, Repository-Analysis, Software-Architecture)

## 원문

# Projections

> Review code changes (without reviewing code)

At this point, there's simply too much code to actually read it line-by-line... but that doesn't mean we shouldn't understand the systems we create and are responsible for. Projections is a prototype for creating repeatable, customizable representations of your codebase, for both points in time (e.g. commits) and changes (e.g. pull requests). You can use projections to illustrate module dependencies, service architectures, database schemas, security policies, tool output, and really anything you can imagine. Projections are deterministic by default, but can contain generative aspects when useful.

To get started, you can give your agent this prompt:

```
Set up Projections by following https://github.com/githubnext/projections/blob/main/SETUP.md, configure/implement a few projections specifically for my codebase, and show them to me in the viewer.
```

Alternatively, head to the quick start guide and first projection guide.

Projections is an early exploration by GitHub Next. Feel free to open a Discussion or chat with us on X!

## The Mechanics

Every projection has three components:

- Extractor: Creates a static JSON representation of your system. Runs on compute you control (e.g. GitHub Actions or dev machines), and can use any language, dependencies, or tools you like. You can perform static code analysis, run scripts, boot your server locally, etc. Determinism is strongly recommended but not enforced.
- Comparator: Diffs two extractions to determine what changed and what stayed the same. A default is built in, and custom ones are implemented using Common Expression Language rules. Deterministic, and can run anywhere.
- Renderer: Displays extractions and their comparisons. Implemented in JavaScript (e.g. React), run in a browser.

You can mix-and-match built-in and custom implementations within a projection. For example, you could write a custom extractor to derive the structure of your application components based on your team's conventions, while using the default comparator and the general graph renderer.

Loading

## Built-ins

Projections has a variety of built-in extractors, comparators, and renderers. Here are some example projections you can make with them:

### Public API

Show what interface changes will break callers.

### Pipelines

Show the stage dependencies in your CI workflows.

### Security policy

Show what behaviors runtime security policies will restrict.

There are also built-ins provided for dependency injection, database schemas, infrastructure plans, dependencies, command output, and a bunch more. Check out the gallery and the docs for more.

## Status

Projections is an early prototype, pre-1.0. Features are incomplete, breaking changes are basically guaranteed, and there's no way all the documentation is correct. Nonetheless, if you're so inclined, we'd really love for you to give it a try and let us know what you think!
