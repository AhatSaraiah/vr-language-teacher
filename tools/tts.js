const axios = require('axios');
const googleTTS = require('google-tts-api');
const languages = require('./languages');

/**
 * generateSpeech
 * Converts text to speech using ElevenLabs (Paid) or Google TTS (Free Fallback).
 * @param {string} text - The strict text to speak.
 * @param {string} [languageCode] - Target language (e.g. 'en', 'ar', 'he').
 * @returns {Promise<string>} - The base64 Data URI of the audio (MP3).
 */
async function generateSpeech(text, languageCode) {
    if (!text) return null;

    const language = languages.getLanguage(languageCode);

    try {
        console.log(`Generating ${language.name} speech with ElevenLabs...`);
        const voiceId = language.voiceId;

        const response = await axios.post(
            `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
            {
                text: text,
                model_id: process.env.ELEVENLABS_MODEL || language.elevenModel,
                voice_settings: { stability: 0.5, similarity_boost: 0.75 }
            },
            {
                headers: {
                    'xi-api-key': process.env.ELEVENLABS_API_KEY,
                    'Content-Type': 'application/json',
                    'Accept': 'audio/mpeg'
                },
                responseType: 'arraybuffer'
            }
        );

        const audioBase64 = Buffer.from(response.data).toString('base64');
        return `data:audio/mpeg;base64,${audioBase64}`;

    } catch (elevenError) {
        console.error('ElevenLabs TTS Error:', elevenError.response ? elevenError.response.data.toString() : elevenError.message);
        console.warn(`Falling back to Google TTS (Free) for ${language.name}...`);

        try {
            // Google TTS Fallback, in the lesson's language
            const base64 = await googleTTS.getAudioBase64(text, {
                lang: language.googleTtsCode,
                slow: false,
                host: 'https://translate.google.com',
                timeout: 10000,
            });
            return `data:audio/mp3;base64,${base64}`;

        } catch (googleError) {
            console.error('Google TTS Fallback Error:', googleError.message);
            if (googleError.message.includes('200 chars')) {
                console.warn('Text too long for simple TTS. Proceeding without audio.');
            }
            return null; // Return null if both fail
        }
    }
}

module.exports = {
    generateSpeech
};
