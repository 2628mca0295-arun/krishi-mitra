import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { auth } from '../firebase';
import LottieAsset from '../components/LottieAsset';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPass = password.trim();
    if (!trimmedEmail || !trimmedPass) {
      toast.error('Plzz fill all input field..');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, trimmedPass);
      toast.success('Login successful..😄');
      navigate('/home', { replace: true });
    } catch (err) {
      const code = err?.code || '';
      let message = 'Something went wrong..';
      if (code === 'auth/user-not-found') {
        message = 'User not Found!';
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/invalid-email' ||
        code === 'auth/wrong-password'
      ) {
        message = 'Invalid Email or Password!';
      } else if (code === 'auth/too-many-requests') {
        message = 'To many attempts Try again after some time!';
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="km-bg flex-1 flex flex-col justify-between px-7 py-8 relative min-h-screen md:min-h-[820px] overflow-hidden">
      {/* Decorative corner leaves */}
      <div className="pointer-events-none absolute -bottom-10 -right-10 w-56 h-56 opacity-60 rotate-[130deg] z-0">
        <LottieAsset name="leave" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col justify-center max-w-md w-full mx-auto">
        <div className="h-36 w-full flex items-center justify-center">
          <LottieAsset name="welcome" className="h-36 w-full" />
        </div>

        <h1 className="text-[38px] font-extrabold text-black mt-3 ml-2">Login</h1>

        <form onSubmit={handleLogin} className="mt-7 space-y-5">
          <div className="animate-field-enter flex items-center gap-2.5 bg-white/90 border-2 border-[#42FF00] rounded-[10px] px-3 h-[52px]">
            <Mail className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full bg-transparent outline-none text-lg text-black placeholder:text-gray-500"
              autoComplete="email"
            />
          </div>

          <div
            className="animate-field-enter flex items-center gap-2.5 bg-white/90 border-2 border-[#42FF00] rounded-[10px] px-3 h-[52px]"
            style={{ animationDelay: '110ms' }}
          >
            <Lock className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-transparent outline-none text-lg text-black placeholder:text-gray-500"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="text-gray-600 hover:text-black p-1"
              aria-label={showPass ? 'Hide password' : 'Show password'}
            >
              {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[62px] rounded-[36px] km-gradient-btn shadow-lg relative flex items-center justify-center active:scale-[0.97] transition disabled:opacity-70"
          >
            <span className="text-white text-[22px] font-bold">Login</span>
            <span className="absolute right-2.5 w-[48px] h-[48px] rounded-full bg-white flex items-center justify-center shadow">
              <ArrowRight className="w-6 h-6 text-[#00C853]" />
            </span>
          </button>
        </form>

        <div className="flex items-center justify-center gap-1.5 mt-6 text-sm font-bold">
          <span className="text-black">Don&apos;t have an account?</span>
          <Link to="/register" className="text-[#1236FF] hover:underline">
            Sign Up
          </Link>
        </div>

        {loading && (
          <div className="flex justify-center mt-4">
            <LottieAsset name="loading2" className="w-24 h-24" />
          </div>
        )}
      </div>
    </div>
  );
}
