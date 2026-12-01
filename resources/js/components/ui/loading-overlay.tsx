import { useEffect, useState } from "react";
import logoWhite from '../../../images/full-logo-white.svg';

interface LoadingOverlayProps {
  isLoading: boolean;
}

export default function LoadingOverlay({ isLoading }: LoadingOverlayProps) {
  const [dotsAmount, setDotsAmount] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  const [isFadingIn, setIsFadingIn] = useState(false);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setDotsAmount(prev => (prev < 3 ? prev + 1 : 0));
    }, 300);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (isLoading) {
      setIsMounted(true);
      timeoutId = setTimeout(() => setIsFadingIn(true), 10);
    } else {
      setIsFadingIn(false); 
      timeoutId = setTimeout(() => setIsMounted(false), 300); 
    }

    return () => clearTimeout(timeoutId);
  }, [isLoading]);

  if (!isMounted) return null;

  return (
    <div
      className={`fixed top-0 left-0 z-[1001] w-screen h-screen bg-[#FF3131] flex flex-col items-center justify-center gap-4 
      transition-opacity duration-300
      ${isFadingIn ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
    >
      <img src={logoWhite} alt="formora logo" width="256px" height="256px" />
      <p className="text-white text-xl">
        Operacja w toku{Array.from({ length: dotsAmount }, () => ".")}
      </p>
    </div>
  );
}
