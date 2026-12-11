import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BackButton({ to = '/home', className = '' }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => (to ? navigate(to) : navigate(-1))}
      aria-label="Go back"
      className={`inline-flex items-center justify-center w-11 h-9 rounded-[15px] bg-[#E9FBEA] text-[#186022] hover:bg-[#d5f5d8] active:scale-95 transition shadow-sm ${className}`}
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
  );
}
