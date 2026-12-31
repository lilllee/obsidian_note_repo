---
title: "The next wave of software innovation will come from removing layers"
url: "https://serce.me/posts/2026-12-29-the-next-wave-of-software-innovation-will-come-from-removing-layers"
published: 2026-12-29
saved: 2026-12-30
tags:
  - AI-Agents
  - Software-Architecture
  - Rust
  - Abstraction-Layers
  - Low-Level-Programming
  - AI-Assisted-Design
---
## 한 줄
AI 에이전트 덕분에 추상화 레이어를 제거하는 비용이 크게 낮아지면서, 소프트웨어의 다음 혁신 물결이 레이어를 더하는 것이 아니라 제거하는 쪽에서 올 것이다.

## 인사이트
- **추상화의 진짜 비용은 성능이 아니라 숨겨진 기능이다**: 공통 인터페이스는 여러 구현을 최저 공통 분모로 낮추므로, 범용 ORM은 특정 데이터베이스 고유 기능을, 크로스플랫폼 런타임은 OS 고유 API 접근을 가릴 수 있다.
- **AI 에이전트가 저수준 재구성의 경제성을 뒤집었다**: 예전에는 탁월한 엔지니어만 감당할 수 있던 저수준 프로그래밍의 비용을, AI가 매우 저렴하게 만들어 프로젝트에 딱 맞는 대안을 구축할 수 있게 했다.
- **런타임 레이어 자체를 제거하는 움직임이已开始로 있다**: GitHub Copilot이 Node에서 Rust로, Discord가 Project Phoenix로, Bazel이 Java에서 Rust로 이동할 계획을 발표했으며, Amazon은 어셈블리로 암호화 프리미티브를 직접 구현하고 형식 증명을 했다.
- **추상화 스택을 얼마나 낮출 수 있을지는 아직 불분하다**: 어셈블리나 커스텀 OS까지 갈수록 기존 추상화가 더 보편적이 되어, 대부분의 애플리케이션이 거기서 큰 이득을 보기는 어려울 것이라고 저자는 본다.

## 기억할 문장
> Today with AI agents, the balance of this previously stable trade-off is changing quite rapidly.
>
> (오늘날 AI 에이전트와 함께, 이전에 안정적이었던 이 트레이드오프의 균형이 매우 빠르게 변하고 있다.)
>
> [원문에서 보기](https://serce.me/posts/2026-12-29-the-next-wave-of-software-innovation-will-come-from-removing-layers#:~:text=Today%20with%20AI%20agents%2C,is%20changing%20quite%20rapidly)

> Where previously it made pragmatic sense to use a higher-level abstraction, AI now allows us to skip it or build an alternative, tailored, abstraction very cheaply.
>
> (이전에는 상위 수준 추상화를 사용하는 것이 실용적이었지만, AI는 이제 그것을 건너뛰거나 맞춤 추상화를 매우 저렴하게 구축할 수 있게 한다.)
>
> [원문에서 보기](https://serce.me/posts/2026-12-29-the-next-wave-of-software-innovation-will-come-from-removing-layers#:~:text=Where%20previously%20it%20made,tailored%2C%20abstraction%20very%20cheaply)

## 관련 글

- [2026-12-08 Flectar Mail](2026-12-08%20Flectar%20Mail.md) (Rust)

## 원문

# The next wave of software innovation will come from removing layers

Since the earliest days of programming, we've faced the challenge of creating larger and larger software systems, and the only way we've managed to get this far is by adding layer upon layer of abstraction.

> Any problem in computer science can be solved with another level of indirection.

— David Wheeler

As software systems have grown in complexity, and in the pursuit of making writing software easier and cheaper, the number of abstraction layers has only been increasing. It's no surprise that a popular corollary is mentioned just as often.

> … except for the problem of too many levels of indirection.

Fundamentally, the need to create ever higher levels of abstraction has always been driven by the limitations of our brains. These abstractions have made innovation possible by helping us to wrangle the complexity. With the advent of AI agents, I expect this dynamic to change and the next wave of software innovation to come from removing layers instead. Let me elaborate.

## The abstractions we build

Consider the application below. In just a few lines of code, we've managed to launch an HTTP endpoint that queries a SQL database and returns the total value of all paid orders for a given customer in Kotlin using the popular Spring Boot framework.

```
@Entity(name = "orders")
data class Order(@Id val id: Long,
                 val customerId: Long,
                 val paid: Boolean,
                 val total: BigDecimal)

interface Orders : JpaRepository<Order, Long> {
  fun findByCustomerIdAndPaidTrue(id: Long): List<Order>
}

@RestController
class OrderController(val orders: Orders) {
  @GetMapping("/total/{id}")
  fun total(@PathVariable id: Long) =
    orders.findByCustomerIdAndPaidTrue(id)
        .sumOf { it.total }
}
```

An engineer (or an agent) that's given the framework can output a usable application very quickly, yet to fully understand what happens when this code executes, they'd need to understand at least the following:

- How Spring Data JPA parses findByCustomerIdAndPaidTrue and derives a query from the method name.
- How Hibernate, the underlying ORM, translates that query into SQL and maps the resulting rows back to objects.
- How Spring MVC interprets the annotations to route HTTP requests and serialise the return values into HTTP responses.

Yet the layers of abstraction don't stop there. We can zoom in on the HTTP protocol and the underlying network communication, the JVM and the way it (JIT)compiles the bytecode produced by the Kotlin compiler, which system calls the app makes to do IO and how it interacts with the operating system.

Then there is a whole separate database world, from the way the SQL query is executed through JDBC to how the database's query optimiser chooses an execution plan, which can be traced all the way down to the individual disk reads it'll perform.

The "Nebraska" tower of abstractions

Abstractions do more than reduce the amount of code that needs to be written. They also provide a consistent interface to different underlying implementations, making it possible to use the same code to interface with all of them.

That's especially valuable as it removes the need to learn a new set of APIs when learning a new technology. For example, the Spring app above can run on multiple operating systems, use many different databases, and even have its HTTP server swapped out without changing the application code.

Yet, abstractions don't come for free as they naturally hide a lot of the information and are rarely perfectly tailored to one's precise needs.

## The abstractions we can now remove

Each level of abstraction comes with a trade-off, and only some trade-offs are worth accepting. A layer of abstraction can not only hurt performance but also hide a number of capabilities, as it often provides a common interface to multiple underlying implementations, reducing that interface to the lowest common denominator. In the Spring example above, using a generic ORM can hide features specific to a particular database, and using a cross-platform runtime can limit our access to OS-specific APIs.

Avoiding the abstractions and (re)building the applications from the lower-level primitives to tailor them to the usecase is nothing new. Exceptional engineers have been able to do it for a long time, producing exceptional products. However, the cost of building a typical project this way would also be exceptionally high.

Today with AI agents, the balance of this previously stable trade-off is changing quite rapidly. Where previously it made pragmatic sense to use a higher-level abstraction, AI now allows us to skip it or build an alternative, tailored, abstraction very cheaply.

We're already starting to see some abstractions used less and less. For a while now, engineers have been replacing large third-party libraries with much smaller pieces of code tailored to the project's needs, and examples like this one from Redis are pretty much commonplace. But now there is an increasing number of stories out there of entire runtime layers being removed – GitHub migrated Copilot runtime from Node to Rust, then Discord went down a similar path with Project Phoenix, and even Bazel has announced plans to gradually move from Java to Rust.

Even more interestingly, Amazon engineers built cryptographic primitives directly in assembly while formally proving their correctness, which made some optimisations possible that would be incredibly hard to implement otherwise.

## What's next

In 2027, I do expect to see even more established projects start reconsidering the layers of abstraction they've been accumulating over the years, and the rising cost of compute might further accelerate this movement.

It's still unclear to me, though, how far down the abstraction stack most applications will go. While many applications could benefit from replacing heavy third-party libraries with much smaller snippets of code or even replacing an entire runtime, it's unlikely that many would gain much from going all the way down to assembly or running on a custom OS – the further down the stack we go, the more generic the established abstractions become.

Those that can benefit, however, will push the boundaries of what's possible. And now that the trade-offs have changed, that's where I expect the next wave of software innovation to come from.

## Discuss on

## Subscribe

If you liked this post, consider subscribing – I'll be sending an email every time I publish a new post, or sharing it on Hacker News.

Or, subscribe with RSS.
