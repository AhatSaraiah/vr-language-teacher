/**
 * Lesson store.
 *
 * Lessons are data, not code: every file in `lessons/` is one lesson in the shape
 * the app loads, so adding a scenario or a language is dropping in a JSON file.
 * The `vr-lesson-builder` skill writes files in exactly this format.
 */
const fs = require('fs');
const path = require('path');

const DEFAULT_DIR = path.resolve(__dirname, '../lessons');
const REQUIRED = ['title', 'language', 'skybox_url', 'system_prompt'];

/** Validate one lesson object. Returns an array of problems (empty when usable). */
function validateLesson(lesson, fileName) {
    const problems = [];
    if (!lesson || typeof lesson !== 'object' || Array.isArray(lesson)) {
        return [`${fileName}: not a JSON object`];
    }
    REQUIRED.forEach(field => {
        if (typeof lesson[field] !== 'string' || !lesson[field].trim()) {
            problems.push(`${fileName}: "${field}" is required`);
        }
    });
    if (lesson.labels !== undefined && !Array.isArray(lesson.labels)) {
        problems.push(`${fileName}: "labels" must be an array`);
    }
    return problems;
}

/**
 * Read every *.json file in the directory, in filename order.
 * Invalid files are skipped with a warning rather than breaking the app.
 * @param {string} [dir]
 * @returns {{lessons: Array, problems: Array<string>}}
 */
function loadLessons(dir = DEFAULT_DIR) {
    const lessons = [];
    const problems = [];

    if (!fs.existsSync(dir)) {
        return { lessons, problems: [`lesson directory not found: ${dir}`] };
    }

    const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();

    files.forEach(file => {
        const full = path.join(dir, file);
        let parsed;
        try {
            parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
        } catch (error) {
            problems.push(`${file}: invalid JSON (${error.message})`);
            return;
        }

        const issues = validateLesson(parsed, file);
        if (issues.length) {
            problems.push(...issues);
            return;
        }

        // A stable id keeps sessions and history pointing at the right lesson
        if (!parsed.id) {
            parsed.id = path.basename(file, '.json');
        }
        lessons.push(parsed);
    });

    return { lessons, problems };
}

module.exports = {
    DEFAULT_DIR,
    loadLessons,
    validateLesson
};
