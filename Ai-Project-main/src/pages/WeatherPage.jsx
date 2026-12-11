import { useEffect, useMemo, useState } from 'react';
import { onValue, ref } from 'firebase/database';
import { MapPin, ChevronDown, Check, AlertTriangle, Info, CloudRain, Droplets, Wind } from 'lucide-react';
import toast from 'react-hot-toast';
import { database } from '../firebase';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';

const HEAVY_HOURLY_MM = 7.5;

const STAGE_STYLES = {
  none: {
    main: '#2E7D32',
    light: '#E8F5E9',
    bg: '#F4FAF2',
    title: 'No rain indicated',
    message: 'No precipitation indicated in the current and remaining forecast hours. Forecasts can change.',
  },
  light: {
    main: '#F9A825',
    light: '#FFF8E1',
    bg: '#FFFCF0',
    title: 'Light rain expected',
    message: 'Rain indicated in the selected period. Check conditions before field work.',
  },
  heavy: {
    main: '#C62828',
    light: '#FFEBEE',
    bg: '#FFF5F5',
    title: 'Heavy rain alert',
    message: 'Heavy rain indicated in the selected period. Check local alerts and field drainage.',
  },
  neutral: {
    main: '#5F6B66',
    light: '#FFFFFF',
    bg: '#FFFFFF',
    title: 'Weather not available yet',
    message: 'Loading weather settings…',
  },
};

function formatDateLabel(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export default function WeatherPage() {
  const { user } = useAuth();
  const [villageName, setVillageName] = useState(null);
  const [apiKey, setApiKey] = useState(null);
  const [statusMessage, setStatusMessage] = useState('Loading weather settings…');
  const [weatherData, setWeatherData] = useState(null);
  const [selectedDay, setSelectedDay] = useState(0);

  useEffect(() => {
    if (!user) {
      setWeatherData(null);
      setStatusMessage('Please sign in to load your village weather');
      return;
    }

    setStatusMessage('Loading village and weather settings…');

    const villageRef = ref(database, `users/${user.uid}/village`);
    const keyRef = ref(database, 'api/apiCode');

    const unsubVillage = onValue(
      villageRef,
      (snap) => {
        const val = typeof snap.val() === 'string' ? snap.val().trim() : '';
        if (!val) {
          setVillageName(null);
          setWeatherData(null);
          setStatusMessage('Village missing in your profile');
        } else {
          setVillageName(val);
        }
      },
      () => {
        setVillageName(null);
        setWeatherData(null);
        setStatusMessage('Unable to read your village; check Firebase read permissions');
      }
    );

    const unsubKey = onValue(
      keyRef,
      (snap) => {
        const val = typeof snap.val() === 'string' ? snap.val().trim() : '';
        if (!val) {
          setApiKey(null);
          setWeatherData(null);
          setStatusMessage('WeatherAPI key missing at api/apiCode');
        } else {
          setApiKey(val);
        }
      },
      () => {
        setApiKey(null);
        setWeatherData(null);
        setStatusMessage('Unable to read weather settings; check Firebase read permissions');
      }
    );

    return () => {
      unsubVillage();
      unsubKey();
    };
  }, [user]);

  useEffect(() => {
    if (!villageName || !apiKey) return;
    let cancelled = false;

    setStatusMessage(`Loading weather for ${villageName}…`);
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(
      apiKey
    )}&q=${encodeURIComponent(villageName)}&days=3&aqi=no&alerts=no`;

    fetch(url)
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            throw new Error('WeatherAPI access unavailable; check key, plan or quota');
          }
          if (res.status === 400) {
            throw new Error('WeatherAPI could not resolve this village');
          }
          throw new Error(`Weather service unavailable (${res.status})`);
        }
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        if (!json?.forecast?.forecastday?.length) {
          setWeatherData(null);
          setStatusMessage('Forecast unavailable for this village');
          return;
        }
        setWeatherData(json);
        setSelectedDay(0);
      })
      .catch((err) => {
        if (cancelled) return;
        setWeatherData(null);
        setStatusMessage(err?.message || 'Could not load weather; check your internet connection');
      });

    return () => {
      cancelled = true;
    };
  }, [villageName, apiKey]);

  const dayView = useMemo(() => {
    if (!weatherData) return null;
    const forecast = weatherData.forecast.forecastday[selectedDay];
    if (!forecast) return null;

    const isToday = selectedDay === 0;
    const condition = isToday ? weatherData.current.condition : forecast.day.condition;
    const currentHourKey = (weatherData.location.localtime || '').slice(0, 13);

    const visibleHours = isToday
      ? forecast.hour.filter((h) => (h.time || '').slice(0, 13) >= currentHourKey)
      : forecast.hour;

    const hourlyItems = visibleHours.map((hour, idx) => ({
      time:
        isToday && idx === 0 && (hour.time || '').slice(0, 13) === currentHourKey
          ? 'Now'
          : (hour.time || '').split(' ').pop(),
      temp: Math.round(hour.temp_c),
      rain: hour.chance_of_rain,
      night: hour.is_day === 0,
    }));

    const upcomingPeak = visibleHours.reduce((max, h) => Math.max(max, h.precip_mm || 0), 0);
    const peak = isToday
      ? Math.max(weatherData.current.precip_mm || 0, upcomingPeak)
      : upcomingPeak;

    const status =
      peak >= HEAVY_HOURLY_MM ? 'heavy' : peak > 0 ? 'light' : 'none';

    const iconUrl = condition?.icon?.startsWith('//')
      ? `https:${condition.icon}`
      : condition?.icon || '/images/sun.png';

    return {
      locationLabel: [weatherData.location.name, weatherData.location.region]
        .filter(Boolean)
        .join(', '),
      dateLabel: formatDateLabel(forecast.date),
      temp: Math.round(isToday ? weatherData.current.temp_c : forecast.day.avgtemp_c),
      conditionText: condition?.text || '—',
      iconUrl,
      feelsLike: isToday
        ? `Feels like ${Math.round(weatherData.current.feelslike_c)}°`
        : `Daily average ${Math.round(forecast.day.avgtemp_c)}°`,
      highLow: `↑ ${Math.round(forecast.day.maxtemp_c)}°    ↓ ${Math.round(
        forecast.day.mintemp_c
      )}°`,
      rainChance: `${forecast.day.daily_chance_of_rain}%`,
      expectedRain: `${Number(forecast.day.totalprecip_mm || 0).toFixed(1)} mm`,
      wind: `${Number(
        isToday ? weatherData.current.wind_kph : forecast.day.maxwind_kph || 0
      ).toFixed(1)} km/h`,
      hourlyItems,
      status,
      dayCount: weatherData.forecast.forecastday.length,
    };
  }, [weatherData, selectedDay]);

  const stage = dayView ? STAGE_STYLES[dayView.status] : STAGE_STYLES.neutral;

  const handleSelectDay = (idx) => {
    if (!weatherData) return;
    if (!weatherData.forecast.forecastday[idx]) {
      toast("This day's forecast is unavailable");
      return;
    }
    setSelectedDay(idx);
  };

  return (
    <div
      className="flex-1 flex flex-col min-h-screen md:min-h-[820px] transition-colors duration-300"
      style={{ backgroundColor: stage.bg }}
    >
      <div className="px-5 pt-4">
        <BackButton to="/home" />
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-8 pt-3">
        {/* Header */}
        <div className="flex items-center gap-2.5">
          <img src="/images/logo.png" alt="Krishi Mitra" className="w-11 h-11 object-contain" />
          <div>
            <h1 className="text-2xl font-bold text-[#0F2A1D] leading-tight">Krishi Mitra</h1>
            <p className="text-xs text-[#5F6B66]">Better Weather • Healthier Crops</p>
          </div>
        </div>

        {/* Location */}
        <div className="mt-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 shrink-0" style={{ color: stage.main }} />
          <span className="text-[17px] font-bold text-[#0F2A1D]">
            {dayView ? dayView.locationLabel : statusMessage}
          </span>
          <ChevronDown className="w-4 h-4 text-[#5F6B66]" />
        </div>

        {/* Day Tabs */}
        <div className="mt-4 h-12 bg-[#ECEFEA] rounded-3xl p-1 grid grid-cols-3 gap-1">
          {['Today', 'Tomorrow', 'Day after'].map((label, idx) => {
            const active = dayView && selectedDay === idx;
            const enabled = dayView ? idx < dayView.dayCount : false;
            const textColor = active
              ? dayView.status === 'light'
                ? '#0F2A1D'
                : '#FFFFFF'
              : '#0F2A1D';
            return (
              <button
                key={label}
                type="button"
                disabled={!enabled}
                onClick={() => handleSelectDay(idx)}
                style={
                  active
                    ? { backgroundColor: stage.main, color: textColor }
                    : { color: enabled ? '#0F2A1D' : '#5F6B66' }
                }
                className="rounded-3xl text-sm font-bold transition disabled:opacity-60"
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Date */}
        <p className="mt-3 text-[15px] text-[#5F6B66]">
          {dayView ? dayView.dateLabel : '—'}
        </p>

        {/* Main Weather Card */}
        <div className="mt-2.5 bg-white rounded-[20px] p-5 border border-[#E3E8E1] shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-[54px] font-bold text-[#0F2A1D] leading-none">
              {dayView ? `${dayView.temp}°` : '—'}
            </span>
            {dayView && (
              <img
                src={dayView.iconUrl}
                alt={dayView.conditionText}
                className="w-16 h-16 object-contain"
              />
            )}
          </div>
          <div className="mt-2 text-xl font-bold text-[#0F2A1D]">
            {dayView ? dayView.conditionText : 'Weather unavailable'}
          </div>
          <div className="text-[15px] text-[#5F6B66]">
            {dayView ? dayView.feelsLike : '—'}
          </div>
          <div className="mt-1.5 text-[15px] font-semibold text-[#0F2A1D]">
            {dayView ? dayView.highLow : '—'}
          </div>
        </div>

        {/* Hourly Forecast Strip */}
        {dayView && dayView.hourlyItems.length > 0 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {dayView.hourlyItems.map((item, idx) => (
              <div
                key={`${item.time}-${idx}`}
                style={
                  idx === 0
                    ? { backgroundColor: stage.light, borderColor: stage.main, borderWidth: 2 }
                    : { backgroundColor: '#FFFFFF', borderColor: '#E3E8E1', borderWidth: 1 }
                }
                className="w-[68px] shrink-0 rounded-[20px] py-3 flex flex-col items-center"
              >
                <span className="text-[13px] font-bold text-[#0F2A1D]">{item.time}</span>
                <img
                  src={item.night ? '/images/ic_moon.png' : '/images/sun.png'}
                  alt={item.night ? 'Night' : 'Day'}
                  className="w-9 h-9 mt-2 object-contain"
                />
                <span className="mt-1.5 text-[17px] font-semibold text-[#0F2A1D]">
                  {item.temp}°
                </span>
                <span className="mt-1 text-xs text-[#1E88E5] font-medium">
                  💧 {item.rain}%
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Field Advisory Card */}
        <div
          className="mt-4 rounded-2xl p-4 border transition-colors"
          style={{
            backgroundColor: stage.light,
            borderColor: dayView ? stage.main : '#E3E8E1',
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white"
              style={{ backgroundColor: stage.main }}
            >
              {!dayView ? (
                <Info className="w-5 h-5" />
              ) : dayView.status === 'none' ? (
                <Check className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>

            <div className="flex-1">
              <span
                className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full bg-white"
                style={{ color: stage.main }}
              >
                FIELD ADVISORY
              </span>
              <h3 className="mt-2 text-lg font-bold" style={{ color: stage.main }}>
                {stage.title}
              </h3>
              <p className="mt-1 text-sm text-[#5F6B66]">
                {dayView ? stage.message : statusMessage}
              </p>
            </div>
          </div>

          {/* Stats Row */}
          <div className="mt-3.5 bg-white rounded-[16px] p-3 grid grid-cols-3 gap-2 border border-[#E3E8E1]">
            <StatItem
              icon={<CloudRain className="w-4 h-4 text-[#2E7D32]" />}
              label="Rain chance"
              value={dayView ? dayView.rainChance : '—'}
            />
            <StatItem
              icon={<Droplets className="w-4 h-4 text-[#1E88E5]" />}
              label="Expected rain"
              value={dayView ? dayView.expectedRain : '—'}
            />
            <StatItem
              icon={<Wind className="w-4 h-4 text-[#5F6B66]" />}
              label="Wind"
              value={dayView ? dayView.wind : '—'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatItem({ icon, label, value }) {
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      <div className="shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="text-[11px] text-[#5F6B66] truncate">{label}</div>
        <div className="text-sm font-bold text-[#0F2A1D] truncate">{value}</div>
      </div>
    </div>
  );
}
