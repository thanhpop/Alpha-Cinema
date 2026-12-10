import { useEffect, useRef, useState } from "react";

export const formatCountdown = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const useCountdown = (
  expireAt: string | null,
  serverOffset: number,
  onExpire: () => void,
) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!expireAt) return;

    const tick = () => {
      const now = Date.now() + serverOffset;
      const diff = Math.floor((new Date(expireAt).getTime() - now) / 1000);

      if (diff <= 0) {
        setTimeLeft(0);
        clearInterval(interval);
        onExpireRef.current();
        return;
      }
      setTimeLeft(diff);
    };

    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expireAt, serverOffset]);

  return timeLeft;
};
