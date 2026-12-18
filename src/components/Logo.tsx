import { motion } from 'framer-motion';

interface LogoProps {
  light?: boolean;
  compact?: boolean;
  animated?: boolean;
  className?: string;
}

export function LogoMark({ light = false, animated = false, className = '' }: Omit<LogoProps, 'compact'>) {
  const outer = light ? '#ffffff' : '#0b9faa';
  const inner = light ? '#8ee6d2' : '#087a46';
  const content = (
    <svg className={className} viewBox="0 0 64 72" fill="none" aria-hidden="true">
      <path d="M18 13 32 5l14 8v11M46 35v12l-14 8-14-8V35M18 31V24" stroke={outer} strokeWidth="5.5" strokeLinecap="square" strokeLinejoin="miter" />
      <path d="M42 20 32 14 22 20v8l10 6 10 6v8l-10 6-10-6V36" stroke={inner} strokeWidth="6.5" strokeLinecap="square" strokeLinejoin="miter" />
      <path d="M6 25v10M58 25v10" stroke={outer} strokeWidth="5.5" />
    </svg>
  );
  if (!animated) return content;
  return (
    <motion.div
      initial={{ opacity: 0, rotateY: -80, scale: 0.7 }}
      whileInView={{ opacity: 1, rotateY: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, type: 'spring', bounce: 0.25 }}
      style={{ transformPerspective: 800 }}
    >
      {content}
    </motion.div>
  );
}

export default function Logo({ light = false, compact = false, animated = false, className = '' }: LogoProps) {
  return (
    <div className={`brand-logo ${light ? 'brand-logo--light' : ''} ${compact ? 'brand-logo--compact' : ''} ${className}`} aria-label="سورياكو">
      <LogoMark light={light} animated={animated} className="brand-logo__mark" />
      {!compact && (
        <div className="brand-logo__type">
          <span className="brand-logo__word">SORIACO</span>
          <span className="brand-logo__sub">FOOD TRADING</span>
        </div>
      )}
    </div>
  );
}
