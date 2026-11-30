/**
 * Language registry.
 *
 * One place that answers "which language is this lesson taught in?" and turns
 * that into the three things the app needs: the name to put in prompts, the
 * ElevenLabs voice and model to speak with, and the Google TTS code for the
 * free fallback.
 *
 * Adding a language is one entry here plus a `language` value on the lesson.
 */

const DEFAULT_LANGUAGE = 'en';

/**
 * `googleTtsCode` follows Google Translate's codes, which differ from ISO for a
 * few languages (Hebrew is `iw`).
 * `elevenModel` is `eleven_turbo_v2` for English and the multilingual model
 * everywhere else, since turbo is English-first.
 * A voice can be overridden per language with ELEVENLABS_VOICE_ID_<CODE>.
 */
const LANGUAGES = {
    en: { name: 'English', nativeName: 'English', googleTtsCode: 'en', elevenModel: 'eleven_turbo_v2' },
    ar: { name: 'Arabic', nativeName: 'العربية', googleTtsCode: 'ar', elevenModel: 'eleven_multilingual_v2' },
    he: { name: 'Hebrew', nativeName: 'עברית', googleTtsCode: 'iw', elevenModel: 'eleven_multilingual_v2' },
    es: { name: 'Spanish', nativeName: 'Español', googleTtsCode: 'es', elevenModel: 'eleven_multilingual_v2' },
    fr: { name: 'French', nativeName: 'Français', googleTtsCode: 'fr', elevenModel: 'eleven_multilingual_v2' },
    de: { name: 'German', nativeName: 'Deutsch', googleTtsCode: 'de', elevenModel: 'eleven_multilingual_v2' },
    it: { name: 'Italian', nativeName: 'Italiano', googleTtsCode: 'it', elevenModel: 'eleven_multilingual_v2' },
    pt: { name: 'Portuguese', nativeName: 'Português', googleTtsCode: 'pt', elevenModel: 'eleven_multilingual_v2' },
    tr: { name: 'Turkish', nativeName: 'Türkçe', googleTtsCode: 'tr', elevenModel: 'eleven_multilingual_v2' },
    ru: { name: 'Russian', nativeName: 'Русский', googleTtsCode: 'ru', elevenModel: 'eleven_multilingual_v2' }
};

/** The voice used when a language has no ELEVENLABS_VOICE_ID_<CODE> override. */
function defaultVoiceId() {
    return process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
}

/** Turn anything (undefined, 'AR', 'ar-EG') into a supported code. */
function normalize(code) {
    if (!code || typeof code !== 'string') return DEFAULT_LANGUAGE;
    const base = code.toLowerCase().trim().split(/[-_]/)[0];
    return LANGUAGES[base] ? base : DEFAULT_LANGUAGE;
}

/** Full description of a language, with the voice resolved from the environment. */
function getLanguage(code) {
    const normalized = normalize(code);
    const entry = LANGUAGES[normalized];
    const voiceOverride = process.env[`ELEVENLABS_VOICE_ID_${normalized.toUpperCase()}`];
    return {
        code: normalized,
        ...entry,
        voiceId: voiceOverride || defaultVoiceId()
    };
}

/** Everything the UI and the API need to offer a language picker. */
function listLanguages() {
    return Object.keys(LANGUAGES).map(code => ({
        code,
        name: LANGUAGES[code].name,
        nativeName: LANGUAGES[code].nativeName
    }));
}

function isSupported(code) {
    if (!code || typeof code !== 'string') return false;
    return Boolean(LANGUAGES[code.toLowerCase().trim().split(/[-_]/)[0]]);
}

module.exports = {
    DEFAULT_LANGUAGE,
    LANGUAGES,
    normalize,
    getLanguage,
    listLanguages,
    isSupported
};
