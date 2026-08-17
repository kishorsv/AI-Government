import React, { useEffect, useState } from 'react';

interface CustomCursorProps {
  reducedMotion?: boolean;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ reducedMotion = false }) => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isAiElement, setIsAiElement] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;

    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (target) {
        const isClickable = Boolean(
          target.closest('button') ||
          target.closest('a') ||
          target.closest('input') ||
          target.closest('select') ||
          target.closest('[role="button"]') ||
          target.classList.contains('cursor-pointer')
        );

        const isAi = Boolean(
          target.closest('[data-ai-element="true"]') ||
          target.textContent?.includes('GovAI') ||
          target.textContent?.includes('Ask AI')
        );

        setIsHovered(isClickable);
        setIsInteractive(isClickable);
        setIsAiElement(isAi);
      }
    };

    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, [reducedMotion, isVisible]);

  if (reducedMotion || !isVisible) return null;

  return (
    <>
      {/* Central Core Pointer */}
      <div
        className="custom-cursor rounded-full"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          width: isHovered ? (isAiElement ? '42px' : '36px') : '8px',
          height: isHovered ? (isAiElement ? '42px' : '36px') : '8px',
          backgroundColor: isHovered
            ? isAiElement
              ? 'rgba(56, 189, 248, 0.18)'
              : 'rgba(255, 255, 255, 0.12)'
            : '#38BDF8',
          border: isHovered
            ? isAiElement
              ? '1.5px solid rgba(56, 189, 248, 0.8)'
              : '1.5px solid rgba(255, 255, 255, 0.6)'
            : 'none',
          boxShadow: isHovered
            ? isAiElement
              ? '0 0 20px rgba(56, 189, 248, 0.4)'
              : '0 0 15px rgba(255, 255, 255, 0.2)'
            : '0 0 10px rgba(56, 189, 248, 0.8)',
          backdropFilter: isHovered ? 'blur(4px)' : 'none',
        }}
      />
    </>
  );
};
