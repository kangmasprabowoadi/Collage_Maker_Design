import { useState, useRef, useEffect } from 'react';
import { Trash2, GripVertical } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontWeight: number;
}

interface TextOverlayEditorProps {
  overlay: TextOverlay;
  onUpdate: (id: string, updates: Partial<TextOverlay>) => void;
  onRemove: (id: string) => void;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function TextOverlayEditor({ overlay, onUpdate, onRemove, containerRef }: TextOverlayEditorProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const elementRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.text-content')) {
      setIsDragging(true);
      dragStartPos.current = { x: e.clientX - overlay.x, y: e.clientY - overlay.y };
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        let newX = e.clientX - dragStartPos.current.x;
        let newY = e.clientY - dragStartPos.current.y;
        
        // Keep within bounds
        newX = Math.max(0, Math.min(newX, rect.width - 100));
        newY = Math.max(0, Math.min(newY, rect.height - 50));
        
        onUpdate(overlay.id, { x: newX, y: newY });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, overlay.id, overlay.x, overlay.y, onUpdate, containerRef]);

  return (
    <div
      ref={elementRef}
      className={`absolute select-none group ${isDragging ? 'cursor-grabbing' : ''}`}
      style={{
        left: overlay.x,
        top: overlay.y,
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="relative">
        <div 
          className="text-content cursor-grab active:cursor-grabbing px-2 py-1 rounded bg-black/20 hover:bg-black/30 transition-colors"
          style={{
            fontSize: overlay.fontSize,
            color: overlay.color,
            fontWeight: overlay.fontWeight,
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
          }}
          onDoubleClick={() => setIsEditing(true)}
        >
          {isEditing ? (
            <input
              type="text"
              value={overlay.text}
              onChange={(e) => onUpdate(overlay.id, { text: e.target.value })}
              onBlur={() => setIsEditing(false)}
              onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
              className="bg-white/90 text-black px-2 rounded border-2 border-blue-500 outline-none"
              style={{ fontSize: overlay.fontSize }}
              autoFocus
            />
          ) : (
            <span>{overlay.text || 'Double-click to edit'}</span>
          )}
        </div>
        <Button
          size="icon"
          variant="destructive"
          className="absolute -top-2 -right-2 w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => onRemove(overlay.id)}
        >
          <Trash2 className="w-3 h-3" />
        </Button>
        <div className="absolute -top-2 -left-2 w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing flex items-center justify-center bg-blue-500 rounded text-white">
          <GripVertical className="w-3 h-3" />
        </div>
      </div>
    </div>
  );
}

interface TextControlsProps {
  overlay: TextOverlay | null;
  onUpdate: (id: string, updates: Partial<TextOverlay>) => void;
}

export function TextControls({ overlay, onUpdate }: TextControlsProps) {
  if (!overlay) {
    return (
      <div className="p-4 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-500">Select a text overlay to edit</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="text-input">Text</Label>
        <Input
          id="text-input"
          value={overlay.text}
          onChange={(e) => onUpdate(overlay.id, { text: e.target.value })}
          placeholder="Enter text..."
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="font-size">Font Size: {overlay.fontSize}px</Label>
        <Slider
          id="font-size"
          value={[overlay.fontSize]}
          onValueChange={([value]) => onUpdate(overlay.id, { fontSize: value })}
          min={12}
          max={72}
          step={1}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="font-weight">Font Weight: {overlay.fontWeight}</Label>
        <Slider
          id="font-weight"
          value={[overlay.fontWeight]}
          onValueChange={([value]) => onUpdate(overlay.id, { fontWeight: value })}
          min={300}
          max={900}
          step={100}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="text-color">Color</Label>
        <div className="flex gap-2">
          <Input
            id="text-color"
            type="color"
            value={overlay.color}
            onChange={(e) => onUpdate(overlay.id, { color: e.target.value })}
            className="w-20 h-10"
          />
          <Input
            type="text"
            value={overlay.color}
            onChange={(e) => onUpdate(overlay.id, { color: e.target.value })}
            placeholder="#ffffff"
          />
        </div>
      </div>
    </div>
  );
}
