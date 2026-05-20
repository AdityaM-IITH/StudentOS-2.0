import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlowCardProps {
  children: ReactNode;
  platform?: 'leetcode' | 'codeforces' | 'github' | 'none';
  delay?: number;
  className?: string;
}

const glowConfig = {
  leetcode: { r: 245, g: 158, b: 11 },
  codeforces: { r: 59, g: 130, b: 246 },
  github: { r: 16, g: 185, b: 129 },
  none: { r: 148, g: 163, b: 184 },
};

export default function GlowCard({ children, platform = 'none', delay = 0, className = '' }: GlowCardProps) {
  const { r, g, b } = glowConfig[platform];
  const [hovered, setHovered] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, []);

  const hasGlow = platform !== 'none';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      onMouseMove={hasGlow ? onMove : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden rounded-2xl p-6 ${className}`}
      style={{
        background: hovered && hasGlow
          ? `radial-gradient(800px circle at ${pos.x}% ${pos.y}%, rgba(${r},${g},${b},0.15), rgba(15,23,42,1) 50%)`
          : '#0f172a',
        border: hovered && hasGlow
          ? `1px solid rgba(${r},${g},${b},0.4)`
          : '1px solid rgb(30,41,59)',
        boxShadow: hovered && hasGlow
          ? `0 0 30px rgba(${r},${g},${b},0.15), 0 0 60px rgba(${r},${g},${b},0.05)`
          : 'none',
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
      }}
    >
      {children}
    </motion.div>
  );
}
