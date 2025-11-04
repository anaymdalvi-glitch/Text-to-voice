import type { LanguageOption, ToneOption, VoiceOption } from './types';

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'en', name: 'English' },
  { id: 'hi', name: 'Hindi (हिन्दी)' },
  { id: 'mr', name: 'Marathi (मराठी)' },
];

export const VOICE_OPTIONS: VoiceOption[] = [
  // Emulated Voices
  { id: 'indian-male', name: 'Indian Male (Emulated)', voiceName: 'Kore', promptPrefix: 'Speak in a clear, standard Indian male accent:' },
  { id: 'indian-female', name: 'Indian Female (Emulated)', voiceName: 'Puck', promptPrefix: 'Speak in a clear, standard Indian female accent:' },
  { id: 'kid-male', name: 'Kid Male (Emulated)', voiceName: 'Zephyr', promptPrefix: 'Speak in a high-pitched, energetic voice of a young boy:' },
  { id: 'kid-female', name: 'Kid Female (Emulated)', voiceName: 'Charon', promptPrefix: 'Speak in a high-pitched, sweet voice of a young girl:' },
  
  // Standard Voices
  { id: 'male-deep', name: 'Male (Deep)', voiceName: 'Fenrir', promptPrefix: '' },
  { id: 'male-clear', name: 'Male (Clear)', voiceName: 'Kore', promptPrefix: '' },
  { id: 'male-bright', name: 'Male (Bright)', voiceName: 'Zephyr', promptPrefix: '' },
  { id: 'female-warm', name: 'Female (Warm)', voiceName: 'Puck', promptPrefix: '' },
  { id: 'female-crisp', name: 'Female (Crisp)', voiceName: 'Charon', promptPrefix: '' },
];

export const TONE_OPTIONS: ToneOption[] = [
  { id: 'normal', name: 'Normal', promptPrefix: '' },
  { id: 'storytelling', name: 'Storytelling', promptPrefix: 'Tell a story and say:' },
  { id: 'teaching', name: 'Teaching', promptPrefix: 'Explain this like a teacher:' },
  { id: 'cheerful', name: 'Cheerful', promptPrefix: 'Say cheerfully:' },
  { id: 'professional', name: 'Professional', promptPrefix: 'Say in a professional tone:' },
];