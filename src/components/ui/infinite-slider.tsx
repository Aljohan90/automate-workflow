import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface InfiniteSliderProps {
  items: string[];
  className?: string;
}

export function InfiniteSlider({ items, className }: InfiniteSliderProps) {
  return (
    <div className={cn("relative overflow-hidden w-full", className)}>
      <motion.div
        className="flex gap-12 items-center whitespace-nowrap"
        animate={{
          x: [0, -1000],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {/* Render items twice for seamless loop */}
        {[...items, ...items, ...items].map((src, i) => (
          <img
            key={i}
            src={src}
            alt="Partner Logo"
            className="h-8 w-auto brightness-0 invert opacity-50 hover:opacity-100 transition-opacity"
            referrerPolicy="no-referrer"
          />
        ))}
      </motion.div>
      
      {/* Gradient masks for smooth fade edges */}
      <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-black/20 to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-black/20 to-transparent z-10" />
    </div>
  );
}
