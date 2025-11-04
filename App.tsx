
import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { LANGUAGE_OPTIONS, TONE_OPTIONS, VOICE_OPTIONS } from './constants';
import type { LanguageOption, ToneOption, VoiceOption } from './types';
import { decode, pcmToWavBlob } from './utils/audioUtils';
import { DownloadIcon, SparklesIcon, SoundWaveIcon, XCircleIcon } from './components/Icons';
import { Spinner } from './components/Spinner';

const App: React.FC = () => {
  const [text, setText] = useState<string>('Hello! Welcome to the Text-to-Speech studio powered by Gemini. Type something here.');
  const [language, setLanguage] = useState<string>(LANGUAGE_OPTIONS[0].id);
  const [voice, setVoice] = useState<string>(VOICE_OPTIONS[0].id);
  const [tone, setTone] = useState<string>(TONE_OPTIONS[0].id);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const handleGenerateSpeech = useCallback(async () => {
    if (!text.trim()) {
      setError('Please enter some text to generate speech.');
      return;
    }
    if (!process.env.API_KEY) {
      setError("API key is not configured. Please set the API_KEY environment variable.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setAudioUrl(null);
    setAudioBlob(null);

    try {
      const selectedVoice = VOICE_OPTIONS.find(v => v.id === voice);
      const selectedTone = TONE_OPTIONS.find(t => t.id === tone);
      
      if (!selectedVoice || !selectedTone) {
        throw new Error("Invalid voice or tone selection.");
      }

      const prompt = `${selectedTone.promptPrefix} ${selectedVoice.promptPrefix} ${text}`;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedVoice.voiceName },
              },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (base64Audio) {
        const pcmData = decode(base64Audio);
        const wavBlob = pcmToWavBlob(pcmData, { sampleRate: 24000, channels: 1 });
        const url = URL.createObjectURL(wavBlob);
        setAudioBlob(wavBlob);
        setAudioUrl(url);
      } else {
        throw new Error('No audio data received from the API.');
      }
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate speech: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [text, voice, tone]);

  const handleDownload = (format: 'wav') => {
    if (!audioBlob) return;
    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gemini-tts-output.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-3xl mx-auto bg-gray-800/50 rounded-2xl shadow-2xl backdrop-blur-sm border border-gray-700">
        <header className="p-6 border-b border-gray-700">
          <h1 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300 flex items-center justify-center gap-3">
            <SoundWaveIcon />
            Gemini TTS Studio
          </h1>
          <p className="text-center text-gray-400 mt-2">Transform text into lifelike speech with advanced AI voices.</p>
        </header>

        <main className="p-6 md:p-8">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Language Selector */}
              <div>
                <label htmlFor="language" className="block text-sm font-medium text-gray-300 mb-2">Language</label>
                <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white p-2.5 transition">
                  {LANGUAGE_OPTIONS.map((opt: LanguageOption) => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                </select>
              </div>

              {/* Voice Selector */}
              <div>
                <label htmlFor="voice" className="block text-sm font-medium text-gray-300 mb-2">Voice</label>
                <select id="voice" value={voice} onChange={(e) => setVoice(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white p-2.5 transition">
                  {VOICE_OPTIONS.map((opt: VoiceOption) => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                </select>
              </div>
              
              {/* Tone Selector */}
              <div>
                <label htmlFor="tone" className="block text-sm font-medium text-gray-300 mb-2">Tone</label>
                <select id="tone" value={tone} onChange={(e) => setTone(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white p-2.5 transition">
                  {TONE_OPTIONS.map((opt: ToneOption) => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                </select>
              </div>
            </div>

            {/* Text Area */}
            <div>
              <label htmlFor="text-input" className="block text-sm font-medium text-gray-300 mb-2">Your Text</label>
              <textarea
                id="text-input"
                rows={6}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white p-4 transition placeholder-gray-500"
                placeholder="Enter text to convert to speech..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-8">
            <button
              onClick={handleGenerateSpeech}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-white font-semibold py-3 px-4 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              {isLoading ? <Spinner /> : <SparklesIcon />}
              {isLoading ? 'Generating Audio...' : 'Generate Speech'}
            </button>
          </div>
          
          {error && (
            <div className="mt-6 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg flex items-center gap-3">
              <XCircleIcon />
              <span>{error}</span>
            </div>
          )}

          {/* Audio Output */}
          {audioUrl && !isLoading && (
            <div className="mt-8 p-6 bg-gray-700/50 rounded-lg border border-gray-600">
              <h3 className="text-lg font-semibold mb-4 text-center">Generated Speech</h3>
              <audio controls src={audioUrl} className="w-full rounded-lg" />
              <div className="mt-4 flex flex-col sm:flex-row gap-4 justify-center">
                 <button 
                    onClick={() => handleDownload('wav')}
                    className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-500 text-white font-medium py-2 px-6 rounded-lg transition-colors"
                  >
                  <DownloadIcon />
                  Download .WAV
                </button>
                {/* Placeholder for future formats */}
                <button
                    disabled 
                    title="MP3 format coming soon"
                    className="flex items-center justify-center gap-2 bg-gray-800 text-gray-500 font-medium py-2 px-6 rounded-lg cursor-not-allowed"
                >
                  <DownloadIcon />
                  Download .MP3
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
       <footer className="text-center mt-8 text-gray-500 text-sm">
        <p>Powered by Google Gemini. For educational and demonstrational purposes.</p>
      </footer>
    </div>
  );
};

export default App;
