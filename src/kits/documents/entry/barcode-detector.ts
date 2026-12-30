interface Detector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}

type DetectorClass = new () => Detector;

const detectorClass = () =>
  (globalThis as { BarcodeDetector?: DetectorClass }).BarcodeDetector ?? null;

export const canScan = () => !!detectorClass() && !!navigator.mediaDevices;

export function createDetector() {
  const BarcodeDetector = detectorClass();
  return BarcodeDetector && new BarcodeDetector();
}
