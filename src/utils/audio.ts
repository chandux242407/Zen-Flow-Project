export class SoundManager {
  private static instance: SoundManager;
  private enabled: boolean = true;
  private audioCache: Map<string, HTMLAudioElement> = new Map();

  private constructor() {
    // Preload sounds
    this.preloadSounds();
  }

  static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  private preloadSounds() {
    const sounds = [
      'complete',
      'breakdown', 
      'check',
      'add',
      'click',
      'notification'
    ];

    sounds.forEach(soundName => {
      try {
        const audio = new Audio(`/sounds/${soundName}.mp3`);
        audio.volume = 0.3;
        this.audioCache.set(soundName, audio);
      } catch (error) {
        console.log(`Could not preload sound: ${soundName}`);
      }
    });
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  play(soundName: string) {
    if (!this.enabled) return;

    try {
      // Try to play cached sound
      const audio = this.audioCache.get(soundName);
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {
          // Fallback to creating new audio element
          this.fallbackPlay(soundName);
        });
      } else {
        this.fallbackPlay(soundName);
      }
    } catch (error) {
      console.log(`Could not play sound: ${soundName}`);
    }
  }

  private fallbackPlay(soundName: string) {
    try {
      const audio = new Audio(`/sounds/${soundName}.mp3`);
      audio.volume = 0.3;
      audio.play().catch(() => {
        // If sound file doesn't exist, create a simple beep
        this.createBeep();
      });
    } catch (error) {
      this.createBeep();
    }
  }

  private createBeep() {
    try {
      const audioContext = new (window.AudioContext || (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      // Silent fallback
    }
  }
}

// Hook for using sound in components
export const useSound = () => {
  const soundManager = SoundManager.getInstance();
  
  return {
    play: soundManager.play.bind(soundManager),
    setEnabled: soundManager.setEnabled.bind(soundManager),
    isEnabled: soundManager.isEnabled.bind(soundManager)
  };
};
