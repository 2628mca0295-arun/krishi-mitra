import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SplashPage() {
  const navigate = useNavigate();
  const { user, authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    const timer = setTimeout(() => {
      if (user) {
        navigate('/home', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }, 2400);
    return () => clearTimeout(timer);
  }, [authLoading, user, navigate]);

  return (
    <div
      onClick={() => !authLoading && navigate(user ? '/home' : '/login', { replace: true })}
      className="km-bg flex-1 flex flex-col items-center justify-center p-6 cursor-pointer select-none min-h-screen md:min-h-[820px]"
    >
      <div className="relative z-10 flex flex-col items-center text-center">
        <img
          src="/images/logo.png"
          alt="Krishi Mitra Logo"
          className="w-44 h-44 object-contain animate-splash-logo"
        />
        <h1 className="mt-3 text-[28px] font-extrabold text-black tracking-tight animate-splash-name">
          Krishi Mitra
        </h1>
        <p className="mt-2 text-sm text-black/85 font-medium animate-splash-tagline">
          Empowering Farmers, Growing Tomorrow
        </p>
      </div>
    </div>
  );
}
