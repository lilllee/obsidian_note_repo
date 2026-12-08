---
url: "https://github.com/flectar/mail"
saved: 2026-12-08
tags:
  - Rust
  - Email-Clients
  - WebView
  - Memory-Optimization
  - HTML-Rendering
  - Attack-Surface
  - OAuth
---
## 내 메모

IOS 빌드 되면 나중에 써봐야지

## 한 줄

Flectar Mail은 WebView 없이 Rust로 HTML 이메일을 직접 렌더링하여 유휴 상태 메모리를 약 20MB로 유지하는 네이티브 메일 클라이언트이지만, 아직 불안정한 개발 단계에 있다.

## 인사이트

- **WebView를 쓰지 않으면 메모리가 극적으로 줄고 공격 표면도 줄인다**: Thunderbird 159는 같은 메일함에서 개인 메모리 244.1–248.1 MiB를 쓰는 반면, Flectar Mail은 19.6–19.8 MiB에 그친다. 이메일을 WebView가 아닌 Rust 네이티브 파이프라인으로 렌더링하기 때문이다.
- **브라우저 엔진 없는 HTML 렌더링은 아직 실험 단계다**: Dioxus 팀의 Blitz 렌더러를 사용하지만, 복잡하거나 특이한 마크업과 CSS를 가진 메시지가 올바르게 렌더링되지 않을 수 있다고 직접 경고하고 있다.
- **Gmail OAuth 내장 기능이 없는 이유는 보안 인증 비용 때문이다**: Google OAuth 검증에는 연간 CASA 보안 평가가 필요하며, 이 커뮤니티 프로젝트는 스폰서 지원이 있어야만 이를 완료할 수 있다.
- **모든 플랫폼에서 서명·공증 없이 배포되는 프리뷰다**: Windows는 미서명, macOS는 공증 미완료 ad-hoc 서명, iOS는 AltStore 등으로 사이드로딩해야 하며, OAuth 앱 키 없이 빌드하면 Gmail·Outlook 로그인이 비활성화된다.

## 기억할 문장

> Email is never opened in a WebView. A Rust-native pipeline renders its HTML and CSS without running email scripts, avoiding the embedded-browser attack surface.
>
> (이메일은 WebView에서 열리지 않는다. Rust 네이티브 파이프라인이 이메일 스크립트 실행 없이 HTML과 CSS를 렌더링하여 임베디드 브라우저 공격 표면을 피한다.)

> HTML email rendering is currently the most experimental part of Flectar Mail. Some messages, especially those with complex or unusual markup and CSS, may not render correctly yet.
>
> (HTML 이메일 렌더링은 현재 Flectar Mail에서 가장 실험적인 부분이다. 일부 메시지, 특히 복잡하거나 특이한 마크업과 CSS를 가진 메시지는 아직 올바르게 렌더링되지 않을 수 있다.)

## 원문

# Flectar Mail

English · Español · Deutsch · Français · Português (Brasil) · Русский · हिन्दी · العربية · 简体中文

### Email, made fast again

Built from the ground up for speed. Flectar Mail delivers native performance, instant startup, and about 20 MB of private memory at idle.

Flectar Mail is a lightweight, native home for your email, calendars, and contacts. It is engineered to open instantly, stay responsive, and use a fraction of the memory of a typical web-based mail client.

## ❓ Why Flectar Mail?

Benefit

Details

Fast from the first click

A native interface and local-first data path get you to your inbox without waiting on a browser runtime.

About 20 MB of private memory at idle

About 105 MB counting its code and libraries, and a twelfth of Thunderbird's private memory with the same mailbox. See Performance.

Everything in one place

Move between mail, calendars, and contacts without stitching together separate apps.

Offline by design

Your mailbox and calendar are stored locally, so your synced data stays useful without a connection.

Works with your accounts

Gmail, Outlook and Microsoft 365, or standards-based IMAP, POP3, SMTP, JMAP, CalDAV, and CardDAV services.

Privacy-conscious defaults

Remote images are blocked until you allow them, so tracking pixels can't report when you read a message.

Security by architecture

Email is never opened in a WebView. A Rust-native pipeline renders its HTML and CSS without running email scripts, avoiding the embedded-browser attack surface.

An experimental Rust renderer

Rendering email without a browser engine is new territory. Complex messages may not render correctly yet while compatibility improves.

Made for every screen

Spacious and minimal desktop layouts share the same experience as the touch-friendly compact interface.

Native and open source

Built from the ground up with Rust, not a browser wrapped in a window, and released under the AGPLv3.

## ⚡ Performance

Idle, same mailbox

Private memory

Including code and libraries (PSS)

Renders email with

Flectar Mail

19.6 – 19.8 MiB

101.6 – 101.8 MiB

Blitz

Geary 46

126.1 – 126.2 MiB (+540%)

309.6 – 311.4 MiB (+205%)

WebKitGTK

Evolution 3.56

191.0 – 192.2 MiB (+873%)

395.0 – 395.9 MiB (+289%)

WebKitGTK

Thunderbird 159

244.1 – 248.1 MiB (+1,149%)

424.4 – 427.1 MiB (+318%)

Gecko

Betterbird 153

243.9 – 247.8 MiB (+1,148%)

411.9 – 419.7 MiB (+309%)

Gecko

Mailspring 1.26

311.4 – 314.9 MiB (+1,490%)

551.1 – 551.7 MiB (+442%)

Chromium

Aerion 0.3.6

421.9 – 437.3 MiB (+2,081%)

660.4 – 678.0 MiB (+558%)

WebKitGTK

Measured on Linux with one IMAP account (860 messages), the inbox open and an HTML newsletter displayed, 60 seconds after launch, with the default CPU renderer. Each range covers two runs, and each percentage shows how much more memory an app uses than Flectar Mail, comparing the means of those runs. Every process an app starts is counted. Private memory is what Windows Task Manager lists as Memory. On Windows, with 7 real accounts and about 69,000 unread messages, Task Manager showed 37.8 MiB with the window open and 4.2 MiB once it was closed to the tray. See how we measure and how to check it yourself.

### How it compares

Email client

Interface

Renders email with

Platforms

Flectar Mail

Native Rust app

Blitz, a Rust HTML/CSS renderer; no WebView

Windows, macOS, Linux, Android, iOS (sideloaded)

Thunderbird

Gecko-based desktop app

Gecko

Windows, macOS, Linux, Android

Outlook for Windows

Windows shell with a web UI

Microsoft Edge WebView2

Windows

Spark

Electron app

Chromium

macOS, Windows, iOS, Android

Aerion

Go app with a Wails web UI

System WebView

Linux, macOS, Windows

Gmail in a browser tab

Web app

Chrome or another browser

Web

## ✨ Features

Feature

What it does

Groups replies in chronological order, with full keyboard navigation. You can turn it off.

Browser-style tabs that remember their place, with shortcuts on desktop and a tab switcher on phones.

Groups accounts into profiles such as Work or Personal and color-codes every message.

Full or minimal layout, light or dark theme, color palettes, sender avatars and app icon colors.

Window controls in the toolbar that keep each platform's behavior.

CalDAV and CardDAV sync, JMAP and WebDAV files, attachment search, offline files and previews.

Named signatures, and OpenPGP/MIME signing and encryption on desktop through GnuPG.

Space used per type, database snapshots, account backups and POP3 server rules.

Thunderbird, K-9 Mail, mbox, .eml, maildir, Apple Mail and ZIP archives.

Email HTML rendered in Rust with Blitz, on the CPU or the GPU.

### Full and minimal workspaces

Full workspace

Minimal workspace

### Tabs, conversations, and profiles

Tabs

Conversation

Profile colors

### Color palettes

Teal

Green

Purple

Custom

### Frameless window

macOS

Windows

Linux (GNOME)

Linux (KDE)

### Calendar, contacts, and files

Calendar

Contacts

Files (WebDAV/JMAP)

### Made for smaller screens

Light

Dark

## 🧪 Experimental HTML rendering

Warning

HTML email rendering is currently the most experimental part of Flectar Mail. Some messages, especially those with complex or unusual markup and CSS, may not render correctly yet.

Flectar Mail renders email with Blitz, a Rust HTML/CSS renderer from the Dioxus team, instead of embedding a browser or WebView. If a message renders incorrectly, please report it. Read more about the renderer and the CPU and GPU options.

## 📥 Get Flectar Mail

Flectar Mail is in development and not yet stable. Preview builds are on GitHub Releases.

Warning

Google OAuth verification requires an annual CASA security assessment. Flectar is a community open-source project, so completing this assessment depends on sponsor support. Until the required verification is funded and complete, a stable release with Gmail OAuth configured by default will not be possible. If you want to help make built-in Gmail sign-in available, please sponsor Flectar.

Platform

Download

Notes

Linux x64 and arm64

AppImage, Debian/Ubuntu .deb, Fedora/openSUSE/RHEL 10 .rpm, or a Flatpak bundle

Needs a Secret Service keyring. The Flatpak is a sideloaded preview, not on Flathub yet.

Windows x64 and arm64

Setup .exe or ZIP

Unsigned previews

macOS 14+ (Apple silicon or Intel)

DMG or application ZIP

Ad-hoc signed, not notarized

Android 8.0+ (arm64)

Signed APK

Previews and stable releases share one app identity.

iOS 17+ (iPhone and iPad)

Unsigned .ipa

Sideload it with AltStore, SideStore, or Sideloadly and your Apple ID.

HarmonyOS and OpenHarmony

Not part of GitHub releases; build it from source.

Builds without OAuth app keys keep Gmail and Outlook sign-in disabled. Use the Sign-in settings cog on the welcome screen to add your own Google or Microsoft app registration, or connect an IMAP, POP3, or JMAP account.

The installation guide covers install commands, the Linux keyring and desktop portal, Flatpak and RPM notes, verifying downloads, Android signing, iOS sideloading, and building from source with cargo run --bin flectar-mail.

## 🤝 Get involved

Topic

Details

🌍 Translate

Translate the app, improve a translation, or review strings on Weblate, with no programming or GitHub experience required. Translations reach this repository as pull requests, with GitHub attribution for contributors. README translations live here; see Contributing translations.

♿ Accessibility

Keyboard navigation, light and dark themes, and flexible layouts, with work ongoing. ACCESSIBILITY.md covers current features, testing limitations, and how to report a barrier.

🔒 Security

Report vulnerabilities privately as described in SECURITY.md, and keep their details out of public issues.

🌐 Open source

One open-source application with no separate community edition, licensed under the GNU Affero General Public License v3. The licensing overview has the practical details.

🛠️ Contribute

CONTRIBUTING.md explains how to help shape the project.

💬 Chat

Ask questions, share ideas, and talk with the developers and the community on Discord.

## 🫡 Acknowledgements

Flectar Mail is made possible by the work of these projects and their contributors:

- Slint, the native UI toolkit that powers the Flectar Mail interface.
- Blitz, the Rust HTML/CSS renderer from the Dioxus team that powers the email reading experience.
