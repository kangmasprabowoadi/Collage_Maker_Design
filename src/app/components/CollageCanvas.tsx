import { useRef } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { ImageSlot } from './ImageSlot';
import { TextOverlayEditor, type TextOverlay } from './TextOverlayEditor';
import { templates, type TemplateType } from './TemplateSelector';

interface CollageImage {
  id: string;
  url: string;
  slot: number;
}

interface CollageCanvasProps {
  template: TemplateType;
  images: CollageImage[];
  textOverlays: TextOverlay[];
  onImageAdd: (file: File, slotIndex: number) => void;
  onImageRemove: (slotIndex: number) => void;
  onImageMove: (fromSlot: number, toSlot: number) => void;
  onTextUpdate: (id: string, updates: Partial<TextOverlay>) => void;
  onTextRemove: (id: string) => void;
  selectedTextId: string | null;
  onTextSelect: (id: string | null) => void;
}

export function CollageCanvas({ 
  template, 
  images, 
  textOverlays,
  onImageAdd, 
  onImageRemove,
  onImageMove,
  onTextUpdate,
  onTextRemove,
  selectedTextId,
  onTextSelect
}: CollageCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const selectedTemplate = templates.find(t => t.id === template)!;
  
  const getGridArea = (index: number) => {
    const areas = selectedTemplate.gridAreas.replace(/"/g, '').split(' ');
    return areas[index] || 'auto';
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div 
        ref={canvasRef}
        id="collage-canvas"
        className="relative w-full bg-white rounded-lg shadow-lg overflow-hidden"
        style={{ 
          aspectRatio: '1',
          display: 'grid',
          gridTemplateAreas: selectedTemplate.gridAreas,
          gridTemplate: selectedTemplate.gridTemplate,
          gap: '8px',
          padding: '8px'
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onTextSelect(null);
          }
        }}
      >
        {Array.from({ length: selectedTemplate.slots }).map((_, index) => {
          const image = images.find(img => img.slot === index) || null;
          return (
            <ImageSlot
              key={index}
              slotIndex={index}
              image={image}
              onImageAdd={onImageAdd}
              onImageRemove={onImageRemove}
              onImageMove={onImageMove}
              gridArea={getGridArea(index)}
            />
          );
        })}
        
        {textOverlays.map((overlay) => (
          <div
            key={overlay.id}
            onClick={(e) => {
              e.stopPropagation();
              onTextSelect(overlay.id);
            }}
            className={selectedTextId === overlay.id ? 'z-10' : 'z-0'}
          >
            <TextOverlayEditor
              overlay={overlay}
              onUpdate={onTextUpdate}
              onRemove={onTextRemove}
              containerRef={canvasRef}
            />
          </div>
        ))}
      </div>
    </DndProvider>
  );
}
