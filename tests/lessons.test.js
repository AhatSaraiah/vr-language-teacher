const fs = require('fs');
const os = require('os');
const path = require('path');
const { loadLessons, validateLesson } = require('../tools/lessons');

function tempDirWith(files) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lessons-'));
    Object.entries(files).forEach(([name, content]) => {
        fs.writeFileSync(path.join(dir, name), typeof content === 'string' ? content : JSON.stringify(content));
    });
    return dir;
}

const lesson = {
    title: 'At the Pharmacy',
    language: 'he',
    skybox_url: '/img/airport.jpg',
    system_prompt: 'אתה רוקח.',
    initial_message: 'שלום, במה אפשר לעזור?',
    labels: [{ text: 'Counter', pos: '0 2 -3', rot: '0 0 0', scale: '2 2 2' }]
};

describe('Lesson store', () => {
    it('loads the lessons the app ships with', () => {
        const { lessons, problems } = loadLessons();
        expect(problems).toEqual([]);
        expect(lessons.length).toBeGreaterThanOrEqual(5);
        lessons.forEach(l => {
            expect(l).toHaveProperty('id');
            expect(l).toHaveProperty('language');
            expect(l).toHaveProperty('system_prompt');
        });
    });

    it('reads files in filename order so the picker is stable', () => {
        const dir = tempDirWith({
            '02-second.json': { ...lesson, id: 'b' },
            '01-first.json': { ...lesson, id: 'a' }
        });
        expect(loadLessons(dir).lessons.map(l => l.id)).toEqual(['a', 'b']);
    });

    it('skips broken files and reports them instead of failing', () => {
        const dir = tempDirWith({
            'good.json': { ...lesson, id: 'good' },
            'bad-json.json': '{ not json',
            'missing-fields.json': { title: 'No language', skybox_url: '/img/airport.jpg' }
        });
        const { lessons, problems } = loadLessons(dir);
        expect(lessons.map(l => l.id)).toEqual(['good']);
        // one invalid JSON file, plus two missing fields in the other file
        expect(problems.length).toBe(3);
        expect(problems.join(' ')).toContain('bad-json.json');
        expect(problems.join(' ')).toContain('missing-fields.json');
    });

    it('derives an id from the filename when a lesson omits one', () => {
        const dir = tempDirWith({ 'my-lesson.json': lesson });
        expect(loadLessons(dir).lessons[0].id).toBe('my-lesson');
    });

    it('reports a missing directory rather than throwing', () => {
        const { lessons, problems } = loadLessons(path.join(os.tmpdir(), 'does-not-exist-lessons'));
        expect(lessons).toEqual([]);
        expect(problems.join(' ')).toContain('not found');
    });

    it('flags the fields a lesson cannot work without', () => {
        expect(validateLesson({}, 'x.json').length).toBe(4);
        expect(validateLesson(lesson, 'x.json')).toEqual([]);
        expect(validateLesson({ ...lesson, labels: 'nope' }, 'x.json').join(' ')).toContain('labels');
    });
});
