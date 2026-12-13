import React from 'react';
import { BRAND } from '../../config/brand';

export interface JasujaLogoProps {
  animateOnMount?: boolean;
  showWordmark?: boolean;
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function JasujaLogo({
  animateOnMount = false,
  showWordmark = true,
  inverted = false,
  size = 'md',
  className = '',
}: JasujaLogoProps) {
  const iconDim = size === 'sm' ? 30 : size === 'lg' ? 42 : 34;

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${
        animateOnMount ? 'animate-brand-reveal' : ''
      } ${className}`}
    >
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_2px_6px_rgba(5,150,105,0.22)]"
      >
        <rect
          x="2.5"
          y="2.5"
          width="31"
          height="31"
          rx="9"
          fill={inverted ? 'rgba(255,255,255,0.14)' : '#059669'}
          stroke={inverted ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.28)'}
          strokeWidth="1.15"
        />
        {/* Architectural BP monogram */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M8.8 10.5H14.1C16.0 10.5 17.1 11.7 17.1 13.8C17.1 15.4 16.3 16.5 15.1 17.0C16.6 17.5 17.5 18.8 17.5 20.8C17.5 23.8 16.0 25.5 13.8 25.5H8.8V10.5ZM11.4 12.9V16.1H13.6C14.5 16.1 15.0 15.5 15.0 14.5C15.0 13.5 14.5 12.9 13.6 12.9H11.4ZM11.4 18.4V23.1H13.8C14.8 23.1 15.4 22.4 15.4 20.75C15.4 19.2 14.8 18.4 13.8 18.4H11.4Z"
          fill="#FFFFFF"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M19.3 10.5H24.1C26.2 10.5 27.2 12.0 27.2 14.9C27.2 17.8 26.2 19.3 24.1 19.3H21.9V25.5H19.3V10.5ZM21.9 12.9V16.9H23.8C24.7 16.9 25.1 16.1 25.1 14.9C25.1 13.7 24.7 12.9 23.8 12.9H21.9Z"
          fill="#D1FAE5"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-semibold tracking-tight whitespace-nowrap text-[15.5px] sm:text-[17px] ${
            inverted ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          {BRAND.name}
        </span>
      )}
    </span>
  );
}
