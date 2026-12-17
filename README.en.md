<div align="center">

![Dhakira](docs/assets/banner.svg)

# Dhakira — ذاكرة

### Your second mind, yours alone, answering with sources — and admitting when it does not know

[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/tests-34%20passing-brightgreen.svg)](docs/TESTS.md)
[![Offline core](https://img.shields.io/badge/core-offline-navy.svg)](#)
[![No tracking](https://img.shields.io/badge/tracking-none-navy.svg)](#)
[![Dependencies](https://img.shields.io/badge/dependencies-zero-navy.svg)](#)

[النسخة العربية](README.md)

</div>

---

## What is Dhakira?

Everyone reads, decides and learns — then forgets where they read it and why they decided. Dhakira is an Arabic-first second mind: save what you read and decide, with date, source and tags; ask months later and get extractive answers **from your own memories first**, every excerpt numbered and dated. If it cannot find an answer, it says so honestly — it never invents one.

Its core runs **offline**, in a single file, with no server, no account and no tracking. Your memories live on your device alone, encrypted with your password if you enable the vault.

## Features

- **Cited, quoted answers:** Arabic-aware text search (normalisation, light stemming, synonyms) quoting your own texts, each excerpt with its source number and date, behind a strict relevance gate that admits absence instead of inventing a connection.
- **Real encrypted vault:** AES-GCM with a random data key wrapped by a PBKDF2-HMAC-SHA256 password key (600,000 iterations) and a one-time 128-bit recovery key. Auto-lock after 15 minutes idle.
- **Effortless capture:** paste a long article or import a text file; it splits, dates and tags automatically.
- **On this day in your memory:** resurfaces what you saved a week, a month and a year ago, unasked.
- **Self-reminding backups**, open or encrypted export, and import that validates every memory.
- **Built-in dated library** of 12 documented entries, answering after your memories, never before.
- **Arabic images and audio:** upload a screenshot and Dhakira reads its Arabic text, analyses, tags and dates it, and keeps a thumbnail with the memory; or record Arabic audio or upload an audio file and transcribe it. **Nothing is saved before you review, edit and confirm the text.**
- **Privacy by design:** an offline core with no external requests, zero tracking, strict content-security policy, full deletion in your hands. The only declared exception: the optional image/audio engines download once when you press their buttons; your image and audio are processed on-device and never uploaded.

## Quick start

Open `index.html` in any modern browser — that is all. Or enable GitHub Pages on the repository.

Run the tests: `node test-v2.js` (34 tests: encryption, wrong password, recovery, capture, resurfacing, image/audio review gate, hardening).

## Honest limits

Text search that quotes rather than summarises; storage in the device browser, so export backups regularly; image reading and audio transcription can err on words and numbers, which is why review before saving is mandatory; the audio engine is heavier and may be slow on weak devices, and only the reviewed transcript is kept, not the recording itself. Losing both password and recovery key means losing the memories for good — there is no back door, and that is what ownership means.

Our honest claim: the first Arabic, sourced second mind with an offline core owned by its owner, to the best of our research — the parts exist worldwide; this combination is the new thing. We do not claim "first in the world".

## Documentation

[Architecture](docs/ARCHITECTURE.md) • [Privacy](docs/PRIVACY.md) • [Security](SECURITY.md) • [Contributing](CONTRIBUTING.md) • [Tests](docs/TESTS.md) • [Changelog](CHANGELOG.md) • [Roadmap](ROADMAP.md) • [Support](SUPPORT.md)

## License

MIT — see [LICENSE](LICENSE).

---

Created by Eng. Mohammad Alhatem.
