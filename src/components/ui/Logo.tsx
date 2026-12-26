import React from 'react';
import defaultLogo from '../../assets/images/regenerated_image_1779296874359.png';

export function Logo({ className = "w-8 h-8", src }: { className?: string; src?: string }) {
  return (
    <img 
      src={src || defaultLogo} 
      alt="Brand Logo" 
      className={`${className} object-contain rounded-full`} 
    />
  );
}
