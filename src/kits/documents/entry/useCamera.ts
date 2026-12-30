import { useEffect, useRef, useState } from 'react';
import { canScan, createDetector } from './barcode-detector';

const LOOK_EVERY_MS = 200;
const SAME_CODE_AFTER_MS = 1500;

export type CameraState = 'starting' | 'on' | 'blocked' | 'missing';

const hasTorch = (track: MediaStreamTrack | null) =>
  !!track && 'torch' in (track.getCapabilities?.() ?? {});

export function useCamera(active: boolean, onCode: (code: string) => void) {
  const video = useRef<HTMLVideoElement>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const latest = useRef(onCode);
  latest.current = onCode;
  const [state, setState] = useState<CameraState>(canScan() ? 'starting' : 'missing');
  const [torch, setTorch] = useState<boolean | null>(null);

  useEffect(() => {
    const detector = active && canScan() ? createDetector() : null;
    if (!detector) return;
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    let stopped = false;
    let last = { code: '', at: 0 };

    const look = async () => {
      const [found] = await detector.detect(video.current!).catch(() => []);
      const now = Date.now();
      if (found && (found.rawValue !== last.code || now - last.at > SAME_CODE_AFTER_MS)) {
        last = { code: found.rawValue, at: now };
        navigator.vibrate?.(LOOK_EVERY_MS / 4);
        latest.current(found.rawValue);
      }
      if (!stopped) timer = window.setTimeout(() => void look(), LOOK_EVERY_MS);
    };

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (stopped || !video.current) return stream.getTracks().forEach((item) => item.stop());
        video.current.srcObject = stream;
        await video.current.play();
        track.current = stream.getVideoTracks()[0] ?? null;
        setTorch(hasTorch(track.current) ? false : null);
        setState('on');
        void look();
      } catch {
        if (!stopped) setState('blocked');
      }
    };

    void start();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((item) => item.stop());
      track.current = null;
    };
  }, [active]);

  const toggleTorch = async () => {
    await track.current?.applyConstraints({
      advanced: [{ torch: !torch } as MediaTrackConstraintSet],
    });
    setTorch((on) => !on);
  };

  return { video, state, torch, toggleTorch };
}
