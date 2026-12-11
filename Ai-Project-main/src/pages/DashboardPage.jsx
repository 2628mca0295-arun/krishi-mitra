import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import LottieAsset from '../components/LottieAsset';

const DASHBOARD_CARDS = [
  {
    id: 'live',
    title: 'LIVE',
    route: '/live',
    lottie: 'robot',
  },
  {
    id: 'crop',
    title: 'Crops',
    route: '/crop-planner',
    lottie: 'crop',
  },
  {
    id: 'sell',
    title: 'Sell',
    route: '/sell-crop',
    lottie: 'shop',
  },
  {
    id: 'weather',
    title: 'Weather',
    route: '/weather',
    image: '/images/sun.png',
  },
  {
    id: 'items',
    title: 'Market',
    route: '/market',
    image: '/images/market.png',
  },
  {
    id: 'animal',
    title: 'Animals',
    route: '/animals',
    image: '/images/cow.png',
  },
  {
    id: 'profile2',
    title: 'Profile',
    route: '/profile',
    lottie: 'profile',
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [chatbotOpen, setChatbotOpen] = useState(false);

  return (
    <div className="km-bg flex-1 flex flex-col relative min-h-screen md:min-h-[820px] overflow-hidden">
      {/* Corner decorative leaves matching activity_main.xml */}
      <div className="pointer-events-none absolute -bottom-6 -right-8 w-44 h-44 rotate-[130deg] opacity-85 z-0">
        <LottieAsset name="leave" />
      </div>
      <div className="pointer-events-none absolute -bottom-6 -left-8 w-44 h-44 -rotate-[145deg] opacity-85 z-0">
        <LottieAsset name="leave" />
      </div>

      {/* Top Header Card */}
      <header className="relative z-10 m-2.5 px-4 py-2 bg-white border border-[#E3E8E1] rounded-[20px] shadow-sm flex items-center justify-between">
        <h1 className="font-akaya text-[30px] font-bold text-black ml-1 leading-tight">
          Krishi Mitra
        </h1>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          aria-label="Open Profile"
          className="w-20 h-14 flex items-center justify-center hover:scale-105 transition"
        >
          <LottieAsset name="profile" className="w-20 h-16" />
        </button>
      </header>

      {/* Scrollable Dashboard Cards */}
      <main className="relative z-10 flex-1 overflow-y-auto px-4 pt-2 pb-24 space-y-3.5">
        {DASHBOARD_CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => navigate(card.route)}
            className="w-full h-[136px] bg-white rounded-[22px] shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_24px_rgba(35,122,69,0.16)] active:scale-[0.985] transition flex items-center px-3 text-left group"
          >
            <div className="w-[125px] h-full flex items-center justify-center shrink-0 p-1">
              {card.lottie ? (
                <LottieAsset name={card.lottie} className="w-full h-full" />
              ) : (
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-[104px] h-[104px] object-contain"
                />
              )}
            </div>

            <span className="flex-1 text-[24px] font-bold text-black pl-3">
              {card.title}
            </span>

            <span className="w-9 h-9 rounded-full bg-[#46FF12] flex items-center justify-center mr-1.5 shadow-sm group-hover:translate-x-0.5 transition">
              <ArrowRight className="w-5 h-5 text-black" />
            </span>
          </button>
        ))}
      </main>

      {/* Floating Farmer Helper Chatbot Overlay */}
      {chatbotOpen && (
        <div className="fixed md:absolute bottom-24 left-3 right-3 md:left-3 md:right-auto md:w-[350px] h-[470px] bg-white rounded-[20px] border border-[#E3E8E1] shadow-2xl z-30 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#EAF5E9] border-b border-[#d5ebd4]">
            <div className="flex items-center gap-2">
              <img src="/images/bot.png" alt="Farmer Helper" className="w-7 h-7 object-contain" />
              <span className="font-bold text-sm text-[#1B5E20]">Farmer Helper AI</span>
            </div>
            <button
              type="button"
              onClick={() => setChatbotOpen(false)}
              className="p-1 rounded-full hover:bg-white/70 text-[#1B5E20]"
              aria-label="Close chatbot"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <iframe
            src="/farmer_helper.html"
            title="Farmer Helper Chatbot"
            className="w-full flex-1 border-0 bg-white"
          />
        </div>
      )}

      {/* Floating Animated Chatbot Button */}
      <button
        type="button"
        onClick={() => setChatbotOpen((v) => !v)}
        aria-label="Open Farmer Helper chatbot"
        className="fixed md:absolute bottom-3 right-3 w-24 h-24 z-30 animate-bot-float hover:scale-105 active:scale-95 transition"
      >
        <img
          src="/images/bot.png"
          alt="Farmer Helper Bot"
          className="w-full h-full object-contain drop-shadow-lg"
        />
      </button>
    </div>
  );
}
