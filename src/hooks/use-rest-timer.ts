import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { playRestAlarm } from '@/services/rest-alarm';

type UseRestTimerOptions = {
  onComplete: () => void;
};

function getRemainingSeconds(endTimestamp: number): number {
  const diffMs = endTimestamp - Date.now();
  return Math.max(0, Math.ceil(diffMs / 1000));
}

export function useRestTimer({ onComplete }: UseRestTimerOptions) {
  const endTimestampRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishTimer = useCallback(async () => {
    if (completedRef.current) {
      return;
    }

    completedRef.current = true;
    endTimestampRef.current = null;
    setIsActive(false);
    setRemainingSeconds(0);
    await playRestAlarm();
    onCompleteRef.current();
  }, []);

  const syncRemaining = useCallback(() => {
    const endTimestamp = endTimestampRef.current;
    if (!endTimestamp) {
      return;
    }

    const remaining = getRemainingSeconds(endTimestamp);
    setRemainingSeconds(remaining);

    if (remaining <= 0) {
      void finishTimer();
    }
  }, [finishTimer]);

  const start = useCallback(
    (seconds: number) => {
      if (seconds <= 0) {
        void finishTimer();
        return;
      }

      completedRef.current = false;
      endTimestampRef.current = Date.now() + seconds * 1000;
      setIsActive(true);
      syncRemaining();
    },
    [finishTimer, syncRemaining],
  );

  const skip = useCallback(() => {
    completedRef.current = true;
    endTimestampRef.current = null;
    setIsActive(false);
    setRemainingSeconds(0);
  }, []);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    const intervalId = setInterval(syncRemaining, 250);
    return () => clearInterval(intervalId);
  }, [isActive, syncRemaining]);

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState !== 'active' || !isActive) {
        return;
      }

      syncRemaining();
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [isActive, syncRemaining]);

  return {
    remainingSeconds,
    isActive,
    start,
    skip,
  };
}
