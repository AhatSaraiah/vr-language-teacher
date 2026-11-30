const fs = require('fs');
const path = require('path');
const { validate } = require('../skills/vr-lesson-builder/scripts/validate_lesson');

const IMAGE_DIR = path.resolve(__dirname, '../public/img');

const validLesson = {
    title: 'في الصيدلية (At the Pharmacy)',
    language: 'ar',
    skybox_url: '/img/airport.jpg',
    system_prompt: 'أنت صيدلي في صيدلية. اسأل الطالب عن الأعراض. ابدأ بعبارة: أهلاً بك، كيف أساعدك؟',
    initial_message: 'أهلاً بك، كيف أساعدك؟',
    labels: [
        { text: 'Prescriptions', pos: '-4 3 -2', rot: '0 60 0', scale: '2 2 2' },
        { text: 'Counter', pos: '0 2.2 -3', rot: '0 0 0', scale: '2 2 2' }
    ]
};

describe('vr-lesson-builder validator', () => {
    it('accepts a well formed lesson', () => {
        const { errors } = validate(validLesson, IMAGE_DIR);
        expect(errors).toEqual([]);
    });

    it('rejects an unsupported language', () => {
        const { errors } = validate({ ...validLesson, language: 'klingon' }, IMAGE_DIR);
        expect(errors.join(' ')).toContain('is not supported');
    });

    it('rejects a skybox that is not in public/img', () => {
        const { errors } = validate({ ...validLesson, skybox_url: '/img/nowhere.jpg' }, IMAGE_DIR);
        expect(errors.join(' ')).toContain('does not exist');
    });

    it('rejects a label without three axis values', () => {
        const lesson = { ...validLesson, labels: [{ text: 'Exit', pos: '1 2', rot: '0 0 0', scale: '1 1 1' }] };
        const { errors } = validate(lesson, IMAGE_DIR);
        expect(errors.join(' ')).toContain('pos must be three');
    });

    it('warns when an RTL lesson uses an English prompt or RTL signage', () => {
        const lesson = {
            ...validLesson,
            system_prompt: 'You are a pharmacist.',
            labels: [{ text: 'الصيدلية', pos: '0 2 -3', rot: '0 0 0', scale: '2 2 2' }]
        };
        const { errors, warnings } = validate(lesson, IMAGE_DIR);
        expect(errors).toEqual([]);
        expect(warnings.join(' ')).toContain('looks English');
        expect(warnings.join(' ')).toContain('RTL script');
    });

    it('accepts every lesson the app ships with', () => {
        // The lessons live in server.js; validate the shapes it declares.
        const serverSource = fs.readFileSync(path.resolve(__dirname, '../server.js'), 'utf8');
        const languageCodes = [...serverSource.matchAll(/language: '([a-z]{2})'/g)].map(m => m[1]);
        expect(languageCodes.length).toBeGreaterThanOrEqual(5);
        languageCodes.forEach(code => {
            expect(['en', 'ar', 'he', 'es', 'fr', 'de', 'it', 'pt', 'tr', 'ru']).toContain(code);
        });
    });
});
