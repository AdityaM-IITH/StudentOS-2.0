import { ReactNode, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

interface GlowCardProps {
  children: ReactNode;
  platform?: 'leetcode' | 'codeforces' | 'github' | 'none';
  delay?: number;
  className?: string;
}

const glowConfig = {
  leetcode: {
    color: '245,158,11',
    borderHover: 'rgba(245,158,11,0.35)',
    ring: 'rgba(245,158,11,0.12)',
  },
  codeforces: {
    color: '59,130,246',
    borderHover: 'rgba(59,130,246,0.35)',
    ring: 'rgba(59,130,246,0.12)',
  },
  github: {
    color: '16,185,129',
    borderHover: 'rgba(16,185,129,0.35)',
    ring: 'rgba(16,185,129,0.12)',
  },
  none: {
    color: '148,163,184',
    borderHover: 'transparent',
    ring: 'transparent',
  },
};

export default function GlowCard({ children, platform = 'none', delay = 0, className = '' }: GlowCardProps) {
  const config = glowConfig[platform];
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  }, []);

  const glowBackground = platform !== 'none'
    ? `radial-gradient(600px circle at ${mousePos.x}% ${mousePos.y}%, rgba(${config.color},0.08), transparent 40%)`
    : 'none';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      onMouseMove={platform !== 'none' ? handleMouseMove : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-6 transition-[border-color,box-shadow] duration-500 ${className}`}
      style={{
        borderColor: isHovered && platform !== 'none' ? config.borderHover : undefined,
        boxShadow: isHovered && platform !== 'none' ? `0 0 25px ${config.ring}` : undefined,
      }}
    >
      {/* Cursor-tracking glow overlay */}
      {platform !== 'none' && (
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500"
          style={{
            background: glowBackground,
            opacity: isHovered ? 1 : 0,
          }}
        />
      )}
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
