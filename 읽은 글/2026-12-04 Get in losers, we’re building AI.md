---
url: "https://geohot.github.io/blog/jekyll/update/2026/12/01/get-in-losers-were-building-ai.html"
saved: 2026-12-04
tags:
  - AI-Safety
  - AI-Governance
  - AI-Capability-Diffusion
  - Recursive-Self-Improvement
  - AI-Training-Transparency
  - GPU-Export-Controls
---
## 한 줄
이 글에서 기억할 점은 저자가 **AI 안전**의 핵심을 AI의 통제 이탈보다 소수 집단이 AI 능력을 독점해 다른 집단을 억압하는 데서 찾는다는 것이다.

## 인사이트
- 능력 분산: 저자는 LLM 같은 AI 능력이 널리 퍼져야 한 집단이 우위를 믿고 선제공격에 나설 위험이 줄어든다고 본다.
- 성장의 한계: 저자는 모델 훈련 소프트웨어의 최적화가 무한한 RSI가 아니라 S-Curve의 일부라고 본다.
- 개발 속도: 저자는 각 프런티어 연구소가 스스로 속도를 늦출 수는 있어도 개발 감속을 강제해서는 안 된다고 본다.
- 훈련 투명성: 저자는 모델 가중치 공개를 강제하는 대신 모든 모델의 훈련 데이터, 하드웨어, 소요 시간, 주요 기법을 공개하도록 의무화하자고 한다.
- GPU 수출: 저자는 NVIDIA가 Huawei보다 널리 쓰이도록 GPU 수출 통제와 판매 제한을 모두 없애자고 한다.
- 다음 병목: 저자는 AI가 지능의 제약을 줄인 뒤 무엇이 다음 병목이 될지는 아직 모른다고 본다.

## 해 볼 것
- 모델 하나의 공개 훈련 문서에서 데이터, 하드웨어, 소요 시간, 주요 기법 가운데 어떤 항목이 빠져 있는지 확인해 보라.
- 모델 훈련 소프트웨어의 최적화가 S-Curve의 어느 지점에 있는지 판단하려면 어떤 지표가 필요한가?

## 원문

I see the last post got a lot of traction. I want to clarify a few things.

The AI safety I worry about is not AI itself being dangerous or unaligned. It’s that, like with every other technology, one group of humans will use it to oppress another group of humans. Not out of control killer robots, but killer robots doing exactly what some evil humans told them to.

It’s very important that capabilities remain as even and as widely spread as possible. Bad situations happen when one group thinks, rightly or wrongly, that they have enough of an advantage to wipe out the others with a first strike. The solution to a bad guy with an LLM is a good guy with an LLM.

I don’t think RSI happens without bounds, I think there’s a rush now to optimize all the software, including the software that trains models. That’s going to be part of this S-Curve. Let’s get through it and get this ability out to everyone.

I saw some people trying to use my post to justify their cause. Here are some regulations I support:

Mandatory disclosure of how all models were trained, on what data, with what hardware, in what time, and with broadly what techniques. I think forcing open weights is bad for the market and progress, but forcing this transparency is good and will improve safety.

Removal of all export controls and restrictions on GPU sales. These needlessly ratchet up geopolitical tension and long term are detrimental to America. The Chinese will catch up and won’t have export controls on their hardware. (fyi, the world doesn’t end next year) You stay ahead by being the largest volume manufacturer. If you would rather have a world that runs on NVIDIA instead of Huawei, make sure it’s easy to buy NVIDIA. It’s a great strategic asset to have the world addicted to your GPUs.

Banning of fearmongering and vagueposting, banning long-winded 10,000 word essays pushing for regulatory capture, and also restricting all cryptography to 40-bits. These are unprecedented times, and you might cause a sysadmin to lose sleep thinking his RSA keys are about to get pwned or a white collar worker in a lot of student debt to fear they will be unemployable permanent underclass.

Just kidding about the third one. Free speech is more important than ever.

I saw some people also saying that I gave up or something. Look, I’m an arrogant guy, but only when I think that arrogance is justified. I really like being right, but not at the expense of being wrong. AI is smarter than me and it isn’t going to stop soon. That’s reality. It doesn’t mean I gave up, but you don’t plan correctly to win if you don’t acknowledge the truth. This isn’t some crazy new thing, there have always been people smarter than me, what’s awesome about the AIs is how easy they are to hire.

Also, there’s other things besides intelligence. As one bottleneck is removed, things move on to the next bottleneck. How good would you have been at predicting the post industrial world from the pre industrial one? Would you have even understood the idea of “software” being the bottleneck? I suspect we don’t know yet what it will be. I mean, I have some ideas, but it wouldn’t surprise me if they were wrong.

Happy to be here with all of you for this. Don’t misconstrue anything I said, AI is cool, the Change isn’t real, I mispredicted the top of an S-Curve but the world still moves in S-Curves, I don’t think we should force any sort of slow down (if you are at a frontier lab you can slow yourself down), and things may be scary but I’m not a little bitch.

Get in losers, we’re building AI.
