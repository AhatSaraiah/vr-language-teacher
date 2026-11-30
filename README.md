# VR Language Teacher

[![CI](https://github.com/AhatSaraiah/vr-language-teacher/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AhatSaraiah/vr-language-teacher/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-18%20%7C%2020-339933?logo=node.js&logoColor=white)](package.json)
[![Languages](https://img.shields.io/badge/languages-10-4CC3D9)](tools/languages.js)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Secret scan](https://github.com/AhatSaraiah/vr-language-teacher/actions/workflows/secrets.yml/badge.svg?branch=main)](https://github.com/AhatSaraiah/vr-language-teacher/actions/workflows/secrets.yml)

A language lesson that happens inside a VR scene. The learner puts on a headset, lands in an airport
terminal, restaurant or hotel lobby, speaks out loud, and an AI teacher answers in a voice, remembers
the conversation and writes up feedback afterwards.

Ten languages, one codebase: the lesson decides which language is taught, and that drives both the
teacher's prompts and the voice.

Built as a full-stack AI project: A-Frame frontend, Express API, Google Gemini for the teacher's brain,
ElevenLabs for the voice.

## Languages

| Code | Language | Code | Language |
| --- | --- | --- | --- |
| `en` | English | `de` | German |
| `ar` | العربية | `it` | Italian |
| `he` | עברית | `pt` | Portuguese |
| `es` | Español | `tr` | Türkçe |
| `fr` | Français | `ru` | Русский |

Each lesson carries a `language` code. The app resolves it through `tools/languages.js`, which holds
the language name for the prompts, the ElevenLabs voice and model, and the Google TTS code for the free
fallback. Anything unrecognised falls back to English rather than failing the request.

## Scenes

| Airport terminal | Restaurant | Hotel lobby |
| --- | --- | --- |
| ![Airport](public/img/airport.jpg) | ![Restaurant](public/img/restaurant.png) | ![Hotel](public/img/hotel.png) |

The same scene can teach different languages: *At the Airport* exists in English (`l1`) and Arabic
(`l4`), and *Coffee Shop* in English (`l2`) and Turkish (`l5`).

## How it works

```
Browser (A-Frame 360° scene + gaze interaction)
   │  MediaRecorder captures the learner's speech
   ▼
Express  POST /api/chat   { lessonId, userId }
   ├── tools/languages.js  lesson.language → name, voice, TTS code
   ├── tools/gemini.js     audio + last 100 turns → Gemini 2.5 Flash → { transcript, replyText }
   └── tools/tts.js        replyText → ElevenLabs → audio (Google TTS fallback, same language)
   ▼
Browser plays the reply, appends the turn to the session history
```

**Design notes**

- The teacher's persona comes from the lesson's `system_prompt`, so adding a scenario or a language is
  data, not code.
- The conversation history is replayed into every turn, which is why the teacher does not re-ask for
  information the learner already gave.
- Speech falls back from ElevenLabs to Google TTS, so a missing or exhausted key degrades the voice
  instead of breaking the lesson.
- Rate limits and quota errors return a generic spoken reply rather than an error screen.

## Quick start

```bash
npm ci
cp .env.example .env      # fill in GEMINI_API_KEY and ELEVENLABS_API_KEY
npm start                 # http://localhost:3000
```

Log in with the demo teacher from `.env` (`TEACHER_EMAIL_PREMIUM` / `TEACHER_PASSWORD_PREMIUM`), pick a
student and a lesson, and start the session. Chrome or a headset browser is required for microphone
capture and WebXR.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | none | Gemini access for chat and feedback |
| `ELEVENLABS_API_KEY` | none | Primary text to speech |
| `ELEVENLABS_VOICE_ID` | `21m00Tcm4TlvDq8ikWAM` | Voice used for every language |
| `ELEVENLABS_VOICE_ID_<CODE>` | inherits the above | Per-language voice, e.g. `ELEVENLABS_VOICE_ID_AR` |
| `ELEVENLABS_MODEL` | per language | Overrides the model (`eleven_turbo_v2` for English, `eleven_multilingual_v2` otherwise) |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model |
| `PORT` | `3000` | HTTP port |
| `TEACHER_EMAIL_*` / `TEACHER_PASSWORD_*` | none | Demo teacher accounts |

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/login` | Teacher sign-in; returns the teacher, their students, the lessons and the language catalogue |
| GET | `/api/languages` | Supported languages and the default |
| POST | `/api/chat` | Audio in, transcript, spoken reply and audio out; the lesson's language decides both |
| POST | `/api/session/end` | Stores the transcript and returns AI feedback |
| GET | `/api/student/:id/history` | Past sessions for a student, newest first |

## Lessons are data

Each lesson is one JSON file in `lessons/`, loaded at startup in filename order. Adding a scenario, a
language or a whole curriculum is dropping in a file, and a malformed file is reported and skipped
instead of breaking the app:

```bash
cp lessons/01-airport-en.json lessons/06-pharmacy-he.json   # then edit it
npm start                                                    # it appears in the picker
```

The `vr-lesson-builder` skill below writes files in exactly this format, and its validator checks them
before they land.

## Adding a language

1. Add an entry to `LANGUAGES` in `tools/languages.js` (name, native name, Google TTS code, ElevenLabs
   model).
2. Optionally set `ELEVENLABS_VOICE_ID_<CODE>` to a voice that speaks it.
3. Give a lesson that `language` code, in its file under `lessons/` (or as the `language` column in
   `db/schema.sql`).
4. Write that lesson's `system_prompt` and `initial_message` in the target language.

## Use it as an agent skill

The repository is also a Claude Code plugin marketplace with one skill, `vr-lesson-builder`, which
writes and validates new lessons in the shape the app loads:

```
/plugin marketplace add AhatSaraiah/vr-language-teacher
/plugin install vr-lesson-builder@vr-language-teacher
```

The skill ships a dependency-free validator:

```bash
node skills/vr-lesson-builder/scripts/validate_lesson.js my-lesson.json
```

See [docs/PUBLISHING.md](docs/PUBLISHING.md) for the free directories the skill can be listed in.

## Tests

```bash
npm test
```

Twenty-six tests across four suites: the API (login, chat, language routing, fallback, history), the
language registry (normalisation, model and voice selection, overrides) and the skill validator.

## Secrets

No key is committed, and the repository is checked for that rather than trusted: GitHub secret scanning
and push protection are on, and a `Secret scan` workflow runs gitleaks over the full history on every
push. Every credential is read from the environment at runtime; `.env.example` holds placeholders only.
If you ever do commit one, rotate it first, the history rewrite comes second.

## Known limitations

- **In-memory store.** Teachers, students, lessons and sessions live in `MOCK_DB`; `db/schema.sql` is the
  Postgres shape this moves to. Restarting the server resets the data.
- **Passwords in the environment.** Demo accounts are compared in plain text against env vars; there is
  no hashing, sessions or token yet.
- **Right-to-left labels.** A-Frame's text component does not shape Arabic or Hebrew, so scene signage
  stays in English even on RTL lessons. The teacher's speech is unaffected.
- **Voice quality varies.** ElevenLabs multilingual voices cover the non-English languages unevenly;
  Hebrew in particular is worth checking with the voice you pick.

## License

[MIT](LICENSE) © Ahat Saraiah
