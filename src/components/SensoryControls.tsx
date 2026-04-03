import { useState, useRef, useEffect, useMemo } from "react";
import { Volume2, VolumeX, Sparkles, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useSound } from "@/utils/audio";

type SoundType = 'none' | 'brown' | 'rain' | 'white';

interface SensoryControlsProps {
  dopamineMode: boolean;
  onDopamineModeChange: (enabled: boolean) => void;
}

export function SensoryControls({ dopamineMode, onDopamineModeChange }: SensoryControlsProps) {
  const [sound, setSound] = useState<SoundType>('none');
  const [volume, setVolume] = useState([50]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { setEnabled: setSoundEffectsEnabled, isEnabled: areSoundEffectsEnabled } = useSound();

  // Sound URLs (using free ambient sound URLs)
  const soundUrls = useMemo((): Record<Exclude<SoundType, 'none'>, string> => ({
    brown: 'https://cdn.pixabay.com/audio/2022/05/11/audio_ac59c17a8d.mp3',
    rain: 'https://cdn.pixabay.com/audio/2022/02/23/audio_92c578e1d7.mp3',
    white: 'https://cdn.pixabay.com/audio/2022/03/15/audio_f1a1a0920a.mp3',
  }), []);

  useEffect(() => {
    if (sound === 'none') {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    // Create or update audio
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    
    audioRef.current.src = soundUrls[sound];
    audioRef.current.volume = volume[0] / 100;
    audioRef.current.play().catch(console.error);

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [sound, soundUrls, volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume[0] / 100;
    }
  }, [volume]);

  const soundOptions: { value: SoundType; label: string }[] = [
    { value: 'none', label: 'Off' },
    { value: 'brown', label: 'Brown noise' },
    { value: 'rain', label: 'Rain' },
    { value: 'white', label: 'White noise' },
  ];

  return (
    <div className="fixed top-4 right-4 flex items-center gap-2 z-40">
      {/* Dopamine mode toggle */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={dopamineMode ? "zen-primary" : "zen"}
            size="icon"
            className="rounded-full shadow-zen"
          >
            {dopamineMode ? (
              <Sparkles className="w-4 h-4" />
            ) : (
              <Leaf className="w-4 h-4" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64 p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="dopamine-mode" className="text-sm font-medium cursor-pointer">
                Dopamine mode
              </Label>
              <Switch
                id="dopamine-mode"
                checked={dopamineMode}
                onCheckedChange={onDopamineModeChange}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="sound-effects" className="text-sm font-medium cursor-pointer">
                Sound effects
              </Label>
              <Switch
                id="sound-effects"
                checked={areSoundEffectsEnabled}
                onCheckedChange={setSoundEffectsEnabled}
              />
            </div>
            
            <p className="text-xs text-muted-foreground">
              {dopamineMode 
                ? "Warmer colors and gentle rewards are enabled."
                : "Ultra-minimal zen mode is active."
              }
            </p>
          </div>
        </PopoverContent>
      </Popover>

      {/* Ambient sound controls */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={sound !== 'none' ? "zen-primary" : "zen"}
            size="icon"
            className="rounded-full shadow-zen"
          >
            {sound !== 'none' ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64 p-4">
          <div className="space-y-4">
            <p className="text-sm font-medium">Ambient Sound</p>
            
            <div className="grid grid-cols-2 gap-2">
              {soundOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={sound === option.value ? "zen-primary" : "zen"}
                  size="sm"
                  onClick={() => setSound(option.value)}
                  className="text-xs"
                >
                  {option.label}
                </Button>
              ))}
            </div>

            {sound !== 'none' && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Volume</Label>
                <Slider
                  value={volume}
                  onValueChange={setVolume}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
