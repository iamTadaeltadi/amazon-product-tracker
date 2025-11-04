import { useState, useCallback, useEffect } from 'react';

export function useCooldown() {
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});

  const setCooldown = useCallback((key: string, seconds: number) => {
    const expiryTime = Date.now() + seconds * 1000;
    setCooldowns((prev) => ({ ...prev, [key]: expiryTime }));

    const interval = setInterval(() => {
      setCooldowns((prev) => {
        if (!prev[key] || Date.now() >= prev[key]) {
          clearInterval(interval);
          const { [key]: _, ...rest } = prev;
          return rest;
        }
        return prev;
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const isOnCooldown = useCallback((key: string): boolean => {
    return cooldowns[key] ? Date.now() < cooldowns[key] : false;
  }, [cooldowns]);

  const getCooldownRemaining = useCallback((key: string): number => {
    if (!cooldowns[key]) return 0;
    return Math.max(0, Math.ceil((cooldowns[key] - Date.now()) / 1000));
  }, [cooldowns]);

  return { setCooldown, isOnCooldown, getCooldownRemaining };
}

