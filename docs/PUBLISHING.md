# Publishing the skill

The repository is already a Claude Code plugin marketplace and carries one skill,
`vr-lesson-builder`. Everything below is free and takes minutes. Nothing here
requires Agensi or any paid listing.

## What ships today

| Piece | Path |
| --- | --- |
| Skill definition | `skills/vr-lesson-builder/SKILL.md` |
| Validator the agent runs | `skills/vr-lesson-builder/scripts/validate_lesson.js` |
| Plugin marketplace manifest | `.claude-plugin/marketplace.json` |

## 1. Install it from the repo (works now)

Inside Claude Code:

```
/plugin marketplace add AhatSaraiah/vr-language-teacher
/plugin install vr-lesson-builder@vr-language-teacher
```

Anyone who runs those two lines gets the skill, and updates arrive on every push.

## 2. Get it into the free skill directories

These index open-source skills from GitHub. Each is a submission form that asks
for the repository URL and the skill path, so no new content is needed:

| Directory | Where to submit |
| --- | --- |
| skills.sh | https://skills.sh (Submit a skill) |
| SkillsMP | https://skillsmp.com (Submit) |
| claudemarketplaces.com | https://claudemarketplaces.com (Add a marketplace) |
| ClaudeSkills.info | https://claudeskills.info (Submit a skill) |

Before submitting, make sure the repository description mentions the skill, so
the listing text is accurate. Suggested description:

> WebVR language tutor: talk aloud to an AI teacher in 360-degree scenes, with
> Gemini audio and ElevenLabs speech in ten languages. Includes a
> `vr-lesson-builder` skill for Claude Code and other agents.

## 3. Publish as an MCP server (optional, later)

If the Express API is ever exposed as an MCP server, the same repo can be listed
on Glama (https://glama.ai/mcp/servers), mcp.so (https://mcp.so/submit) and the
official MCP Registry (https://registry.modelcontextprotocol.io). PulseMCP
submissions are paused, so skip it for now.

## 4. If you want to charge for something

Sell the thing that has ongoing value, not the skill: the VR app template or a
hosted classroom, with the skill free as the entry point. Payhip takes 5% and
Lemon Squeezy 5% plus 50¢ and handles VAT as merchant of record, both with
license keys. That is a third of what a skills marketplace would take.

## Checklist before submitting

- [ ] `node skills/vr-lesson-builder/scripts/validate_lesson.js <lesson.json>` passes on an example
- [ ] `npm test` is green
- [ ] Repository description names the skill
- [ ] Topics include `claude-skill`, `ai-agent`, `vr`, `language-learning`
- [ ] README has a "Use it as an agent skill" section with the install commands
