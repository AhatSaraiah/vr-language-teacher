#!/usr/bin/env node
/**
 * Validates a VR language lesson object against the contract in SKILL.md.
 *
 *   node skills/vr-lesson-builder/scripts/validate_lesson.js lesson.json
 *
 * Exits 0 when the lesson is usable by the app, 1 with a list of problems
 * otherwise. No dependencies: it is meant to run anywhere an agent runs.
 */
const fs = require('fs');
const path = require('path');

const SUPPORTED_LANGUAGES = ['en', 'ar', 'he', 'es', 'fr', 'de', 'it', 'pt', 'tr', 'ru'];
const RTL_LANGUAGES = ['ar', 'he'];
const REQUIRED = ['title', 'language', 'skybox_url', 'system_prompt', 'initial_message'];

function validate(lesson, imageDir) {
    const errors = [];
    const warnings = [];

    if (!lesson || typeof lesson !== 'object' || Array.isArray(lesson)) {
        return { errors: ['lesson must be a JSON object'], warnings };
    }

    REQUIRED.forEach(field => {
        if (typeof lesson[field] !== 'string' || !lesson[field].trim()) {
            errors.push(`${field} is required and must be a non-empty string`);
        }
    });

    if (lesson.language && !SUPPORTED_LANGUAGES.includes(lesson.language)) {
        errors.push(
            `language "${lesson.language}" is not supported; use one of ${SUPPORTED_LANGUAGES.join(', ')}`
        );
    }

    if (typeof lesson.system_prompt === 'string') {
        const words = lesson.system_prompt.trim().split(/\s+/).length;
        if (words > 80) warnings.push(`system_prompt is ${words} words, keep it under about 60`);
        if (/\b(you are|act as)\b/i.test(lesson.system_prompt) && RTL_LANGUAGES.includes(lesson.language)) {
            warnings.push('system_prompt looks English but the lesson language is RTL; write it in the target language');
        }
    }

    if (typeof lesson.initial_message === 'string') {
        const words = lesson.initial_message.trim().split(/\s+/).length;
        if (words > 25) warnings.push(`initial_message is ${words} words, it is spoken aloud so keep it short`);
        if (/[[\]()]/.test(lesson.initial_message)) {
            warnings.push('initial_message contains brackets; stage directions get spoken aloud');
        }
    }

    if (lesson.skybox_url) {
        const file = path.join(imageDir, path.basename(lesson.skybox_url));
        if (!fs.existsSync(file)) {
            errors.push(`skybox_url "${lesson.skybox_url}" does not exist in public/img/`);
        }
    }

    if (lesson.labels !== undefined) {
        if (!Array.isArray(lesson.labels)) {
            errors.push('labels must be an array');
        } else {
            if (lesson.labels.length === 0) warnings.push('labels is empty, the scene will have no signage');
            if (lesson.labels.length > 5) warnings.push(`${lesson.labels.length} labels is a lot; three reads best`);
            lesson.labels.forEach((label, i) => {
                if (typeof label.text !== 'string' || !label.text.trim()) {
                    errors.push(`labels[${i}].text is required`);
                }
                if (RTL_LANGUAGES.includes(lesson.language) && /[\u0590-\u08FF]/.test(label.text || '')) {
                    warnings.push(`labels[${i}] uses an RTL script; A-Frame renders it unshaped, use English signage`);
                }
                ['pos', 'rot', 'scale'].forEach(key => {
                    if (typeof label[key] !== 'string' || label[key].trim().split(/\s+/).length !== 3) {
                        errors.push(`labels[${i}].${key} must be three space-separated numbers`);
                    }
                });
            });
        }
    }

    return { errors, warnings };
}

if (require.main === module) {
    const file = process.argv[2];
    if (!file) {
        console.error('usage: node validate_lesson.js <lesson.json>');
        process.exit(2);
    }

    let lesson;
    try {
        lesson = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
        console.error(`could not read ${file}: ${error.message}`);
        process.exit(2);
    }

    const imageDir = path.resolve(__dirname, '../../../public/img');
    const { errors, warnings } = validate(lesson, imageDir);

    warnings.forEach(w => console.warn(`warning: ${w}`));
    errors.forEach(e => console.error(`error: ${e}`));

    if (errors.length) {
        console.error(`\n${errors.length} error(s). The app would not load this lesson cleanly.`);
        process.exit(1);
    }

    console.log(`OK: "${lesson.title}" (${lesson.language}) is a valid lesson.`);
}

module.exports = { validate, SUPPORTED_LANGUAGES };
