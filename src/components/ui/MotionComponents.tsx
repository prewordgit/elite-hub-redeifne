import React from 'react';
import { motion, AnimatePresence, HTMLMotionProps } from 'motion/react';
import { 
  fadeVariants, 
  slideUpVariants, 
  scaleUpVariants, 
  staggerContainerVariants, 
  staggerItemVariants, 
  buttonHoverTapVariants, 
  iconButtonHoverTapVariants 
} from '../../lib/animations';

interface MotionWrapperProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

// 1. Simple Fade In component
export function AnimateFade({ children, className, delay = 0 }: MotionWrapperProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={fadeVariants}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// 2. Smooth Slide Up and Reveal component
export function AnimateSlideUp({ children, className, delay = 0 }: MotionWrapperProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={slideUpVariants}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// 3. Staggered Grid/List Wrapper and Child Items
interface StaggerContainerProps extends MotionWrapperProps {
  staggerChildren?: number;
}

export function AnimateStagger({ children, className, staggerChildren = 0.08, delay = 0 }: StaggerContainerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-20px' }}
      variants={staggerContainerVariants(staggerChildren, delay)}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimateStaggerItem({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) {
  return (
    <motion.div
      variants={staggerItemVariants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// 4. Motion Button Component (Shopify-style tactile feedback)
interface MotionButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'none';
}

export function MotionButton({ children, className = '', variant = 'primary', ...props }: MotionButtonProps) {
  let baseStyle = '';
  if (variant === 'primary') {
    baseStyle = 'bg-brand-black text-brand-white py-4 px-8 text-[11px] font-black uppercase tracking-widest hover:bg-brand-orange transition-colors duration-300';
  } else if (variant === 'secondary') {
    baseStyle = 'border border-brand-black text-brand-black py-4 px-8 text-[11px] font-black uppercase tracking-widest hover:bg-brand-black hover:text-brand-white transition-colors duration-300';
  } else if (variant === 'accent') {
    baseStyle = 'bg-brand-orange text-brand-white py-4 px-8 text-[11px] font-black uppercase tracking-widest hover:bg-brand-black transition-colors duration-300';
  }

  return (
    <motion.button
      variants={buttonHoverTapVariants}
      initial="initial"
      whileHover="hover"
      whileTap="tap"
      className={`${baseStyle} ${className} cursor-pointer inline-flex items-center justify-center`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

// 5. Minimal Circular Icon Button wrapper
interface MotionIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export function MotionIconButton({ children, className = '', ...props }: MotionIconButtonProps) {
  return (
    <motion.button
      variants={iconButtonHoverTapVariants}
      initial="initial"
      whileHover="hover"
      whileTap="tap"
      className={`p-2 hover:bg-brand-gray rounded-full transition-colors ${className} cursor-pointer`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
}

// 6. Dynamic Modal with Spring Entrance & exit capabilities
interface AnimateModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export function AnimateModal({ isOpen, onClose, children, className = '' }: AnimateModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-brand-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            onClick={onClose}
          />
          
          {/* Dialog Body */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              variants={scaleUpVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={`bg-brand-white w-full max-w-lg shadow-2xl overflow-hidden rounded-none p-6 relative pointer-events-auto ${className}`}
            >
              {/* Close Button */}
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-brand-gray-dark hover:text-brand-black rounded-full hover:bg-brand-gray/50 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
