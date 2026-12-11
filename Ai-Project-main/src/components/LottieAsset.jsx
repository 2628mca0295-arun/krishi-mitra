import { useEffect, useState } from 'react';
import Lottie from 'lottie-react';

const animationCache = new Map();

export default function LottieAsset({ name, className = '', loop = true, style }) {
  const [animationData, setAnimationData] = useState(() => animationCache.get(name) || null);

  useEffect(() => {
    let active = true;
    if (animationCache.has(name)) {
      setAnimationData(animationCache.get(name));
      return;
    }
    fetch(`/animations/${name}.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && active) {
          animationCache.set(name, data);
          setAnimationData(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [name]);

  if (!animationData) {
    return <div className={className} style={style} aria-hidden="true" />;
  }

  return <Lottie animationData={animationData} loop={loop} className={className} style={style} />;
}
