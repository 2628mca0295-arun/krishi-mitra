import { useEffect, useState } from 'react';
import { get, onValue, ref, remove } from 'firebase/database';
import { RefreshCw, Image as ImageIcon, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { database } from '../firebase';
import BackButton from '../components/BackButton';

function parseRecords(snapshot) {
  const list = [];
  snapshot.forEach((child) => {
    const val = child.val();
    const url = val?.url;
    if (!url) return;
    list.push({
      id: child.key,
      animal: val.animal || 'Unknown',
      date_time: val.date_time || val.Date_time || 'Date unavailable',
      url,
    });
  });
  return list.reverse();
}

export default function ImageHistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const imgRef = ref(database, 'Img');
    const unsub = onValue(
      imgRef,
      (snapshot) => {
        setRecords(parseRecords(snapshot));
        setLoading(false);
        setError(null);
      },
      (err) => {
        setLoading(false);
        setError(err?.message || 'Unable to load images');
      }
    );
    return () => unsub();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const snap = await get(ref(database, 'Img'));
      setRecords(parseRecords(snap));
      setError(null);
    } catch (err) {
      setError(err?.message || 'Unable to refresh');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await remove(ref(database, `Img/${confirmTarget.id}`));
      toast.success('Image record deleted');
      setConfirmTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Unable to delete image.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F5FAF3] min-h-screen md:min-h-[820px]">
      {/* Header matching ImageHistoryActivity */}
      <header className="bg-[#EAF6E8] px-4 py-3.5 flex items-center gap-2.5">
        <BackButton to="/home" />
        <img src="/images/logo.png" alt="App Logo" className="w-11 h-11 object-contain" />
        <div className="flex-1 min-w-0">
          <h1 className="text-[22px] font-bold text-[#203B30] leading-tight">Krishi Mitra</h1>
          <p className="text-xs text-[#718078]">Better Farming • Brighter Future</p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh images"
          className="p-2 rounded-full hover:bg-white/70 text-[#2E7D32]"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </header>

      {/* Screen Title */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5">
          <ImageIcon className="w-7 h-7 text-[#2E7D32]" />
          <h2 className="text-xl font-bold text-[#203B30]">Image History</h2>
        </div>

        <div className="mt-2 inline-flex items-center gap-2 bg-white rounded-full px-3.5 py-2 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#2E7D32]" />
          <span className="text-[13px] font-semibold text-[#2E7D32]">
            {records.length} images found
          </span>
        </div>
      </div>

      {/* Records List */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4">
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#2E7D32] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="py-16 text-center text-[#B3261E] text-sm">
            Couldn&apos;t load images.
            <br />
            {error}
          </div>
        ) : records.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center">
            <ImageIcon className="w-16 h-16 text-[#9EBE9A]" />
            <h3 className="mt-3 text-xl font-bold text-[#203B30]">No images yet</h3>
            <p className="text-sm text-[#718078]">Your uploaded images will appear here.</p>
          </div>
        ) : (
          records.map((record) => (
            <div
              key={record.id}
              className="bg-white rounded-[20px] p-3 shadow-sm border border-[#e6efe5]"
            >
              <img
                src={record.url}
                alt={record.animal}
                className="w-full h-[320px] object-cover rounded-[15px] bg-[#EAF6E8]"
              />
              <div className="mt-4 text-2xl font-bold text-[#203B30] capitalize">
                {record.animal}
              </div>
              <div className="mt-2 text-base text-[#718078]">📅 {record.date_time}</div>

              <button
                type="button"
                onClick={() => setConfirmTarget(record)}
                className="mt-4 w-full py-2.5 rounded-xl bg-[#D32F2F] hover:bg-[#b71c1c] text-white font-semibold flex items-center justify-center gap-2 transition"
              >
                <Trash2 className="w-4 h-4" />
                Delete Image
              </button>
            </div>
          ))
        )}
      </div>

      {confirmTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="text-lg font-bold text-[#203B30]">Delete Image?</h3>
            <p className="mt-2 text-sm text-[#718078]">
              Are you sure you want to delete this image record from Firebase?
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#D32F2F] hover:bg-red-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
