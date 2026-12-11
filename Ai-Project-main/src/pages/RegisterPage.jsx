import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, deleteUser } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { User, Phone, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { auth, database } from '../firebase';
import LottieAsset from '../components/LottieAsset';

const VILLAGES = ['Meru', 'Silwar', 'Muradnagar'];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [village, setVillage] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    const n = name.trim();
    const p = phone.trim();
    const em = email.trim();
    const pw = password.trim();
    const cpw = confirmPass.trim();

    if (!n || !p || !em || !pw || !cpw || !village) {
      toast.error('Plzz fill all input field..');
      return;
    }

    if (pw !== cpw) {
      toast.error('Password and confirm pass must be same');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, em, pw);
      try {
        await set(ref(database, `users/${cred.user.uid}`), {
          name: n,
          phone: p,
          email: em,
          village,
        });
        toast.success('Register successful..😊');
        navigate('/home', { replace: true });
      } catch (dbErr) {
        try {
          await deleteUser(cred.user);
        } catch {
          // ignore cleanup error
        }
        toast.error('Something went wrong 🥲');
      }
    } catch (err) {
      const code = err?.code || '';
      let message = 'Register Failed 🥲';
      if (code === 'auth/email-already-in-use') {
        message = 'Email already registered';
      } else if (code === 'auth/weak-password') {
        message = 'Password must be at least 6 characters';
      } else if (code === 'auth/invalid-email') {
        message = 'Invalid email format';
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="km-bg flex-1 flex flex-col px-6 py-5 relative min-h-screen md:min-h-[820px] overflow-y-auto overflow-x-hidden">
      <div className="pointer-events-none absolute -bottom-12 -right-10 w-56 h-56 opacity-60 rotate-[130deg] z-0">
        <LottieAsset name="leave" />
      </div>

      <div className="relative z-10 max-w-md w-full mx-auto flex flex-col pb-8">
        <div className="h-32 w-full flex items-center justify-center">
          <LottieAsset name="sign" className="h-32 w-full" />
        </div>

        <h1 className="text-[30px] font-extrabold text-black text-center -mt-1">Sign Up</h1>

        <form onSubmit={handleRegister} className="mt-4 space-y-3.5">
          <div className="animate-field-enter flex items-center gap-2.5 bg-white/90 border-2 border-[#42FF00] rounded-[10px] px-3 h-[48px]">
            <User className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="w-full bg-transparent outline-none text-base text-black placeholder:text-gray-500"
            />
          </div>

          <div
            className="animate-field-enter flex items-center gap-2.5 bg-white/90 border-2 border-[#42FF00] rounded-[10px] px-3 h-[48px]"
            style={{ animationDelay: '90ms' }}
          >
            <Phone className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="w-full bg-transparent outline-none text-base text-black placeholder:text-gray-500"
            />
          </div>

          <div
            className="animate-field-enter flex items-center gap-2.5 bg-white/90 border-2 border-[#42FF00] rounded-[10px] px-3 h-[48px]"
            style={{ animationDelay: '180ms' }}
          >
            <Mail className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full bg-transparent outline-none text-base text-black placeholder:text-gray-500"
            />
          </div>

          <div
            className="animate-field-enter flex items-center gap-2.5 bg-white/90 border-2 border-[#42FF00] rounded-[10px] px-3 h-[48px]"
            style={{ animationDelay: '270ms' }}
          >
            <Lock className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-transparent outline-none text-base text-black placeholder:text-gray-500"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="text-gray-600 p-1"
            >
              {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div
            className="animate-field-enter flex items-center gap-2.5 bg-white/90 border-2 border-[#42FF00] rounded-[10px] px-3 h-[48px]"
            style={{ animationDelay: '360ms' }}
          >
            <Lock className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <input
              type={showConfirmPass ? 'text' : 'password'}
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Confirm password"
              className="w-full bg-transparent outline-none text-base text-black placeholder:text-gray-500"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPass((v) => !v)}
              className="text-gray-600 p-1"
            >
              {showConfirmPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Village RadioGroup */}
          <div className="flex flex-wrap items-center gap-3 pt-1 px-1">
            <span className="text-sm font-semibold text-black">Village:</span>
            {VILLAGES.map((v) => (
              <label key={v} className="inline-flex items-center gap-1.5 cursor-pointer text-sm font-bold text-black">
                <input
                  type="radio"
                  name="village"
                  value={v}
                  checked={village === v}
                  onChange={() => setVillage(v)}
                  className="accent-[#2E7D32] w-4 h-4"
                />
                {v}
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[60px] rounded-[36px] km-gradient-btn shadow-lg relative flex items-center justify-center active:scale-[0.97] transition disabled:opacity-70 mt-2"
          >
            <span className="text-white text-[20px] font-bold">Create an account</span>
            <span className="absolute right-2.5 w-[46px] h-[46px] rounded-full bg-white flex items-center justify-center shadow">
              <ArrowRight className="w-6 h-6 text-[#00C853]" />
            </span>
          </button>
        </form>

        <div className="flex items-center justify-center gap-1.5 mt-4 text-sm font-bold">
          <span className="text-black">Already have an account?</span>
          <Link to="/login" className="text-[#1236FF] hover:underline">
            Login
          </Link>
        </div>

        {loading && (
          <div className="flex justify-center mt-2">
            <LottieAsset name="loading2" className="w-24 h-24" />
          </div>
        )}
      </div>
    </div>
  );
}
