import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { User, Mail, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import LottieAsset from '../components/LottieAsset';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Logout failed');
    }
  };

  const displayName = profile?.name || 'Loading..';
  const displayEmail = profile?.email || user?.email || 'Loading..';
  const displayPhone = profile?.phone || 'Loading..';
  const displayVillage = profile?.village || 'Not specified';

  return (
    <div className="km-bg flex-1 flex flex-col relative min-h-screen md:min-h-[820px]">
      <div className="relative z-10 flex items-center justify-between p-4">
        <BackButton to="/home" />
        <button
          type="button"
          onClick={handleLogout}
          className="bg-black text-white font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-gray-800 active:scale-95 transition shadow"
        >
          LOGOUT
        </button>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 pb-12">
        <LottieAsset name="person" className="w-40 h-40" />

        <h2 className="text-[25px] font-bold text-black mb-4 text-center">
          {displayName}
        </h2>

        <div className="w-full bg-white rounded-[20px] shadow-[0_8px_28px_rgba(0,0,0,0.09)] p-4">
          <ProfileRow icon={<User className="w-5 h-5 text-[#186022]" />} label="Name" value={displayName} />
          <div className="h-[2px] bg-[#E5E5E5] my-3 mx-2" />
          <ProfileRow icon={<Mail className="w-5 h-5 text-[#186022]" />} label="Email" value={displayEmail} />
          <div className="h-[2px] bg-[#E5E5E5] my-3 mx-2" />
          <ProfileRow icon={<Phone className="w-5 h-5 text-[#186022]" />} label="Phone" value={displayPhone} />
          <div className="h-[2px] bg-[#E5E5E5] my-3 mx-2" />
          <ProfileRow icon={<MapPin className="w-5 h-5 text-[#186022]" />} label="Village" value={displayVillage} />
        </div>
      </div>
    </div>
  );
}

function ProfileRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3.5 px-1 py-1">
      <div className="w-10 h-10 rounded-[15px] bg-[#E9FBEA] flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xs text-gray-600">{label}</div>
        <div className="text-lg font-bold text-black break-all">{value}</div>
      </div>
    </div>
  );
}
