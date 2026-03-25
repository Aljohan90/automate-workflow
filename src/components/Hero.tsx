import React, { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { motion } from 'motion/react';
import { Zap, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { InfiniteSlider } from './ui/infinite-slider';

const logos = [
  'https://html.tailus.io/blocks/customers/openai.svg',
  'https://html.tailus.io/blocks/customers/nvidia.svg',
  'https://html.tailus.io/blocks/customers/github.svg',
  'https://html.tailus.io/blocks/customers/stripe.svg',
  'https://html.tailus.io/blocks/customers/google.svg',
  'https://html.tailus.io/blocks/customers/microsoft.svg',
];

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsUrl = 'https://customer-cbeadsgr09pnsezs.cloudflarestream.com/697945ca6b876878dba3b23fbd2f1561/manifest/video.m3u8';
  const fallbackUrl = '/_videos/v1/f0c78f536d5f21a047fb7792723a36f9d647daa1';

  useEffect(() => {
    let hls: Hls | null = null;
    if (videoRef.current) {
      if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(hlsUrl);
        hls.attachMedia(videoRef.current);
      } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
        videoRef.current.src = hlsUrl;
      }
    }
    return () => {
      if (hls) hls.destroy();
    };
  }, []);

  return (
    <section className="relative min-h-screen bg-[#010101] flex flex-col items-center pt-24 overflow-hidden">
      {/* Hero Content */}
      <div className="relative z-20 container mx-auto px-6 text-center flex flex-col items-center">
        {/* Announcement Pill */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[rgba(28,27,36,0.15)] border border-white/10 backdrop-blur-md mb-8"
        >
          <div className="flex items-center justify-center w-6 h-6 rounded bg-gradient-to-br from-[#FA93FA] via-[#C967E8] to-[#983AD6] shadow-[0_0_15px_rgba(201,103,232,0.5)]">
            <Zap size={14} className="text-white fill-white" />
          </div>
          <span className="text-sm font-medium text-zinc-400">Used by founders. Loved by devs.</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-8xl font-bold tracking-tight mb-6"
        >
          <span className="block text-white">Your Vision</span>
          <span className="block bg-gradient-to-r from-white via-white to-[#C967E8] bg-clip-text text-transparent">
            Our Digital Reality.
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl text-lg md:text-xl text-white/80 mb-10 leading-relaxed"
        >
          We turn bold ideas into modern designs that don't just look amazing, they grow your business fast.
        </motion.p>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#FA93FA] to-[#983AD6] rounded-full blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
          <button className="relative flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-bold transition-transform hover:scale-105 active:scale-95">
            Book a 15-min call
            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-[#FA93FA] via-[#C967E8] to-[#983AD6]">
              <ArrowRight size={14} className="text-white" />
            </div>
          </button>
        </motion.div>
      </div>

      {/* Video Section */}
      <div className="relative w-full -mt-[150px] z-10 pointer-events-none select-none">
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#010101] via-transparent to-[#010101] pointer-events-none" />
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-auto mix-blend-screen opacity-80"
          onError={(e) => {
            const video = e.currentTarget;
            if (video.src !== fallbackUrl) {
              video.src = fallbackUrl;
            }
          }}
        />
      </div>

      {/* Logo Cloud Section */}
      <div className="relative z-20 w-full bg-black/20 backdrop-blur-sm border-t border-white/5 py-12">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="flex-shrink-0 flex items-center gap-4">
            <span className="text-sm font-medium text-zinc-500 uppercase tracking-widest whitespace-nowrap">
              Powering the best teams
            </span>
            <div className="hidden md:block w-px h-8 bg-white/10" />
          </div>
          
          <InfiniteSlider items={logos} className="flex-1" />
        </div>
      </div>
    </section>
  );
}
