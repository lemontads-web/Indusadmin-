import { useRef } from 'react';
import { VStack } from '@astryxdesign/core/Layout';
import useTilt from './useTilt';

// Wraps content in a pointer-following 3D tilt (see useTilt and .ih-tilt).
export default function Tilt({ strength = 6, className = '', children, ...rest }) {
  const ref = useRef(null);
  useTilt(ref, strength);
  return (
    <VStack ref={ref} className={`ih-tilt ${className}`.trim()} {...rest}>
      {children}
    </VStack>
  );
}
