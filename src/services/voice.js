// Voice service using Web Speech API
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export function isSpeechRecognitionSupported() {
  return !!SpeechRecognition;
}

export function isSpeechSynthesisSupported() {
  return 'speechSynthesis' in window;
}

let recognitionInstance = null;

export function startListening(onResult, onEnd, onError) {
  if (!SpeechRecognition) {
    onError?.('Speech recognition is not supported in this browser.');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interim += transcript;
      }
    }
    onResult?.(finalTranscript || interim, !!finalTranscript);
  };

  recognition.onend = () => {
    onEnd?.(finalTranscript);
    recognitionInstance = null;
  };

  recognition.onerror = (event) => {
    if (event.error !== 'aborted') {
      onError?.(event.error);
    }
    recognitionInstance = null;
  };

  recognition.start();
  recognitionInstance = recognition;
  return recognition;
}

export function stopListening() {
  if (recognitionInstance) {
    recognitionInstance.stop();
    recognitionInstance = null;
  }
}

export function speak(text, onEnd) {
  if (!isSpeechSynthesisSupported()) return;

  window.speechSynthesis.cancel();

  // Clean up markdown-style formatting for cleaner speech
  const cleanText = text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#{1,6}\s/g, '')
    .replace(/[-•]\s/g, '')
    .replace(/```[\s\S]*?```/g, 'code block')
    .replace(/`(.*?)`/g, '$1')
    .replace(/\n+/g, '. ');

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.volume = 1;

  // Try to select a natural-sounding voice
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => 
    v.name.includes('Google') && v.lang.startsWith('en')
  ) || voices.find(v => 
    v.lang.startsWith('en') && v.localService === false
  ) || voices.find(v => 
    v.lang.startsWith('en')
  );

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
}

export function cancelSpeech() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
