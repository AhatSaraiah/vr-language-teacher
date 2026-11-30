---
name: vr-lesson-builder
description: Build a VR language lesson for the vr-language-teacher app. Given a target language, a level and a scene (airport, restaurant, hotel, pharmacy, job interview), produce a lesson JSON with the teacher system prompt, the opening line, the 3D signage labels and the skybox, ready to paste into the app's lesson store. Use when creating a new lesson, localizing an existing one into another language, or generating a lesson set for a class.
---

# VR lesson builder

Produce one lesson object per request, in the exact shape the app loads. The app
does not translate anything at runtime: whatever language you write the prompt in
is the language the teacher speaks, because the lesson carries a `language` code
that drives both Gemini and the ElevenLabs voice.

## What to ask for, or infer

- **Language**: an ISO 639-1 code the app supports (`en`, `ar`, `he`, `es`, `fr`,
  `de`, `it`, `pt`, `tr`, `ru`). If the user names a language not on that list,
  say so and offer the closest supported one, or add an entry to
  `tools/languages.js` first.
- **Scene**: one of the existing 360 images in `public/img/` (`airport`,
  `restaurant`, `hotel`), or a new image the user supplies.
- **Level**: beginner, intermediate or advanced. It changes sentence length and
  how much vocabulary the teacher introduces, not the scene.

## Output contract

Emit a single JSON object, nothing around it:

```json
{
  "id": "l6",
  "teacher_id": "t1",
  "title": "At the Pharmacy (English title, target language in brackets if it differs)",
  "language": "en",
  "skybox_url": "/img/airport.jpg",
  "system_prompt": "You are ... Ask ... Start with ...",
  "initial_message": "The first sentence the teacher says, in the target language.",
  "labels": [
    { "text": "Signage", "pos": "5 3 1", "rot": "0 -90 0", "scale": "2.5 2.5 2.5" }
  ]
}
```

## Rules that make a lesson work

1. **The system prompt is written in the target language** and stays under about
   60 words. Name the role, the task, and the opening line, in that order.
2. **The opening line is spoken aloud verbatim**, so it must be short, natural
   and complete. No stage directions, no brackets.
3. **Ask for one thing at a time.** The app already tells the model not to
   re-ask what the student has answered, so the prompt should not stack five
   questions.
4. **Beginner level means short sentences and simple present tense.** Advanced
   means a complication (a delayed flight, a wrong order) the student must
   resolve.
5. **Labels are scene signage, not instructions.** Three labels is the right
   number. Write them in English even for Arabic or Hebrew lessons: A-Frame's
   text component does not shape right-to-left scripts, so RTL labels render as
   disconnected letters.
6. **Positions**: keep labels between 2 and 6 units from the origin, at eye
   height around `y=2` to `y=4`, and rotate each one to face the viewer's start
   position.
7. **Never invent a skybox path.** Only use an image that exists in
   `public/img/`, or ask the user for the file.

## Workflow

1. Read the request and decide language, scene and level.
2. Write the lesson object following the contract above.
3. Validate it before answering:

   ```bash
   node skills/vr-lesson-builder/scripts/validate_lesson.js lesson.json
   ```

4. Report the lesson, and note anything the user must add themselves (a new
   skybox image, an ElevenLabs voice for a new language).

## Example

Request: "a pharmacy scene in Arabic for a beginner".

```json
{
  "id": "l6",
  "teacher_id": "t1",
  "title": "في الصيدلية (At the Pharmacy)",
  "language": "ar",
  "skybox_url": "/img/airport.jpg",
  "system_prompt": "أنت صيدلي في صيدلية. اسأل الطالب عن الأعراض التي يشعر بها. تحدث بجمل قصيرة وواضحة. ابدأ بعبارة: أهلاً بك، كيف أساعدك؟",
  "initial_message": "أهلاً بك، كيف أساعدك؟",
  "labels": [
    { "text": "Prescriptions", "pos": "-4 3 -2", "rot": "0 60 0", "scale": "2 2 2" },
    { "text": "Counter", "pos": "0 2.2 -3", "rot": "0 0 0", "scale": "2 2 2" },
    { "text": "Exit ->", "pos": "4 3 0", "rot": "0 -90 0", "scale": "2 2 2" }
  ]
}
```
