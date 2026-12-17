import { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audioEngine';

export function useTimer() {
  const { settings, timerMode, setTimerMode, recordSession, t } = useApp();
  const modeDurationMinutes = settings.durations[timerMode] || 25;
  const [totalSeconds, setTotalSeconds] = useState(modeDurationMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState(modeDurationMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedCycleCount, setCompletedCycleCount] = useState(0);
  const completedRef = useRef(false);

  useEffect(() => {
    const nextTotal = (settings.durations[timerMode] || 25) * 60;
    setTotalSeconds(nextTotal);
    setSecondsLeft(nextTotal);
    setIsRunning(false);
    completedRef.current = false;
  }, [timerMode, settings.durations]);

  const sendBrowserNotification = useCallback(
    (isFocusMode) => {
      if (!settings.browserNotification || typeof Notification === 'undefined') return;
      if (Notification.permission === 'granted') {
        new Notification(
          isFocusMode ? t.notifications.focusDoneTitle : t.notifications.breakDoneTitle,
          {
            body: isFocusMode ? t.notifications.focusDoneBody : t.notifications.breakDoneBody,
          }
        );
      }
    },
    [settings.browserNotification, t]
  );

  const handleComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsRunning(false);

    const isFocus = timerMode === 'pomodoro' || timerMode === 'deepWork' || timerMode === 'custom';
    if (settings.soundNotification) {
      audioEngine.playBell();
    }
    sendBrowserNotification(isFocus);

    if (isFocus) {
      const mins = Math.max(1, Math.round(totalSeconds / 60));
      recordSession(timerMode, mins);
      const nextCount = completedCycleCount + 1;
      setCompletedCycleCount(nextCount);
      const nextMode = nextCount % 4 === 0 ? 'longBreak' : 'shortBreak';
      setTimerMode(nextMode);
      if (settings.autoStartNext) {
        setTimeout(() => setIsRunning(true), 450);
      }
    } else {
      setTimerMode('pomodoro');
      if (settings.autoStartNext) {
        setTimeout(() => setIsRunning(true), 450);
      }
    }
  }, [
    timerMode,
    totalSeconds,
    completedCycleCount,
    settings.soundNotification,
    settings.autoStartNext,
    sendBrowserNotification,
    recordSession,
    setTimerMode,
  ]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, handleComplete]);

  useEffect(() => {
    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const secs = String(secondsLeft % 60).padStart(2, '0');
    document.title = `${mins}:${secs} — FocusFlow Pro`;
  }, [secondsLeft]);

  const toggleStart = useCallback(() => {
    if (
      !isRunning &&
      settings.browserNotification &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission().catch(() => {});
    }
    completedRef.current = false;
    setIsRunning((prev) => !prev);
  }, [isRunning, settings.browserNotification]);

  const reset = useCallback(() => {
    setIsRunning(false);
    completedRef.current = false;
    const nextTotal = (settings.durations[timerMode] || 25) * 60;
    setTotalSeconds(nextTotal);
    setSecondsLeft(nextTotal);
  }, [settings.durations, timerMode]);

  const skip = useCallback(() => {
    setIsRunning(false);
    completedRef.current = false;
    const isFocus = timerMode === 'pomodoro' || timerMode === 'deepWork' || timerMode === 'custom';
    if (isFocus) {
      setTimerMode(completedCycleCount > 0 && completedCycleCount % 4 === 0 ? 'longBreak' : 'shortBreak');
    } else {
      setTimerMode('pomodoro');
    }
  }, [timerMode, completedCycleCount, setTimerMode]);

  const addFiveMinutes = useCallback(() => {
    setSecondsLeft((prev) => prev + 300);
    setTotalSeconds((prev) => prev + 300);
  }, []);

  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds)) : 0;

  return {
    secondsLeft,
    totalSeconds,
    isRunning,
    progress,
    toggleStart,
    reset,
    skip,
    addFiveMinutes,
  };
}
