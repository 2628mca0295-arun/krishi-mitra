import { useEffect, useRef, useState } from 'react';
import { push, ref, set } from 'firebase/database';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { auth, database } from '../firebase';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import BackButton from '../components/BackButton';
import LottieAsset from '../components/LottieAsset';

export default function SellCropPage() {
  const galleryInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cropName, setCropName] = useState('');
  const [priceText, setPriceText] = useState('');
  const [quantityText, setQuantityText] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      stopCameraStream();
    };
  }, [previewUrl]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const handleFileChosen = (file) => {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      toast.error('Camera permission or device unavailable. Please use Gallery.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          handleFileChosen(blob);
          stopCameraStream();
          setCameraOpen(false);
        }
      },
      'image/jpeg',
      0.85
    );
  };

  const closeCamera = () => {
    stopCameraStream();
    setCameraOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = cropName.trim();
    const loc = location.trim();
    const ph = phone.trim();
    const desc = description.trim();
    const price = parseFloat(priceText.trim());
    const qty = parseFloat(quantityText.trim());

    if (!selectedFile) {
      toast.error('Please select a crop photo');
      return;
    }
    if (!name) {
      toast.error('Enter crop name');
      return;
    }
    if (!priceText.trim() || Number.isNaN(price) || price <= 0) {
      toast.error('Enter valid price');
      return;
    }
    if (!quantityText.trim() || Number.isNaN(qty) || qty <= 0) {
      toast.error('Enter valid Quantity');
      return;
    }
    if (!loc) {
      toast.error('Enter location');
      return;
    }
    if (ph.length !== 10 || !/^\d{10}$/.test(ph)) {
      toast.error('Enter valid 10 digit number');
      return;
    }

    setUploading(true);
    try {
      const imageUrl = await uploadImageToCloudinary(selectedFile, 0.6);

      const cropsRef = ref(database, 'crops');
      const newRef = push(cropsRef);
      const cropId = newRef.key;
      const farmerId = auth.currentUser?.uid || 'unknown';

      await set(newRef, {
        cropId,
        cropName: name,
        pricePerKg: price,
        quantity: qty,
        location: loc,
        phone: ph,
        description: desc,
        imageUrl,
        farmerId,
        timestamp: Date.now(),
      });

      toast.success('Crop uploaded successfully 🌾');
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      setCropName('');
      setPriceText('');
      setQuantityText('');
      setLocation('');
      setPhone('');
      setDescription('');
    } catch (err) {
      toast.error(err?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="km-bg flex-1 flex flex-col relative min-h-screen md:min-h-[820px] overflow-y-auto">
      <div className="relative z-10 p-5 pb-10">
        <BackButton to="/home" />

        <h1 className="mt-3 text-[28px] font-bold text-[#1B5E20]">
          Sell Your Crop 🌾
        </h1>
        <p className="mt-1 text-[15px] text-[#666666]">
          Add your crop and connect with buyers
        </p>

        {/* Image Upload Card */}
        <div
          onClick={() => galleryInputRef.current?.click()}
          className="mt-6 h-[210px] bg-white border-2 border-[#81C784] rounded-[20px] flex items-center justify-center overflow-hidden cursor-pointer hover:bg-[#f9fff9] transition"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Selected crop"
              className="w-full h-full object-cover p-2 rounded-[20px]"
            />
          ) : (
            <span className="text-[#2E7D32] text-lg font-bold">
              📷 Add Crop Photo
            </span>
          )}
        </div>

        {/* Camera + Gallery Buttons */}
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={openCamera}
            className="flex-1 h-[52px] rounded-[14px] bg-[#2E7D32] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#256629] active:scale-[0.98] transition"
          >
            <Camera className="w-5 h-5" />
            Camera
          </button>

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="flex-1 h-[52px] rounded-[14px] bg-[#2E7D32] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#256629] active:scale-[0.98] transition"
          >
            <ImageIcon className="w-5 h-5" />
            Gallery
          </button>

          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChosen(e.target.files?.[0])}
          />
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Crop Name">
            <input
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder="e.g. Wheat"
              className="w-full h-[52px] bg-white border border-[#D5DED4] rounded-xl px-4 outline-none focus:border-[#2E7D32]"
            />
          </Field>

          <Field label="Price per KG">
            <input
              type="number"
              step="any"
              value={priceText}
              onChange={(e) => setPriceText(e.target.value)}
              placeholder="₹ per KG"
              className="w-full h-[52px] bg-white border border-[#D5DED4] rounded-xl px-4 outline-none focus:border-[#2E7D32]"
            />
          </Field>

          <Field label="Quantity">
            <input
              type="number"
              step="any"
              value={quantityText}
              onChange={(e) => setQuantityText(e.target.value)}
              placeholder="in KG"
              className="w-full h-[52px] bg-white border border-[#D5DED4] rounded-xl px-4 outline-none focus:border-[#2E7D32]"
            />
          </Field>

          <Field label="Your Location">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Village / City"
              className="w-full h-[52px] bg-white border border-[#D5DED4] rounded-xl px-4 outline-none focus:border-[#2E7D32]"
            />
          </Field>

          <Field label="Phone Number">
            <input
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10 digit mobile number"
              className="w-full h-[52px] bg-white border border-[#D5DED4] rounded-xl px-4 outline-none focus:border-[#2E7D32]"
            />
          </Field>

          <Field label="Description (Optional)">
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell buyers about your crop..."
              className="w-full bg-white border border-[#D5DED4] rounded-xl p-4 outline-none focus:border-[#2E7D32] resize-none"
            />
          </Field>

          <button
            type="submit"
            disabled={uploading}
            className="w-full h-[58px] rounded-[14px] bg-[#2E7D32] text-white text-[17px] font-bold hover:bg-[#256629] active:scale-[0.98] transition disabled:opacity-70 mt-2 shadow-md"
          >
            {uploading ? 'Uploading Crop...' : '🌾 Upload Crop'}
          </button>

          {uploading && (
            <div className="flex justify-center">
              <LottieAsset name="loading2" className="w-24 h-24" />
            </div>
          )}
        </form>
      </div>

      {/* Camera Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl overflow-hidden max-w-md w-full">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <span className="font-bold text-[#1B5E20]">Take Crop Photo</span>
              <button type="button" onClick={closeCamera} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <video ref={videoRef} playsInline muted className="w-full h-72 object-cover bg-black" />
            <div className="p-4 flex gap-3">
              <button
                type="button"
                onClick={closeCamera}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={capturePhoto}
                className="flex-1 py-2.5 rounded-xl bg-[#2E7D32] text-white font-semibold"
              >
                Capture
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-bold text-[#333333] mb-1.5">{label}</label>
      {children}
    </div>
  );
}
