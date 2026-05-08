"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { DecodeHintType, BarcodeFormat } from "@zxing/library";

type Props = {
  onResult: (text: string, format?: string) => void;
  onError?: (err: Error) => void;
  active?: boolean;
};

export default function BarcodeScanner({ onResult, onError, active = true }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string | undefined>();
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.QR_CODE,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.ITF,
      BarcodeFormat.DATA_MATRIX,
      BarcodeFormat.PDF_417,
    ]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    readerRef.current = new BrowserMultiFormatReader(hints);

    BrowserMultiFormatReader.listVideoInputDevices()
      .then((d) => {
        setDevices(d);
        const back = d.find((x) => /back|rear|environment/i.test(x.label));
        setDeviceId((back ?? d[0])?.deviceId);
      })
      .catch((e) => setError(e.message));

    return () => {
      controlsRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!active || !readerRef.current || !videoRef.current) return;
    let cancelled = false;
    setError(null);
    setScanning(true);
    const reader = readerRef.current;
    reader
      .decodeFromVideoDevice(deviceId, videoRef.current, (result, err, controls) => {
        if (cancelled) return;
        if (controls && !controlsRef.current) controlsRef.current = controls;
        if (result) {
          const text = result.getText();
          setLast(text);
          onResult(text, result.getBarcodeFormat()?.toString());
        }
        if (err && err.name !== "NotFoundException") {
          // ignore — common when no code is in frame
        }
      })
      .catch((e: Error) => {
        setError(e.message);
        onError?.(e);
      });

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      setScanning(false);
    };
  }, [deviceId, active, onResult, onError]);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl bg-black">
        <video ref={videoRef} className="aspect-video w-full object-cover" muted playsInline autoPlay />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-1/2 w-3/4 rounded-lg border-2 border-emerald-400/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
        </div>
        {scanning && (
          <div className="absolute left-3 top-3 rounded-full bg-emerald-500/90 px-2 py-0.5 text-xs font-semibold text-white">
            ● skanner
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="label !mb-0">Kamera</label>
        <select className="input max-w-xs" value={deviceId ?? ""} onChange={(e) => setDeviceId(e.target.value)}>
          {devices.map((d) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label || `Kamera ${d.deviceId.slice(0, 6)}`}
            </option>
          ))}
        </select>
        {last && (
          <span className="badge-green">Sist: <span className="font-mono">{last}</span></span>
        )}
        {error && <span className="badge-red">{error}</span>}
      </div>
      <p className="text-xs text-slate-500">
        Tips: For best resultat — bruk bakkamera, sørg for godt lys og hold strekkoden i ramma.
        Støttede formater: QR, Code 128/39, EAN, UPC, Data Matrix, PDF417.
      </p>
    </div>
  );
}
