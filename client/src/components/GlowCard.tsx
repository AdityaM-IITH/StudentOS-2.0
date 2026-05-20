import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlowCardProps {
  children: ReactNode;
  platform?: 'leetcode' | 'codeforces' | 'github' | 'none';
  delay?: number;
  className?: string;
}

const glowColors = {
  leetcode: {
    border: 'rgba(245,158,11,0.35)',
    glow: 'radial-gradient(600px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(245,158,11,0.07), transparent 40%)',
    ring: 'rgba(245,158,11,0.12)',
  },
  codeforces: {
    border: 'rgba(59,130,246,0.35)',
    glow: 'radial-gradient(600px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(59,130,246,0.07), transparent 40%)',
    ring: 'rgba(59,130,246,0.12)',
  },
  github: {
    border: 'rgba(16,185,129,0.35)',
    glow: 'radial-gradient(600px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(16,185,129,0.07), transparent 40%)',
    ring: 'rgba(16,185,129,0.12)',
  },
  none: {
    border: 'rgba(148,163,184,0.2)',
    glow: 'none',
    ring: 'transparent',
  },
};

export default function GlowCard({ children, platform = 'none', delay = 0, className = '' }: GlowCardProps) {
  const colors = glowColors[platform];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--glow-x', `${x}%`);
    e.currentTarget.style.setProperty('--glow-y', `${y}%`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      onMouseMove={platform !== 'none' ? handleMouseMove : undefined}
      className={`group relative overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-6 transition-all duration-500 ${className}`}
      style={{
        '--glow-x': '50%',
        '--glow-y': '50%',
      } as React.CSSProperties}
    >
      {/* Glow overlay */}
      {platform !== 'none' && (
        <div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
          style={{ background: colors.glow }}
        />
      )}
      {/* Border glow on hover */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          boxShadow: `inset 0 0 0 1px ${colors.border}, 0 0 20px ${colors.ring}`,
        }}
      />
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
