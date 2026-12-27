import { Pause, Play } from "lucide-react";

import { useVideoPlayback } from "./useVideoPlayback";

type DemoVideoProps = {
  src: string;
  label: string;
};

export function DemoVideo({ src, label }: DemoVideoProps) {
  const { ref, paused, togglePlayback, onPlay, onPause } = useVideoPlayback();
  const Icon = paused ? Play : Pause;

  return (
    <div className="demo-film">
      <video
        ref={ref}
        src={src}
        muted
        playsInline
        loop
        preload="none"
        aria-label={label}
        onPlay={onPlay}
        onPause={onPause}
      />

      <button
        type="button"
        aria-label={`${paused ? "Play" : "Pause"} ${label}`}
        onClick={togglePlayback}
      >
        <Icon size={16} />
      </button>
    </div>
  );
}
