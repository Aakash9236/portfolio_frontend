import { motion } from 'framer-motion';

interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  mode?: 'words' | 'chars';
  immediate?: boolean;
}

export function TextReveal({
  text,
  className = '',
  delay = 0,
  mode = 'words',
  immediate = false,
}: TextRevealProps) {
  const tokens = mode === 'chars' ? text.split('') : text.split(' ');
  const targetState = { y: '0%', opacity: 1, filter: 'blur(0px)' };

  return (
    <span className={`inline-flex flex-wrap ${className}`}>
      {tokens.map((token, index) => (
        <span key={`${token}-${index}`} className="inline-block overflow-hidden py-0.5">
          <motion.span
            initial={{ y: '100%', opacity: 0, filter: 'blur(4px)' }}
            animate={immediate ? targetState : undefined}
            whileInView={immediate ? undefined : targetState}
            viewport={immediate ? undefined : { once: true, amount: 'some' }}
            transition={{
              duration: 0.5,
              delay: delay + index * (mode === 'chars' ? 0.018 : 0.045),
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block"
          >
            {token}
            {mode === 'words' && index < tokens.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
