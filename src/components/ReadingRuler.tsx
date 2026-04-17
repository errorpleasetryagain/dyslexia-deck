import { useState, useCallback, useEffect, useRef } from 'react';

interface ReadingRulerProps {
  enabled: boolean;
}

export default function ReadingRuler({ enabled }: ReadingRulerProps) {
  const [y, setY] = useState(200);
  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setDragging(true);
    dragOffset.current = e.clientY - y;
    e.preventDefault();
  }, [y]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (dragging) {
      setY(e.clientY - dragOffset.current);
    }
  }, [dragging]);

  const handleMouseUp = useCallback(() => {
    setDragging(false);
  }, []);

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragging, handleMouseMove, handleMouseUp]);

  if (!enabled) return null;

  return (
    <div
      className="reading-ruler"
      style={{ top: y }}
      onMouseDown={handleMouseDown}
    >
      <div className="reading-ruler-line" />
      <div className="reading-ruler-overlay-top" style={{ height: y }} />
    </div>
  );
}
