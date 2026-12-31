---
url: "https://github.com/microsoft/VibeVoice"
saved: 2026-12-10
tags:
  - Automatic-Speech-Recognition
  - Speaker-Diarization
  - Audio-Tokenization
  - Model-Quantization
  - Inference-Latency
  - Speech-Generation
  - AI-Safety
---
## 한 줄
긴 녹음을 짧게 잘라 처리하면 전체 맥락을 놓치기 쉬우므로, 누가 언제 무엇을 말했는지 일관되게 기록하려면 녹음 전체를 한 번에 처리하는 편이 유리하다.

## 인사이트
- **긴 녹음을 한 번에 처리하면 화자 추적이 일관된다**: VibeVoice-ASR은 연속된 녹음을 한 번에 처리해 녹음 전체에서 화자를 일관되게 추적한다.
- **음성 표현의 프레임률을 낮춰도 음질을 보존할 수 있다**: VibeVoice의 연속 음성 토크나이저는 7.5 Hz로 작동해 오디오 충실도를 유지하면서 긴 시퀀스의 처리 효율을 높인다.
- **실시간 음성 인식에 GPU가 꼭 필요한 것은 아니다**: VibeVoice-ASR-BitNet은 서로 다른 양자화 방식을 조합해 CPU만으로 실시간 추론을 수행한다.
- **공개한 코드도 오용이 확인되면 내려갈 수 있다**: Microsoft는 공개 취지에 어긋나는 사용 사례를 발견한 뒤 저장소에서 VibeVoice-TTS 코드를 제거했다.

## 기억할 문장
> Unlike conventional ASR models that slice audio into short chunks (often losing global context), VibeVoice ASR accepts up to 60 minutes of continuous audio input within 64K token length.
>
> (오디오를 짧은 조각으로 나눠 전체 맥락을 놓치기 쉬운 기존 ASR 모델과 달리, VibeVoice ASR은 64K 토큰 길이 안에서 최대 60분 분량의 연속 오디오를 입력으로 받는다.)

## 관련 글

- [2026-12-09 Haru-4B 低遅延・多言語の全二重連続音声対話基盤モデル](2026-12-09%20Haru-4B%20%E4%BD%8E%E9%81%85%E5%BB%B6%E3%83%BB%E5%A4%9A%E8%A8%80%E8%AA%9E%E3%81%AE%E5%85%A8%E4%BA%8C%E9%87%8D%E9%80%A3%E7%B6%9A%E9%9F%B3%E5%A3%B0%E5%AF%BE%E8%A9%B1%E5%9F%BA%E7%9B%A4%E3%83%A2%E3%83%87%E3%83%AB.md) (Inference-Latency, Speech-Generation)
- [2026-12-08 Sovereign Agents](2026-12-08%20Sovereign%20Agents.md) (AI-Safety)
- [2026-12-04 Get in losers, we’re building AI](2026-12-04%20Get%20in%20losers%2C%20we%E2%80%99re%20building%20AI.md) (AI-Safety)

## 원문

## 🎙️ VibeVoice: Open-Source Frontier Voice AI

### 📰 News

2026-09-03: 🚀 We released VibeVoice-ASR-Streaming, a unified streaming ASR model that continuously transcribes ''who said what'' as speech arrives, with support for customized hotwords and 10 languages. [Demo] [Models] [Report]

2026-07-23: ⚡ We released VibeVoice-ASR-BitNet, an edge CPU inference engine for VibeVoice-ASR. Through heterogeneous quantization (I8_S + I2_S), the model is compressed from 4.62 GB to 1.58 GB with real-time inference (RTF \< 1) on 3+ CPU threads — no GPU required. [Code] [Models] [Report]

2026-03-12: 🚀 VibeVoice-ASR is now integrated into Azure AI Foundry Labs! You can now explore and test our unified speech-to-text capabilities directly through Microsoft Foundry.

2026-03-06: 🚀 VibeVoice ASR is now part of a Transformers release! You can now use our speech recognition model directly through the Hugging Face Transformers library for seamless integration into your projects.

2026-01-21: 📣 We open-sourced VibeVoice-ASR, a unified speech-to-text model designed to handle 60-minute long-form audio in a single pass, generating structured transcriptions containing Who (Speaker), When (Timestamps), and What (Content), with support for User-Customized Context. Try it in Playground.

- ⭐️ VibeVoice-ASR is natively multilingual, supporting over 50 languages — check the supported languages for details.
- 🔥 The VibeVoice-ASR finetuning code is now available!
- ⚡️ vLLM inference is now supported for faster inference; see vllm-asr for more details.
- 🎤 Streaming recognition transcribes while the audio is still arriving, emitting text once per chunk; see asr-streaming, or vllm-asr-streaming to serve it.
- 📑 VibeVoice-ASR Technique Report is available.

2025-12-16: 📣 We added experimental speakers to VibeVoice‑Realtime‑0.5B for exploration, including multilingual voices in nine languages (DE, FR, IT, JP, KR, NL, PL, PT, ES) and 11 distinct English style voices. Try it. More speaker types will be added over time.

2025-12-03: 📣 We open-sourced VibeVoice‑Realtime‑0.5B, a real‑time text‑to‑speech model that supports streaming text input and robust long-form speech generation. Try it on Colab.

2025-09-05: VibeVoice is an open-source research framework intended to advance collaboration in the speech synthesis community. After release, we discovered instances where the tool was used in ways inconsistent with the stated intent. Since responsible use of AI is one of Microsoft’s guiding principles, we have removed the VibeVoice-TTS code from this repository.

2025-08-25: 📣 We open-sourced VibeVoice-TTS, a long-form multi-speaker text-to-speech model that can synthesize speech up to 90 minutes long with up to 4 distinct speakers. — accepted as an Oral at ICLR 2026! 🔥

## Overview

VibeVoice is a family of open-source frontier voice AI models that includes both Text-to-Speech (TTS) and Automatic Speech Recognition (ASR) models.

A core innovation of VibeVoice is its use of continuous speech tokenizers (Acoustic and Semantic) operating at an ultra-low frame rate of 7.5 Hz. These tokenizers efficiently preserve audio fidelity while significantly boosting computational efficiency for processing long sequences. VibeVoice employs a next-token diffusion framework, leveraging a Large Language Model (LLM) to understand textual context and dialogue flow, and a diffusion head to generate high-fidelity acoustic details.

For more information, demos, and examples, please visit our Project Page.

Model

Weight

Quick Try

VibeVoice-ASR-7B

VibeVoice-ASR-Streaming

VibeVoice-ASR-BitNet (CPU)

VibeVoice-TTS-1.5B

Disabled

VibeVoice-Realtime-0.5B

## Models

### 1. 📖 VibeVoice-ASR - Long-form Speech Recognition

VibeVoice-ASR is a unified speech-to-text model designed to handle 60-minute long-form audio in a single pass, generating structured transcriptions containing Who (Speaker), When (Timestamps), and What (Content), with support for Customized Hotwords.

🕒 60-minute Single-Pass Processing: Unlike conventional ASR models that slice audio into short chunks (often losing global context), VibeVoice ASR accepts up to 60 minutes of continuous audio input within 64K token length. This ensures consistent speaker tracking and semantic coherence across the entire hour.

👤 Customized Hotwords: Users can provide customized hotwords (e.g., specific names, technical terms, or background info) to guide the recognition process, significantly improving accuracy on domain-specific content.

📝 Rich Transcription (Who, When, What): The model jointly performs ASR, diarization, and timestamping, producing a structured output that indicates who said what and when.

🎤 Streaming Recognition: A streaming variant transcribes while the audio is still arriving, emitting text once per audio chunk rather than waiting for the recording to end.

small.mp4

### 2. 🎙️ VibeVoice-TTS - Long-form Multi-speaker TTS

Best for: Long-form conversational audio, podcasts, multi-speaker dialogues

⏱️ 90-minute Long-form Generation: Synthesizes conversational/single-speaker speech up to 90 minutes in a single pass, maintaining speaker consistency and semantic coherence throughout.

👥 Multi-speaker Support: Supports up to 4 distinct speakers in a single conversation, with natural turn-taking and speaker consistency across long dialogues.

🎭 Expressive Speech: Generates expressive, natural-sounding speech that captures conversational dynamics and emotional nuances.

🌐 Multi-lingual Support: Supports English, Chinese and other languages.

English

ES_._3.mp4

Chinese

default.mp4

Cross-Lingual

1p_EN2CH.mp4

Spontaneous Singing

2p_see_u_again.mp4

Long Conversation with 4 people

4p_climate_45min.mp4

### 3. ⚡ VibeVoice-Streaming - Real-time Streaming TTS

VibeVoice-Realtime is a lightweight real‑time text-to-speech model supporting streaming text input and robust long-form speech generation.

- Parameter size: 0.5B (deployment-friendly)
- Real-time TTS (~300 milliseconds first audible latency)
- Streaming text input
- Robust long-form speech generation (~10 minutes)

VibeVoice_Realtime.mp4

## Contributing

Please see CONTRIBUTING.md for detailed contribution guidelines.

## ⚠️ Risks and Limitations

While efforts have been made to optimize it through various techniques, it may still produce outputs that are unexpected, biased, or inaccurate. VibeVoice inherits any biases, errors, or omissions produced by its base model (specifically, Qwen2.5 1.5b in this release). Potential for Deepfakes and Disinformation: High-quality synthetic speech can be misused to create convincing fake audio content for impersonation, fraud, or spreading disinformation. Users must ensure transcripts are reliable, check content accuracy, and avoid using generated content in misleading ways. Users are expected to use the generated content and to deploy the models in a lawful manner, in full compliance with all applicable laws and regulations in the relevant jurisdictions. It is best practice to disclose the use of AI when sharing AI-generated content.

We do not recommend using VibeVoice in commercial or real-world applications without further testing and development. This model is intended for research and development purposes only. Please use responsibly.

## Star History
