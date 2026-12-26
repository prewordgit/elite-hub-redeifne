import { Variants } from 'motion/react';

// Professional Spring Transitions for modern responsive feel
export const springDefault = {
  type: 'spring' as const,
  damping: 25,
  stiffness: 180,
};

export const springSnappy = {
  type: 'spring' as const,
  damping: 18,
  stiffness: 260,
};

export const springGentle = {
  type: 'spring' as const,
  damping: 30,
  stiffness: 130,
};

// 1. Central Reusable Variants System
export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.35, ease: 'easeOut' }
  },
  exit: { 
    opacity: 0,
    transition: { duration: 0.25, ease: 'easeIn' }
  }
};

export const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: springDefault
  },
  exit: { 
    opacity: 0, 
    y: 16,
    transition: { duration: 0.2, ease: 'easeIn' }
  }
};

export const slideInRightVariants: Variants = {
  hidden: { x: '100%' },
  visible: { 
    x: 0,
    transition: springDefault
  },
  exit: { 
    x: '100%',
    transition: { type: 'spring', damping: 28, stiffness: 220 }
  }
};

export const scaleUpVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: springDefault
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    transition: { duration: 0.2 }
  }
};

// Stagger Container Generator
export const staggerContainerVariants = (staggerChildren = 0.08, delayChildren = 0): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    }
  }
});

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: springSnappy
  }
};

// Interactive Cards and Buttons
export const cardHoverVariants: Variants = {
  initial: { 
    scale: 1, 
    y: 0, 
    boxShadow: '0 0px 0px 0 rgba(0, 0, 0, 0)'
  },
  hover: { 
    scale: 1.015, 
    y: -6,
    boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.08)',
    transition: springSnappy
  }
};

export const imageHoverVariants: Variants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.05, 
    transition: { duration: 0.5, ease: 'easeOut' } 
  }
};

export const buttonHoverTapVariants: Variants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.025, 
    filter: 'brightness(1.05)',
    transition: springSnappy 
  },
  tap: { 
    scale: 0.97, 
    filter: 'brightness(0.96)',
    transition: { type: 'spring', damping: 12, stiffness: 400 } 
  }
};

export const iconButtonHoverTapVariants: Variants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.08, 
    transition: { type: 'spring', stiffness: 400, damping: 15 } 
  },
  tap: { 
    scale: 0.92 
  }
};
