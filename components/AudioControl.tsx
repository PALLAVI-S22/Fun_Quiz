
import React, { useRef, useState, useImperativeHandle, forwardRef } from "react";

export interface AudioControlHandle {
  play: () => void;
  pause: () => void;
}

export const AudioControl = forwardRef<AudioControlHandle>((_, ref) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  // 🎵 Use the specified Catbox MP3 link
  const audioSrc = "https://files.catbox.moe/a2vskn.mp3";

  useImperativeHandle(ref, () => ({
    play: () => {
      if (audioRef.current && !hasError) {
        audioRef.current.play()
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.warn("Audio playback blocked or failed:", err);
            setIsPlaying(false);
          });
      }
    },
    pause: () => {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }
  }));

  const toggleAudio = async () => {
    if (!audioRef.current || hasError) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Audio playback toggle failed:", error);
    }
  };

  const handleAudioError = () => {
    setHasError(true);
    setIsPlaying(false);
  };

  return (
    <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
      {isPlaying && !hasError && (
        <div className="flex gap-1 items-end h-4 pb-1 mr-1">
          <div className="w-1 bg-white/60 rounded-full animate-[bounce_0.6s_infinite]"></div>
          <div className="w-1 bg-white/60 rounded-full animate-[bounce_0.8s_infinite_0.1s]"></div>
          <div className="w-1 bg-white/60 rounded-full animate-[bounce_0.7s_infinite_0.2s]"></div>
        </div>
      )}
      
      {!hasError ? (
        <button
          onClick={toggleAudio}
          className="w-12 h-12 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-full border border-white/30 text-white transition-all hover:bg-white/40 active:scale-90 shadow-lg"
        >
          <i className={`fa-solid ${isPlaying ? 'fa-volume-high' : 'fa-volume-xmark'}`}></i>
        </button>
      ) : (
        <div className="px-4 py-2 bg-black/30 backdrop-blur-md border border-white/10 rounded-full text-[10px] text-white/70 uppercase tracking-widest font-bold flex items-center gap-2">
          Music unavailable
        </div>
      )}

      <audio
        ref={audioRef}
        src={audioSrc}
        loop
        preload="auto"
        onError={handleAudioError}
      />
    </div>
  );
});
