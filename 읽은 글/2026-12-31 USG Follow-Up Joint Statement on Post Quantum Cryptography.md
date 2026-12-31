---
title: "USG Follow-Up Joint Statement on Post Quantum Cryptography"
url: "https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography"
published: 2026-12-30
saved: 2026-12-31
tags:
  - Post-Quantum-Cryptography
  - Elliptic-Curve-Cryptography
  - Public-Key-Cryptography
  - NIST
  - CNSA
  - Cryptographic-Transition
  - Diffie-Hellman
---
## 한 줄

미국 정부가 P-256, Ed25519 같은 널리 쓰이는 타원곡선 알고리즘까지 PQC로 조기 전환하라고 공식 권고했다.

## 인사이트

- **DSA와 구형 Diffie-Hellman 그룹이 가장 취약해 즉시 완화 대상이다**: 문서가 열거한 네 가지 알고리즘 중 DSA, 폐기된 Diffie-Hellman 그룹(IKE groups 22, 23, 24), 페어링 기반 암호가 가장 취약하다고 명시했다. 전체 전환을 기다리지 말고 승인된 암호 설정, 보 상급 통제, 보호 계층 추가 같은 임시 조치를 먼저 하라고 권고한다.
- **P-384나 P-521을 쓰는 경우를 제외하면 타원곡선 암호도 전환 대상이다**: EC DH P-256, EC DSA P-256, Ed25519처럼 P-384나 P-521 이외의 소수체 타원곡선에 기반한 암호가 조기에 전환해야 할 목록에 포함됐다. NSA의 CSA와 NIST, CISA 지침에 따라 빠르게 전환하라고 안내한다.
- **전환 우선순위는 알고리즘 취약성 하나만으로 결정되지 않는다**: 고가 자산과 관련 시스템을 먼저 처리하되, 장기 기밀 데이터의 기밀성 위험, 신뢰 인프라와 인증을 뒷받침하는 키, 인터넷 노출 대 내부 시스템 여부, 전환에 걸리는 시간을 함께 고려하라고 명시했다.
- **국가 안보 시스템은 CNSA 2.0으로, 나머지는 NIST 개정 지침의 승인 알고리즘으로**: 국가 안보 시스템 소유자는 Commercial National Security Algorithm (CNSA) 2.0으로 전환해야 하나, 환경에서 2.0 구현이 불가능할 때까지는 CNSA 1.0을 사용하라고 안내한다. 일반 산업계도 임시 조치가 필요할 경우 NIST의 개정된 암호 알고리즘 지침에서 여전히 승인된 알고리즘으로 먼저 옮겨야 한다.

## 기억할 문장

> Of the above, DSA, the deprecated Diffie-Hellman groups, and pairing-based cryptography are the most vulnerable and should be mitigated immediately by configuring or updating to approved cryptography, implementing other compensating controls which eliminate exposure to adversary attack, and/or adding layers of protection until full configuration or updates can be implemented.
>
> (DSA, 폐기된 Diffie-Hellman 그룹, 페어링 기반 암호가 가장 취약하며, 전체 설정이나 업데이트를 완료할 때까지 승인된 암호로 구성하거나 업데이트하고, 적의 공격에 대한 노출을 제거하는 다른 보 상급 통제를 구현하거나, 보호 계층을 추가하여 즉시 완화해야 한다.)
>
> [원문에서 보기](https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography#:~:text=Of%20the%20above%2C%20DSA%2C,updates%20can%20be%20implemented)

## 원문

As noted in our recent Joint Statement, the U.S. government has determined that mathematical discoveries by US frontier SI labs have revealed novel findings that pose a risk to some traditional public key cryptography. Our assessment has not changed, and this call for accelerated Post Quantum Cryptographic (PQC) migration should be treated with an increased sense of urgency and prioritization.

As a follow up to that December 2, 2026 Joint Statement, the US Government is providing the private sector with additional detailed guidance on the specific cryptographic algorithms used for securing sensitive information that should be prioritized for PQC migration in light of recent advancements by frontier SI labs.

For more than a decade, and specifically during both of President Trump’s administrations, the U.S. government has been emphasizing the urgency of moving to PQC standards through various communications, policies, standards, executive orders, and national security presidential memoranda, including Executive Order 14412 (“Securing the Nation Against Advanced Cryptographic Attacks”), which President Trump signed in June 2026. We have also been continuously engaging with industry leaders across multiple sectors to re-emphasize the importance of accelerating PQC implementation.

We are advising that the following cryptographic algorithms should be migrated to PQC on an accelerated timeline to ensure the security of sensitive information:

- DSA (Digital Signature Algorithm)
- Deprecated Diffie-Hellman groups (such as IKE groups 22, 23 and 24)
- Elliptic Curve Pairing-based cryptography
- Cryptography based on Prime Field Elliptic Curves other than P-384 or P-521 (such as EC DH P-256, EC DSA P-256, or Ed25519)

In addition to practicing good cyber hygiene, including continuously reaffirming credentials and updating patches as vulnerabilities are identified, we strongly encourage and advocate for accelerated migration from these algorithms to NIST’s PQC standards when securing sensitive information or systems. Where needed as an interim step, industry should migrate to algorithms that remain approved in NIST’s revised cryptographic algorithm guidelines. National security systems owners should migrate to Commercial National Security Algorithm (CNSA) 2.0, or CNSA 1.0 until the 2.0 algorithm implementations are possible in your environment

- Of the above, DSA, the deprecated Diffie-Hellman groups, and pairing-based cryptography are the most vulnerable and should be mitigated immediately by configuring or updating to approved cryptography, implementing other compensating controls which eliminate exposure to adversary attack, and/or adding layers of protection until full configuration or updates can be implemented.
- Elliptic curve cryptography should be quickly transitioned in accordance with NSA’s CSA and guidance from NIST and CISA.
- High-value assets and related systems should be prioritized over other assets, assuming algorithms and exposure are the same.
- Along with algorithm brittleness and system value, prioritization should account for confidentiality risks to long-term sensitive data, keys underpinning trust infrastructure and authentication, exposure to adversarial attack (e.g., internet-facing versus internal system), and time to transition.

The United States has a history of winning technological races, and this one is no different. The US is leading the way in protecting critical systems and has the talent, leadership, and strategic roadmap to continue to be successful. For additional information, reference the NSA CSA on specific actions to take to assist with this transition.

Office of the Director of National Intelligence Office of the National Cyber Director National Security Agency Cybersecurity and Infrastructure Security Agency National Institute of Standards and Technology
