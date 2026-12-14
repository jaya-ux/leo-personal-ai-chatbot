import React, { useEffect, useState } from 'react';
import { getGreetingByLocalTime } from '../utils/helpers';

interface GreetingProps {
  displayName: string;
}

export const Greeting: React.FC<GreetingProps> = React.memo(({ displayName }) => {
  const [greetingText, setGreetingText] = useState<string>(() => getGreetingByLocalTime());

  useEffect(() => {
    const updateGreeting = () => {
      const next = getGreetingByLocalTime(new Date());
      setGreetingText((prev) => (prev === next ? prev : next));
    };

    updateGreeting();
    const intervalId = window.setInterval(updateGreeting, 15000);
    return () => window.clearInterval(intervalId);
  }, []);

  const safeName = displayName.trim() || 'Jyoti';

  return (
    <div className="text-center mb-7 px-3 select-none">
      <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#1e2028] dark:text-zinc-100 leading-[1.24]">
        {greetingText}, {safeName}
      </h1>
      <p className="mt-1 text-[23px] sm:text-[27px] font-semibold tracking-[-0.02em] text-[#1e2028] dark:text-zinc-100 leading-[1.24]">
        How Can I{' '}
        <span className="bg-gradient-to-r from-[#5765f2] via-[#6d62f7] to-[#876bf7] bg-clip-text text-transparent">
          Assist You Today?
        </span>
      </p>
    </div>
  );
});
