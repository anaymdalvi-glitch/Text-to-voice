
export interface LanguageOption {
  id: string;
  name: string;
}

export interface VoiceOption {
  id: string;
  name: string;
  voiceName: string; // Corresponds to prebuiltVoiceConfig.voiceName
  promptPrefix: string;
}

export interface ToneOption {
  id: string;
  name: string;
  promptPrefix: string;
}
