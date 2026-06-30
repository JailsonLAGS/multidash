import { useState, useEffect } from 'react';
import { useUserStore } from '../features/store/userStore';

export const usePixelShift = () => {
  const viewMode = useUserStore((state) => state.viewMode);
  const enabled = useUserStore((state) => state.pixelShiftEnabled);
  const intervalMs = useUserStore((state) => state.pixelShiftInterval);
  const maxShift = useUserStore((state) => state.pixelShiftMaxShift);
  const [shift, setShift] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled || viewMode !== 'SLEEP') {
      setShift({ x: 0, y: 0 });
      return;
    }

    const triggerShift = () => {
      // Valor aleatório entre -maxShift e +maxShift
      const x = Math.floor(Math.random() * (maxShift * 2 + 1)) - maxShift;
      const y = Math.floor(Math.random() * (maxShift * 2 + 1)) - maxShift;
      setShift({ x, y });
    };

    // Executa uma vez inicialmente
    triggerShift();

    const interval = setInterval(triggerShift, intervalMs);
    return () => clearInterval(interval);
  }, [viewMode, enabled, intervalMs, maxShift]);

  return shift;
};
