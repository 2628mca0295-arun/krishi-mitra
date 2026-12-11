import { useEffect, useMemo, useState } from 'react';
import { get, onValue, ref, remove, update } from 'firebase/database';
import {
  Search,
  X,
  MapPin,
  Phone,
  Edit2,
  Trash2,
  Home,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { database } from '../firebase';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';

const FILTERS = ['All', 'Potato', 'Tomato', 'Wheat', 'Corn'];

export default function MarketPage() {
  const { user } = useAuth();
  const currentFarmerId = user?.uid || null;

  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [selectedSection, setSelectedSection] = useState('All Items');

  const [selectedCrop, setSelectedCrop] = useState(null);
  const [editingCrop, setEditingCrop] = useState(null);
  const [deletingCrop, setDeletingCrop] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const cropsRef = ref(database, 'crops');
    const unsub = onValue(
      cropsRef,
      (snapshot) => {
        const loaded = [];
        snapshot.forEach((child) => {
          const val = child.val();
          if (!val) return;
          const id = val.cropId || child.key;
          if (!id) return;
          loaded.push({
            dbKey: child.key,
            cropId: id,
            cropName: val.cropName || '',
            description: val.description || '',
            farmerId: val.farmerId || '',
            imageUrl: val.imageUrl || '',
            location: val.location || '',
            phone: val.phone || '',
            pricePerKg: Number(val.pricePerKg || 0),
            quantity: Number(val.quantity || 0),
            timestamp: Number(val.timestamp || 0),
          });
        });
        loaded.sort((a, b) => b.timestamp - a.timestamp);
        setCrops(loaded);
        setLoading(false);
        setError(false);
      },
      () => {
        setLoading(false);
        setError(true);
      }
    );

    return () => unsub();
  }, []);

  const filteredCrops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crops.filter((crop) => {
      const matchesSearch =
        !q ||
        crop.cropName.toLowerCase().includes(q) ||
        crop.location.toLowerCase().includes(q) ||
        crop.description.toLowerCase().includes(q);

      const matchesFilter =
        selectedFilter === 'All' ||
        crop.cropName.toLowerCase() === selectedFilter.toLowerCase();

      const matchesSection =
        selectedSection === 'All Items' ||
        (currentFarmerId && crop.farmerId === currentFarmerId);

      return matchesSearch && matchesFilter && matchesSection;
    });
  }, [crops, search, selectedFilter, selectedSection, currentFarmerId]);

  const handleUpdateCrop = async (form) => {
    if (!currentFarmerId || !editingCrop) {
      toast.error('Please login first');
      return;
    }
    if (editingCrop.farmerId !== currentFarmerId) {
      toast.error('You cannot edit this crop');
      return;
    }
    const numericPrice = parseFloat(String(form.price).trim());
    const numericQuantity = parseFloat(String(form.quantity).trim());
    if (
      !form.name.trim() ||
      Number.isNaN(numericPrice) ||
      Number.isNaN(numericQuantity) ||
      numericPrice < 0
    ) {
      toast.error('Enter a valid crop name and price');
      return;
    }

    setSaving(true);
    try {
      await update(ref(database, `crops/${editingCrop.dbKey}`), {
        cropName: form.name.trim(),
        pricePerKg: numericPrice,
        quantity: numericQuantity,
        description: form.description.trim(),
        location: form.location.trim(),
        phone: form.phone.trim(),
        imageUrl: form.imageUrl.trim(),
      });
      toast.success('Crop updated successfully');
      setEditingCrop(null);
    } catch (err) {
      toast.error(`Update failed: ${err?.message || 'Try again'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCrop = async () => {
    if (!deletingCrop) return;
    if (!currentFarmerId || deletingCrop.farmerId !== currentFarmerId) {
      toast.error('You cannot delete this crop');
      return;
    }
    setDeleting(true);
    try {
      const snap = await get(ref(database, `crops/${deletingCrop.dbKey}/farmerId`));
      if (snap.val() !== currentFarmerId) {
        toast.error('You cannot delete this crop');
        setDeleting(false);
        setDeletingCrop(null);
        return;
      }
      await remove(ref(database, `crops/${deletingCrop.dbKey}`));
      if (selectedCrop?.cropId === deletingCrop.cropId) {
        setSelectedCrop(null);
      }
      toast.success('Crop deleted successfully');
      setDeletingCrop(null);
    } catch (err) {
      toast.error(`Delete failed: ${err?.message || 'Try again'}`);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F5F8F2] min-h-screen md:min-h-[820px] relative">
      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-24">
        <BackButton to="/home" />

        {/* Header */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold tracking-[2px] text-[#237A45]">
              FRESH FROM FARMS
            </div>
            <h1 className="mt-1 text-[29px] leading-tight font-extrabold text-[#203329]">
              {selectedSection === 'All Items' ? 'Explore Crops' : 'My Listed Crops'}
            </h1>
            <p className="mt-1 text-[13px] text-[#78877C]">
              {selectedSection === 'All Items'
                ? 'Find fresh produce from local farmers'
                : 'Manage your crop listings'}
            </p>
          </div>
          <div className="w-[52px] h-[52px] rounded-[18px] bg-[#EAF5E9] flex items-center justify-center text-2xl shrink-0">
            🌾
          </div>
        </div>

        {/* Search */}
        <div className="mt-5 bg-white rounded-[18px] px-4 py-3.5 flex items-center gap-2.5 shadow-sm">
          <Search className="w-5 h-5 text-[#237A45] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crops or location..."
            className="flex-1 bg-transparent outline-none text-sm text-[#203329] placeholder:text-[#78877C]"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
              <X className="w-5 h-5 text-[#78877C]" />
            </button>
          )}
        </div>

        {/* Section info + LIVE */}
        <div className="mt-5 flex items-center justify-between">
          <div>
            <h2 className="text-[19px] font-bold text-[#203329]">
              {selectedSection === 'All Items' ? 'Available produce' : 'Your produce'}
            </h2>
            <p className="text-xs text-[#78877C]">{filteredCrops.length} crops available</p>
          </div>
          <span className="rounded-full bg-[#EAF5E9] text-[#237A45] text-[10px] font-bold tracking-wider px-3 py-1.5">
            LIVE
          </span>
        </div>

        {/* Filter Chips */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
          {FILTERS.map((filter) => {
            const active = selectedFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setSelectedFilter(filter)}
                className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition ${
                  active
                    ? 'bg-[#237A45] text-white'
                    : 'bg-white text-[#203329] hover:bg-[#EAF5E9]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* List */}
        <div className="mt-2 space-y-4">
          {loading ? (
            <div className="py-16 flex justify-center">
              <div className="w-8 h-8 border-4 border-[#237A45] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <EmptyState
              title="Couldn't load crops"
              subtitle="Check internet and Firebase permissions."
            />
          ) : filteredCrops.length === 0 ? (
            <EmptyState
              title={
                selectedSection === 'My Listed' ? 'No crops listed by you' : 'No crops found'
              }
              subtitle={
                selectedSection === 'My Listed'
                  ? 'Your listings will appear here.'
                  : 'Try another search or filter.'
              }
            />
          ) : (
            filteredCrops.map((crop) => {
              const isMine = Boolean(currentFarmerId && crop.farmerId === currentFarmerId);
              return (
                <div
                  key={crop.cropId}
                  onClick={() => setSelectedCrop(crop)}
                  className="bg-white rounded-[24px] overflow-hidden shadow-md cursor-pointer hover:shadow-lg transition"
                >
                  <div className="relative h-[175px] w-full bg-[#EAF5E9]">
                    <img
                      src={crop.imageUrl || '/images/market.png'}
                      alt={crop.cropName}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-white/95 text-[#237A45] text-[10px] font-bold px-3 py-1.5 rounded-full">
                      🌱 FARM FRESH
                    </span>
                    <span className="absolute bottom-3 right-3 bg-[#237A45] text-white font-extrabold text-[17px] px-3.5 py-2 rounded-[15px]">
                      ₹{crop.pricePerKg}/kg
                    </span>
                  </div>

                  <div className="p-4">
                    <h3 className="text-2xl font-bold text-[#203329]">
                      {crop.cropName || 'Unnamed crop'}
                    </h3>
                    <div className="mt-1 text-xl font-bold text-[#203329]">
                      Available: {Math.trunc(crop.quantity)}kg
                    </div>
                    <p className="mt-1 text-[13px] text-[#78877C] line-clamp-2">
                      {crop.description || 'Fresh produce from a local farmer'}
                    </p>

                    <div className="mt-3.5 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#237A45] shrink-0" />
                      <span className="text-xs text-[#78877C] flex-1 truncate">
                        {crop.location || 'Location not specified'}
                      </span>
                      <a
                        href={crop.phone ? `tel:${crop.phone}` : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (crop.phone) {
                            toast.success(`Farmer Phone: ${crop.phone}`);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[13px] text-xs font-semibold text-white bg-[#237A45] hover:bg-[#1c6237] ${
                          !crop.phone ? 'opacity-50 pointer-events-none' : ''
                        }`}
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Contact
                      </a>
                    </div>

                    {isMine && (
                      <div
                        className="mt-3.5 grid grid-cols-2 gap-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingCrop(crop)}
                          className="py-2 rounded-xl border border-[#237A45]/40 text-[#237A45] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#EAF5E9]"
                        >
                          <Edit2 className="w-4 h-4" />
                          Edit / Update
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCrop(crop)}
                          className="py-2 rounded-xl border border-red-300 text-[#C62828] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <nav className="sticky bottom-0 z-20 bg-white border-t border-gray-200 grid grid-cols-2 py-2">
        <button
          type="button"
          onClick={() => setSelectedSection('All Items')}
          className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${
            selectedSection === 'All Items' ? 'text-[#237A45]' : 'text-[#78877C]'
          }`}
        >
          <Home className="w-5 h-5" />
          All Items
        </button>
        <button
          type="button"
          onClick={() => setSelectedSection('My Listed')}
          className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${
            selectedSection === 'My Listed' ? 'text-[#237A45]' : 'text-[#78877C]'
          }`}
        >
          <User className="w-5 h-5" />
          My Listed
        </button>
      </nav>

      {/* Crop Details Modal */}
      {selectedCrop && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5"
          onClick={() => setSelectedCrop(null)}
        >
          <div
            className="bg-white rounded-[26px] max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedCrop.imageUrl || '/images/market.png'}
              alt={selectedCrop.cropName}
              className="w-full h-52 object-cover bg-[#EAF5E9]"
            />
            <div className="p-5">
              <h3 className="text-2xl font-bold text-[#203329]">{selectedCrop.cropName}</h3>
              <div className="mt-1.5 text-2xl font-bold text-[#237A45]">
                ₹{selectedCrop.pricePerKg} per kg
              </div>
              <div className="mt-1 text-xl font-bold text-[#237A45]">
                {Math.trunc(selectedCrop.quantity)} kg
              </div>
              <p className="mt-3 text-sm text-[#78877C]">
                {selectedCrop.description || 'No description available.'}
              </p>
              <p className="mt-3 text-sm text-[#203329]">📍 {selectedCrop.location}</p>
              {selectedCrop.phone && (
                <p className="mt-1 text-sm text-[#203329]">📞 {selectedCrop.phone}</p>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedCrop(null)}
                  className="py-2.5 rounded-xl border border-gray-300 font-semibold text-[#203329]"
                >
                  Close
                </button>
                <a
                  href={selectedCrop.phone ? `tel:${selectedCrop.phone}` : undefined}
                  onClick={() => selectedCrop.phone && toast.success(`Calling ${selectedCrop.phone}`)}
                  className="py-2.5 rounded-xl bg-[#237A45] text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-4 h-4" />
                  Contact
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Crop Modal */}
      {editingCrop && (
        <EditCropModal
          crop={editingCrop}
          saving={saving}
          onClose={() => !saving && setEditingCrop(null)}
          onSave={handleUpdateCrop}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingCrop && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="text-lg font-bold text-[#203329]">Delete crop listing?</h3>
            <p className="mt-2 text-sm text-[#78877C]">
              Are you sure you want to delete {deletingCrop.cropName}? This action cannot be
              undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingCrop(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteCrop}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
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

function EmptyState({ title, subtitle }) {
  return (
    <div className="py-12 text-center">
      <div className="text-4xl">🌱</div>
      <h3 className="mt-3 text-lg font-bold text-[#203329]">{title}</h3>
      <p className="mt-1 text-[13px] text-[#78877C]">{subtitle}</p>
    </div>
  );
}

function EditCropModal({ crop, saving, onClose, onSave }) {
  const [name, setName] = useState(crop.cropName);
  const [price, setPrice] = useState(String(crop.pricePerKg));
  const [quantity, setQuantity] = useState(String(crop.quantity));
  const [description, setDescription] = useState(crop.description);
  const [location, setLocation] = useState(crop.location);
  const [phone, setPhone] = useState(crop.phone);
  const [imageUrl, setImageUrl] = useState(crop.imageUrl);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
      <div className="bg-white rounded-[24px] max-w-md w-full p-5 max-h-[85vh] flex flex-col shadow-2xl">
        <h3 className="text-[22px] font-bold text-[#203329]">Update Crop</h3>
        <div className="mt-3 space-y-2.5 overflow-y-auto pr-1 flex-1">
          <ModalInput label="Crop name" value={name} onChange={setName} />
          <ModalInput label="Price per kg (₹)" value={price} onChange={setPrice} />
          <ModalInput label="Quantity (kg)" value={quantity} onChange={setQuantity} />
          <ModalInput label="Description" value={description} onChange={setDescription} multiline />
          <ModalInput label="Location" value={location} onChange={setLocation} />
          <ModalInput label="Phone number" value={phone} onChange={setPhone} />
          <ModalInput label="Image URL" value={imageUrl} onChange={setImageUrl} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="py-2.5 rounded-xl border border-gray-300 font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              onSave({ name, price, quantity, description, location, phone, imageUrl })
            }
            className="py-2.5 rounded-xl bg-[#237A45] text-white font-semibold"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalInput({ label, value, onChange, multiline = false }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#78877C] mb-1">{label}</label>
      {multiline ? (
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#237A45]"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#237A45]"
        />
      )}
    </div>
  );
}
