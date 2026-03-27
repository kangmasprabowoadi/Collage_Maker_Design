import { useState } from 'react';
import { Download, Type, Image as ImageIcon, Trash2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { TemplateSelector, type TemplateType } from './components/TemplateSelector';
import { CollageCanvas } from './components/CollageCanvas';
import { TextControls, type TextOverlay } from './components/TextOverlayEditor';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

interface CollageImage {
  id: string;
  url: string;
  slot: number;
}

export default function App() {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('grid-2x2');
  const [images, setImages] = useState<CollageImage[]>([]);
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);

  const handleImageAdd = (file: File, slotIndex: number) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const newImage: CollageImage = {
        id: `img-${Date.now()}-${slotIndex}`,
        url: e.target?.result as string,
        slot: slotIndex
      };
      setImages(prev => [...prev.filter(img => img.slot !== slotIndex), newImage]);
      toast.success('Image added to collage');
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = (slotIndex: number) => {
    setImages(prev => prev.filter(img => img.slot !== slotIndex));
    toast.success('Image removed');
  };

  const handleImageMove = (fromSlot: number, toSlot: number) => {
    setImages(prev => {
      const newImages = [...prev];
      const fromImage = newImages.find(img => img.slot === fromSlot);
      const toImage = newImages.find(img => img.slot === toSlot);
      
      if (fromImage) {
        fromImage.slot = toSlot;
      }
      if (toImage) {
        toImage.slot = fromSlot;
      }
      
      return newImages;
    });
  };

  const handleAddText = () => {
    const newText: TextOverlay = {
      id: `text-${Date.now()}`,
      text: 'New Text',
      x: 50,
      y: 50,
      fontSize: 32,
      color: '#ffffff',
      fontWeight: 700
    };
    setTextOverlays(prev => [...prev, newText]);
    setSelectedTextId(newText.id);
    toast.success('Text overlay added');
  };

  const handleTextUpdate = (id: string, updates: Partial<TextOverlay>) => {
    setTextOverlays(prev => 
      prev.map(overlay => 
        overlay.id === id ? { ...overlay, ...updates } : overlay
      )
    );
  };

  const handleTextRemove = (id: string) => {
    setTextOverlays(prev => prev.filter(overlay => overlay.id !== id));
    if (selectedTextId === id) {
      setSelectedTextId(null);
    }
    toast.success('Text overlay removed');
  };

  const handleClearAll = () => {
    setImages([]);
    setTextOverlays([]);
    setSelectedTextId(null);
    toast.success('Collage cleared');
  };

  const handleExport = async () => {
    const canvas = document.getElementById('collage-canvas');
    if (!canvas) return;

    try {
      const exportCanvas = await html2canvas(canvas, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      exportCanvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.download = `collage-${Date.now()}.png`;
          link.href = url;
          link.click();
          URL.revokeObjectURL(url);
          toast.success('Collage downloaded!');
        }
      });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export collage');
    }
  };

  const selectedTextOverlay = textOverlays.find(t => t.id === selectedTextId) || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4 md:p-8">
      <Toaster />
      
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Collage Maker
          </h1>
          <p className="text-gray-600">Create stunning photo collages with custom layouts and text overlays</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="p-4">
              <Tabs defaultValue="templates" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="templates">
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Layout
                  </TabsTrigger>
                  <TabsTrigger value="text">
                    <Type className="w-4 h-4 mr-2" />
                    Text
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="templates" className="space-y-4 mt-4">
                  <TemplateSelector
                    selectedTemplate={selectedTemplate}
                    onSelectTemplate={setSelectedTemplate}
                  />
                  
                  <div className="pt-4 border-t space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={handleClearAll}
                      disabled={images.length === 0 && textOverlays.length === 0}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear All
                    </Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="text" className="space-y-4 mt-4">
                  <Button onClick={handleAddText} className="w-full">
                    <Type className="w-4 h-4 mr-2" />
                    Add Text Overlay
                  </Button>
                  
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Text Overlays ({textOverlays.length})</h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {textOverlays.map((overlay) => (
                        <div
                          key={overlay.id}
                          className={`p-2 rounded border cursor-pointer transition-colors ${
                            selectedTextId === overlay.id 
                              ? 'border-blue-500 bg-blue-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedTextId(overlay.id)}
                        >
                          <p className="text-sm truncate">{overlay.text || 'Empty text'}</p>
                        </div>
                      ))}
                      {textOverlays.length === 0 && (
                        <p className="text-sm text-gray-500 text-center py-4">No text overlays yet</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <TextControls
                      overlay={selectedTextOverlay}
                      onUpdate={handleTextUpdate}
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </Card>

            <Card className="p-4">
              <Button onClick={handleExport} className="w-full" size="lg">
                <Download className="w-4 h-4 mr-2" />
                Download Collage
              </Button>
              <p className="text-xs text-gray-500 text-center mt-2">
                Export as PNG image
              </p>
            </Card>
          </div>

          {/* Canvas */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <CollageCanvas
                template={selectedTemplate}
                images={images}
                textOverlays={textOverlays}
                onImageAdd={handleImageAdd}
                onImageRemove={handleImageRemove}
                onImageMove={handleImageMove}
                onTextUpdate={handleTextUpdate}
                onTextRemove={handleTextRemove}
                selectedTextId={selectedTextId}
                onTextSelect={setSelectedTextId}
              />
            </Card>
            
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-medium text-blue-900 mb-2">Quick Tips</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Click "Add Image" in any slot to upload photos</li>
                <li>• Drag images between slots to rearrange</li>
                <li>• Double-click text overlays to edit them</li>
                <li>• Drag text overlays to reposition them</li>
                <li>• Choose different layouts from the sidebar</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
