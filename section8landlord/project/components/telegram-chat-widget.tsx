'use client';

import { useState } from 'react';

interface TelegramChatWidgetProps {
  /** Telegram username without @ */
  username?: string;
  /** Tooltip text shown on hover */
  tooltipText?: string;
  /** Enable pulsing animation */
  enablePulse?: boolean;
  /** Custom z-index (default: 40) */
  zIndex?: number;
}

export function TelegramChatWidget({
  username = 'niceface0',
  tooltipText = 'Chat with us on Telegram',
  enablePulse = true,
  zIndex = 40,
}: TelegramChatWidgetProps) {
  const [isHovered, setIsHovered] = useState(false);

  const telegramUrl = `https://t.me/${username}`;

  const handleClick = () => {
    window.open(telegramUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed right-4 sm:right-6"
      style={{
        bottom: '80px',
        zIndex,
      }}
    >
      {/* Tooltip */}
      <div
        className={`
          absolute right-full mr-3 top-1/2 -translate-y-1/2
          bg-gray-900 text-white text-sm px-3 py-2 rounded-lg
          whitespace-nowrap shadow-lg
          transition-all duration-200 ease-in-out
          ${isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'}
        `}
      >
        {tooltipText}
        {/* Tooltip arrow */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full">
          <div className="border-8 border-transparent border-l-gray-900" />
        </div>
      </div>

      {/* Pulse animation ring */}
      {enablePulse && (
        <div
          className="absolute inset-0 rounded-full bg-[#0088cc] animate-ping opacity-30"
          style={{ animationDuration: '2s' }}
        />
      )}

      {/* Main button */}
      <button
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          relative
          w-12 h-12 sm:w-14 sm:h-14
          bg-[#0088cc] hover:bg-[#0077b5]
          rounded-full shadow-lg hover:shadow-xl
          flex items-center justify-center
          transition-all duration-200 ease-in-out
          hover:scale-110 active:scale-95
          focus:outline-none focus:ring-2 focus:ring-[#0088cc] focus:ring-offset-2
        `}
        aria-label="Chat with us on Telegram"
      >
        {/* Telegram Icon SVG */}
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 sm:w-7 sm:h-7 text-white fill-current"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        </svg>
      </button>
    </div>
  );
}

export default TelegramChatWidget;
