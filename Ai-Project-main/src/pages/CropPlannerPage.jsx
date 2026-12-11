import { useEffect, useState } from 'react';
import { ref, get } from 'firebase/database';
import { database } from '../firebase';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';

const MONTHS = [
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December',
];

export default function CropPlannerPage() {
  const { user, profile } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[0]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userName = profile?.name || (user ? 'Farmer' : 'Farmer');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    get(ref(database, `cropPlanner/${selectedMonth}/crops`))
      .then((snapshot) => {
        if (!active) return;
        const list = [];
        snapshot.forEach((child) => {
          const val = child.val();
          if (val) {
            list.push({
              id: child.key,
              name: val.name || '',
              harvestTime: val.harvestTime || '',
            });
          }
        });
        setCrops(list);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Failed to load crops');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedMonth]);

  return (
    <div className="flex-1 flex flex-col bg-[#F4FAF3] min-h-screen md:min-h-[820px] p-5">
      <div className="flex items-center gap-3">
        <BackButton to="/home" />
        <h1 className="text-[26px] font-bold text-[#1B5E20] leading-tight">
          Hello, {userName} 👋
        </h1>
      </div>

      <p className="mt-1.5 text-sm text-[#6B7A6C]">
        Plan your crops and harvest better 🌾
      </p>

      {/* Green Info Card */}
      <div className="mt-6 bg-[#2E7D32] rounded-[22px] p-[18px] text-white shadow-md">
        <h2 className="text-[19px] font-bold">🌱 Smart Crop Planner</h2>
        <p className="mt-1.5 text-[13px] text-[#E8F5E9]">
          Select a month to explore suitable crops and estimated harvest time.
        </p>
      </div>

      {/* Select Month */}
      <label
        htmlFor="month-select"
        className="mt-6 text-lg font-bold text-[#1B4332]"
      >
        Select Month
      </label>

      <div className="mt-2.5 h-[58px] bg-white border border-[#B7D8B9] rounded-[16px] px-3 flex items-center gap-2.5 shadow-sm">
        <span className="text-xl" aria-hidden="true">📅</span>
        <select
          id="month-select"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="flex-1 h-full bg-transparent outline-none text-base font-semibold text-[#1B4332] cursor-pointer"
        >
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Recommended Crops Header */}
      <div className="mt-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-[#1B5E20]">Recommended Crops 🌾</h3>
        <span className="text-xs font-bold text-[#388E3C] bg-[#E8F5E9] px-2.5 py-1 rounded-full">
          Live Data
        </span>
      </div>

      {/* Crops List */}
      <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pb-4">
        {loading ? (
          <div className="py-12 text-center text-sm text-[#6B7A6C]">
            Loading crops for {selectedMonth}...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-red-600">{error}</div>
        ) : crops.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#6B7A6C] bg-white rounded-2xl border border-[#e3e8e1] p-6">
            No crops listed for {selectedMonth} yet.
          </div>
        ) : (
          crops.map((crop) => (
            <div
              key={crop.id}
              className="bg-white rounded-xl h-[60px] px-4 flex items-center justify-between shadow-sm border border-[#e9efe8]"
            >
              <span className="text-base font-bold text-[#1B4332]">
                🌾 {crop.name}
              </span>
              <span className="text-[13px] text-[#666666] font-medium">
                Harvest → {crop.harvestTime}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
