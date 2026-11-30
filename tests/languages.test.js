const languages = require('../tools/languages');

describe('Language registry', () => {
    it('offers a language catalogue with names and native names', () => {
        const list = languages.listLanguages();
        expect(list.length).toBeGreaterThanOrEqual(10);
        expect(list.map(l => l.code)).toEqual(expect.arrayContaining(['en', 'ar', 'he', 'tr', 'es']));
        expect(list.find(l => l.code === 'ar')).toEqual({
            code: 'ar',
            name: 'Arabic',
            nativeName: 'العربية'
        });
    });

    it('normalizes case, region tags and junk input', () => {
        expect(languages.normalize('AR')).toBe('ar');
        expect(languages.normalize('ar-EG')).toBe('ar');
        expect(languages.normalize('he_IL')).toBe('he');
        expect(languages.normalize('xx')).toBe('en');
        expect(languages.normalize(undefined)).toBe('en');
        expect(languages.normalize('')).toBe('en');
    });

    it('uses the English model for English and the multilingual model elsewhere', () => {
        expect(languages.getLanguage('en').elevenModel).toBe('eleven_turbo_v2');
        expect(languages.getLanguage('ar').elevenModel).toBe('eleven_multilingual_v2');
        expect(languages.getLanguage('he').googleTtsCode).toBe('iw');
    });

    it('lets a language override the voice through the environment', () => {
        const original = process.env.ELEVENLABS_VOICE_ID_TR;
        process.env.ELEVENLABS_VOICE_ID_TR = 'turkish-voice';
        try {
            expect(languages.getLanguage('tr').voiceId).toBe('turkish-voice');
            expect(languages.getLanguage('en').voiceId).not.toBe('turkish-voice');
        } finally {
            if (original === undefined) delete process.env.ELEVENLABS_VOICE_ID_TR;
            else process.env.ELEVENLABS_VOICE_ID_TR = original;
        }
    });

    it('reports supported codes', () => {
        expect(languages.isSupported('ar')).toBe(true);
        expect(languages.isSupported('ar-EG')).toBe(true);
        expect(languages.isSupported('klingon')).toBe(false);
    });
});
