export function useSpeech() {
  return {
    speak: (text) => {
      if ('speechSynthesis' in window) {
        const msg = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(msg);
      } else {
        console.log('Speech synthesis not supported');
      }
    }
  };
}
