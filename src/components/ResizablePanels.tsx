import { useState, useRef, useEffect, ReactNode } from 'react';
import { GripVertical } from 'lucide-react';

interface ResizablePanelsProps {
  leftPanel: ReactNode;
  rightPanel: ReactNode;
  defaultLeftWidth?: number; // percentage
  minLeftWidth?: number; // percentage
  maxLeftWidth?: number; // percentage
}

export function ResizablePanels({
  leftPanel,
  rightPanel,
  defaultLeftWidth = 50,
  minLeftWidth = 25,
  maxLeftWidth = 75,
}: ResizablePanelsProps) {
  const [leftWidth, setLeftWidth] = useState(defaultLeftWidth);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      
      // Clamp between min and max
      const clampedWidth = Math.max(minLeftWidth, Math.min(maxLeftWidth, newLeftWidth));
      setLeftWidth(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging, minLeftWidth, maxLeftWidth]);

  return (
    <div ref={containerRef} className="flex w-full h-full gap-0 relative">
      {/* Left Panel */}
      <div 
        style={{ width: `${leftWidth}%` }}
        className="overflow-auto"
      >
        {leftPanel}
      </div>

      {/* Resize Handle */}
      <div
        className={`relative flex items-center justify-center w-4 cursor-ew-resize hover:bg-blue-50 transition-colors group ${
          isDragging ? 'bg-blue-50' : ''
        }`}
        onMouseDown={() => setIsDragging(true)}
      >
        <div className={`absolute h-full w-1 rounded-full transition-colors ${
          isDragging ? 'bg-blue-500' : 'bg-gray-300 group-hover:bg-blue-400'
        }`} />
        <GripVertical className={`w-4 h-4 absolute transition-colors ${
          isDragging ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'
        }`} />
      </div>

      {/* Right Panel */}
      <div 
        style={{ width: `${100 - leftWidth}%` }}
        className="overflow-auto"
      >
        {rightPanel}
      </div>
    </div>
  );
}
