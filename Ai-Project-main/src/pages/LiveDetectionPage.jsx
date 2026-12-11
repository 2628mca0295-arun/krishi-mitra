import { useEffect, useRef, useState } from 'react';
import { push, ref, set } from 'firebase/database';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { Camera, Upload, Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { database } from '../firebase';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import BackButton from '../components/BackButton';

const TARGET_ANIMALS = new Set(['elephant', 'cow', 'bird', 'sheep', 'horse']);
const SCORE_THRESHOLD = 0.4;
const MAX_RESULTS = 3;

function formatDateTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export default function LiveDetectionPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const testImgRef = useRef(null);
  const fileInputRef = useRef(null);
  const modelRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const sirenRef = useRef(null);

  const lastUploadTimeRef = useRef(0);
  const isSirenPlayingRef = useRef(false);
  const sirenTimerRef = useRef(null);

  const [modelReady, setModelReady] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [testImageUrl, setTestImageUrl] = useState('');
  const [sirenEnabled, setSirenEnabled] = useState(true);
  const [detections, setDetections] = useState([]);
  const [statusText, setStatusText] = useState('Loading AI detection model...');

  useEffect(() => {
    let active = true;
    sirenRef.current = new Audio('/audio/emergency_siren.mp3');

    (async () => {
      try {
        await tf.ready();
        const model = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
        if (!active) return;
        modelRef.current = model;
        setModelReady(true);
        setStatusText('Model ready. Start camera or upload a photo to detect animals.');
      } catch {
        if (!active) return;
        setStatusText('Could not load AI detection model. Check internet connection.');
      }
    })();

    return () => {
      active = false;
      stopCamera();
      if (sirenTimerRef.current) clearTimeout(sirenTimerRef.current);
      if (sirenRef.current) {
        sirenRef.current.pause();
        sirenRef.current = null;
      }
    };
  }, []);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const triggerSiren = () => {
    if (!sirenEnabled || isSirenPlayingRef.current || !sirenRef.current) return;
    isSirenPlayingRef.current = true;
    try {
      sirenRef.current.currentTime = 0;
      sirenRef.current.volume = 1;
      sirenRef.current.play().catch(() => {});
    } catch {
      // ignore audio autoplay block
    }
    sirenTimerRef.current = setTimeout(() => {
      if (sirenRef.current) {
        sirenRef.current.pause();
        sirenRef.current.currentTime = 0;
      }
      isSirenPlayingRef.current = false;
    }, 10000);
  };

  const captureAndUpload = async (sourceEl, animalLabel) => {
    const offscreen = document.createElement('canvas');
    offscreen.width = sourceEl.videoWidth || sourceEl.naturalWidth || 640;
    offscreen.height = sourceEl.videoHeight || sourceEl.naturalHeight || 480;
    offscreen.getContext('2d').drawImage(sourceEl, 0, 0, offscreen.width, offscreen.height);

    offscreen.toBlob(
      async (blob) => {
        if (!blob) return;
        try {
          const url = await uploadImageToCloudinary(blob, 0.9);
          const newRef = push(ref(database, 'Img'));
          await set(newRef, {
            url,
            date_time: formatDateTime(),
            animal: animalLabel,
          });
          toast.success(`Alert sent! Detected: ${animalLabel}`);
        } catch {
          // silently ignore upload error on live stream
        }
      },
      'image/jpeg',
      0.9
    );
  };

  const drawOverlayAndHandle = (sourceEl, preds) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = sourceEl.clientWidth || 400;
    const height = sourceEl.clientHeight || 500;
    const natW = sourceEl.videoWidth || sourceEl.naturalWidth || width;
    const natH = sourceEl.videoHeight || sourceEl.naturalHeight || height;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    const scaleX = width / natW;
    const scaleY = height / natH;

    const filtered = preds
      .filter((p) => p.score >= SCORE_THRESHOLD)
      .slice(0, MAX_RESULTS);

    setDetections(filtered);

    for (const pred of filtered) {
      const [x, y, w, h] = pred.bbox;
      const sx = x * scaleX;
      const sy = y * scaleY;
      const sw = w * scaleX;
      const sh = h * scaleY;

      // Yellow box & green uppercase text matching OverlayView.kt
      ctx.strokeStyle = '#FFFF00';
      ctx.lineWidth = 4;
      ctx.strokeRect(sx, sy, sw, sh);

      const label = `${pred.class.toUpperCase()} (${Math.round(pred.score * 100)}%)`;
      ctx.font = 'bold 18px "Inter Tight", sans-serif';
      ctx.fillStyle = '#00FF00';
      ctx.fillText(label, Math.max(4, sx), Math.max(20, sy - 8));

      if (TARGET_ANIMALS.has(pred.class)) {
        const now = Date.now();
        if (now - lastUploadTimeRef.current >= 20000) {
          lastUploadTimeRef.current = now;
          captureAndUpload(sourceEl, pred.class);
        }
        triggerSiren();
      }
    }
  };

  const detectLoop = async () => {
    const video = videoRef.current;
    const model = modelRef.current;
    if (!video || !model || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(detectLoop);
      return;
    }
    try {
      const preds = await model.detect(video);
      drawOverlayAndHandle(video, preds);
    } catch {
      // skip frame error
    }
    rafRef.current = requestAnimationFrame(detectLoop);
  };

  const startCamera = async () => {
    if (!modelReady) {
      toast.error('Please wait for AI model to finish loading');
      return;
    }
    setTestImageUrl('');
    try {
      // Unlock audio element on user click
      if (sirenRef.current) {
        sirenRef.current.play().then(() => {
          sirenRef.current.pause();
          sirenRef.current.currentTime = 0;
        }).catch(() => {});
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setStatusText('Live camera active — watching for elephant, cow, bird, sheep, horse');

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => {
            rafRef.current = requestAnimationFrame(detectLoop);
          });
        }
      }, 80);
    } catch {
      toast.error('Camera Start Failed! You can test using "Test Photo" below.');
      setStatusText('Camera unavailable — use "Test Photo" to test animal detection.');
    }
  };

  const handleTestPhoto = (file) => {
    if (!file || !modelRef.current) return;
    stopCamera();
    const url = URL.createObjectURL(file);
    setTestImageUrl(url);
    setStatusText('Running detection on uploaded image...');

    setTimeout(async () => {
      if (!testImgRef.current) return;
      try {
        const preds = await modelRef.current.detect(testImgRef.current);
        lastUploadTimeRef.current = 0;
        drawOverlayAndHandle(testImgRef.current, preds);
        setStatusText(
          preds.length
            ? `Detected ${preds.map((p) => p.class).join(', ')}`
            : 'No objects detected above 40% confidence.'
        );
      } catch {
        toast.error('Could not analyze photo');
      }
    }, 150);
  };

  const hasAlertAnimal = detections.some((d) => TARGET_ANIMALS.has(d.class));

  return (
    <div className="flex-1 flex flex-col bg-black text-white min-h-screen md:min-h-[820px] relative">
      {/* Top Overlay Controls */}
      <div className="z-20 flex items-center justify-between p-3 bg-black/70 backdrop-blur">
        <BackButton to="/home" />
        <span className="text-sm font-bold tracking-wide">LIVE ANIMAL GUARD</span>
        <button
          type="button"
          onClick={() => setSirenEnabled((v) => !v)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
          aria-label={sirenEnabled ? 'Mute siren' : 'Enable siren'}
        >
          {sirenEnabled ? <Volume2 className="w-5 h-5 text-[#46FF12]" /> : <VolumeX className="w-5 h-5 text-red-400" />}
        </button>
      </div>

      {/* Camera / Image Viewport + OverlayView Canvas */}
      <div className="relative flex-1 bg-neutral-950 flex items-center justify-center overflow-hidden">
        {cameraActive ? (
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : testImageUrl ? (
          <img
            ref={testImgRef}
            src={testImageUrl}
            alt="Test detection"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="text-center px-6">
            <Camera className="w-14 h-14 mx-auto text-[#46FF12] opacity-80" />
            <p className="mt-3 text-sm text-gray-300">{statusText}</p>
            <p className="mt-1 text-xs text-gray-500">
              Detects: elephant, cow, bird, sheep, horse
            </p>
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {hasAlertAnimal && (
          <div className="absolute top-3 left-3 right-3 bg-red-600/90 text-white px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-bold animate-pulse">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            INTRUDER ALERT! Siren triggered &amp; photo logged to Firebase.
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="z-20 p-3 bg-black/85 space-y-2">
        <div className="text-xs text-gray-300 truncate">{statusText}</div>
        <div className="flex gap-2.5">
          {cameraActive ? (
            <button
              type="button"
              onClick={stopCamera}
              className="flex-1 py-3 rounded-xl bg-red-600 font-bold text-sm"
            >
              Stop Camera
            </button>
          ) : (
            <button
              type="button"
              disabled={!modelReady}
              onClick={startCamera}
              className="flex-1 py-3 rounded-xl bg-[#2E7D32] disabled:opacity-50 font-bold text-sm flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              Start Live Camera
            </button>
          )}

          <button
            type="button"
            disabled={!modelReady}
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-50 font-semibold text-sm flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            Test Photo
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleTestPhoto(e.target.files?.[0])}
          />
        </div>
      </div>
    </div>
  );
}
