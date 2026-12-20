
import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

export const Countdown: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [timerLabelKey, setTimerLabelKey] = useState("timeRemainingNikah");
  
  const { t } = useLanguage();

  useEffect(() => {
    // TIMESTAMPS
    const WEDDING_TIMESTAMP = 1798197300000;
    const VALIMA_TIMESTAMP = 1798354800000;

    const updateTimer = () => {
      const now = Date.now();
      let targetTime = WEDDING_TIMESTAMP;
      let labelKey = "timeRemainingNikah";
      let distance = 0;

      if (now < WEDDING_TIMESTAMP) {
          targetTime = WEDDING_TIMESTAMP;
          labelKey = "timeRemainingNikah";
          distance = targetTime - now;
      } else if (now >= WEDDING_TIMESTAMP && now < VALIMA_TIMESTAMP) {
          targetTime = VALIMA_TIMESTAMP;
          labelKey = "timeRemainingValima";
          distance = targetTime - now;
      } else {
          distance = 0;
          labelKey = "blessedMoment";
      }

      setTimerLabelKey(labelKey);

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const TimeUnit = ({ value, labelKey }: { value: number, labelKey: string }) => (
    <div className="flex flex-col items-center mx-1 md:mx-4">
      <div className="w-14 h-14 md:w-20 md:h-20 bg-deepGreen-800/50 backdrop-blur-sm border border-gold-400/30 rounded-lg flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-300">
        <span className="font-heading text-xl md:text-3xl text-gold-400 font-bold tabular-nums">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="mt-2 text-[10px] md:text-xs font-heading uppercase tracking-widest text-gold-200/80">
        {t(labelKey as any)}
      </span>
    </div>
  );

  return (
    <div className="flex flex-col items-center mt-12 w-full max-w-full px-4">
       <p className="text-gold-200/60 font-heading text-xs uppercase tracking-[0.2em] mb-4 text-center">
         {t(timerLabelKey as any)}
       </p>
       
       <div className="flex justify-center items-center gap-1 md:gap-2">
        <TimeUnit value={timeLeft.days} labelKey="days" />
        <span className="text-gold-400 text-xl md:text-2xl font-light -mt-6">:</span>
        <TimeUnit value={timeLeft.hours} labelKey="hours" />
        <span className="text-gold-400 text-xl md:text-2xl font-light -mt-6">:</span>
        <TimeUnit value={timeLeft.minutes} labelKey="mins" />
        <span className="text-gold-400 text-xl md:text-2xl font-light -mt-6">:</span>
        <TimeUnit value={timeLeft.seconds} labelKey="secs" />
       </div>
    </div>
  );
};
