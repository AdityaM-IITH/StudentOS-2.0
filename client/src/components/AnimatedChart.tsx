import { useRef, useState, type ReactNode } from 'react';
import { useInView } from 'framer-motion';

interface Props {
  children: (isVisible: boolean) => ReactNode;
  className?: string;
  margin?: string;
}

export default function AnimatedChart({ children, className = '', margin = '-80px' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: margin as any });
  const [hasBeenVisible, setHasBeenVisible] = useState(false);

  if (isInView && !hasBeenVisible) {
    setHasBeenVisible(true);
  }

  return (
    <div ref={ref} className={className}>
      {children(hasBeenVisible)}
    </div>
  );
}
