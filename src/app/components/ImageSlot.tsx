import { useState, useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { X, Plus } from 'lucide-react';
import { Button } from './ui/button';

interface CollageImage {
  id: string;
  url: string;
  slot: number;
}

interface ImageSlotProps {
  slotIndex: number;
  image: CollageImage | null;
  onImageAdd: (file: File, slotIndex: number) => void;
  onImageRemove: (slotIndex: number) => void;
  onImageMove: (fromSlot: number, toSlot: number) => void;
  gridArea: string;
}

export function ImageSlot({ 
  slotIndex, 
  image, 
  onImageAdd, 
  onImageRemove,
  onImageMove,
  gridArea 
}: ImageSlotProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'image',
    item: { slotIndex },
    canDrag: !!image,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [image, slotIndex]);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'image',
    drop: (item: { slotIndex: number }) => {
      if (item.slotIndex !== slotIndex) {
        onImageMove(item.slotIndex, slotIndex);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }), [slotIndex]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageAdd(file, slotIndex);
    }
  };

  return (
    <div
      ref={(node) => drag(drop(node))}
      style={{ gridArea }}
      className={`relative bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden transition-all ${
        isOver ? 'border-blue-500 bg-blue-50' : ''
      } ${isDragging ? 'opacity-50' : ''}`}
    >
      {image ? (
        <>
          <img
            src={image.url}
            alt={`Collage slot ${slotIndex}`}
            className="w-full h-full object-cover cursor-move"
            draggable={false}
          />
          <Button
            size="icon"
            variant="destructive"
            className="absolute top-2 right-2 w-6 h-6 rounded-full"
            onClick={() => onImageRemove(slotIndex)}
          >
            <X className="w-3 h-3" />
          </Button>
        </>
      ) : (
        <div 
          className="w-full h-full flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="text-center">
            <Plus className="w-8 h-8 mx-auto text-gray-400" />
            <p className="text-xs text-gray-500 mt-2">Add Image</p>
          </div>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
