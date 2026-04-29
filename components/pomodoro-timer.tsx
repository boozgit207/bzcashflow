'use client';

import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';

interface PomodoroTimerProps {
  onSessionComplete?: (type: 'work' | 'break') => void;
}

export function PomodoroTimer({ onSessionComplete }: PomodoroTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [type, setType] = useState<'work' | 'break'>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleSessionComplete();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleSessionComplete = () => {
    setIsRunning(false);
    setSessionsCompleted((prev) => prev + 1);
    
    // Play notification sound (browser API)
    try {
      const audio = new Audio('/notification.mp3');
      audio.play().catch(() => {
        // Fallback: browser beep
        console.log('Audio notification');
      });
    } catch (error) {
      console.error('Could not play notification sound');
    }

    // Show browser notification if permitted
    if (Notification.permission === 'granted') {
      new Notification('Bz-finances', {
        body: type === 'work' ? 'Session de travail terminée ! Prenez une pause.' : 'Pause terminée ! Retour au travail.',
        icon: '/icon-192.png',
      });
    }

    onSessionComplete?.(type);

    // Auto-switch between work and break
    if (type === 'work') {
      setType('break');
      setTimeLeft(breakDuration * 60);
    } else {
      setType('work');
      setTimeLeft(workDuration * 60);
    }
  };

  const toggleTimer = () => {
    setIsRunning((prev) => !prev);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(type === 'work' ? workDuration * 60 : breakDuration * 60);
  };

  const switchType = (newType: 'work' | 'break') => {
    setIsRunning(false);
    setType(newType);
    setTimeLeft(newType === 'work' ? workDuration * 60 : breakDuration * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((type === 'work' ? workDuration * 60 : breakDuration * 60) - timeLeft) / (type === 'work' ? workDuration * 60 : breakDuration * 60) * 100;

  // Request notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="bg-card rounded-2xl border border-border shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-foreground">Mode Focus</h3>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Settings"
        >
          <Settings className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="mb-6 p-4 bg-muted rounded-xl space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Durée de travail (minutes)
            </label>
            <input
              type="number"
              value={workDuration}
              onChange={(e) => {
                const value = Math.max(1, Math.min(60, parseInt(e.target.value) || 25));
                setWorkDuration(value);
                if (type === 'work' && !isRunning) {
                  setTimeLeft(value * 60);
                }
              }}
              className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              min="1"
              max="60"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Durée de pause (minutes)
            </label>
            <input
              type="number"
              value={breakDuration}
              onChange={(e) => {
                const value = Math.max(1, Math.min(30, parseInt(e.target.value) || 5));
                setBreakDuration(value);
                if (type === 'break' && !isRunning) {
                  setTimeLeft(value * 60);
                }
              }}
              className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              min="1"
              max="30"
            />
          </div>
        </div>
      )}

      {/* Type Toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => switchType('work')}
          className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
            type === 'work'
              ? 'bg-primary text-white'
              : 'bg-muted text-foreground hover:bg-muted/80'
          }`}
        >
          Travail
        </button>
        <button
          onClick={() => switchType('break')}
          className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
            type === 'break'
              ? 'bg-success text-white'
              : 'bg-muted text-foreground hover:bg-muted/80'
          }`}
        >
          Pause
        </button>
      </div>

      {/* Timer Display */}
      <div className="relative mb-6">
        <div className="flex items-center justify-center">
          <div className="relative">
            {/* Progress Ring */}
            <svg className="w-64 h-64 transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-muted"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke={type === 'work' ? 'currentColor' : 'currentColor'}
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 120}`}
                strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                strokeLinecap="round"
                className={type === 'work' ? 'text-primary' : 'text-success'}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            {/* Time Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-bold text-foreground font-mono">
                {formatTime(timeLeft)}
              </span>
              <span className="text-muted-foreground mt-2">
                {type === 'work' ? 'Travail' : 'Pause'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <button
          onClick={resetTimer}
          className="p-3 rounded-full bg-muted hover:bg-muted/80 transition-colors"
          aria-label="Reset"
        >
          <RotateCcw className="w-5 h-5 text-foreground" />
        </button>
        <button
          onClick={toggleTimer}
          className={`p-4 rounded-full transition-colors ${
            isRunning
              ? 'bg-warning text-white'
              : 'bg-primary text-white'
          }`}
          aria-label={isRunning ? 'Pause' : 'Start'}
        >
          {isRunning ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6 ml-1" />
          )}
        </button>
      </div>

      {/* Sessions Counter */}
      <div className="text-center">
        <p className="text-muted-foreground text-sm">
          Sessions complétées aujourd'hui: <span className="font-semibold text-foreground">{sessionsCompleted}</span>
        </p>
      </div>
    </div>
  );
}
