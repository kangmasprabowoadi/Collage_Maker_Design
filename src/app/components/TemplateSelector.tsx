import { LayoutGrid, Grid3x3, Grid2x2, Columns2, Square } from 'lucide-react';
import { Button } from './ui/button';

export type TemplateType = 'grid-2x2' | 'grid-3x3' | 'horizontal-3' | 'vertical-3' | 'asymmetric-1' | 'asymmetric-2';

interface Template {
  id: TemplateType;
  name: string;
  icon: React.ReactNode;
  gridAreas: string;
  gridTemplate: string;
  slots: number;
}

export const templates: Template[] = [
  {
    id: 'grid-2x2',
    name: '2x2 Grid',
    icon: <Grid2x2 className="w-4 h-4" />,
    gridAreas: `"a b" "c d"`,
    gridTemplate: 'repeat(2, 1fr) / repeat(2, 1fr)',
    slots: 4
  },
  {
    id: 'grid-3x3',
    name: '3x3 Grid',
    icon: <Grid3x3 className="w-4 h-4" />,
    gridAreas: `"a b c" "d e f" "g h i"`,
    gridTemplate: 'repeat(3, 1fr) / repeat(3, 1fr)',
    slots: 9
  },
  {
    id: 'horizontal-3',
    name: 'Horizontal 3',
    icon: <Columns2 className="w-4 h-4" />,
    gridAreas: `"a b c"`,
    gridTemplate: '1fr / repeat(3, 1fr)',
    slots: 3
  },
  {
    id: 'vertical-3',
    name: 'Vertical 3',
    icon: <LayoutGrid className="w-4 h-4" />,
    gridAreas: `"a" "b" "c"`,
    gridTemplate: 'repeat(3, 1fr) / 1fr',
    slots: 3
  },
  {
    id: 'asymmetric-1',
    name: 'Featured Left',
    icon: <Square className="w-4 h-4" />,
    gridAreas: `"a b" "a c"`,
    gridTemplate: 'repeat(2, 1fr) / repeat(2, 1fr)',
    slots: 3
  },
  {
    id: 'asymmetric-2',
    name: 'Featured Top',
    icon: <LayoutGrid className="w-4 h-4" />,
    gridAreas: `"a a" "b c"`,
    gridTemplate: 'repeat(2, 1fr) / repeat(2, 1fr)',
    slots: 3
  }
];

interface TemplateSelectorProps {
  selectedTemplate: TemplateType;
  onSelectTemplate: (template: TemplateType) => void;
}

export function TemplateSelector({ selectedTemplate, onSelectTemplate }: TemplateSelectorProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium">Templates</h3>
      <div className="grid grid-cols-2 gap-2">
        {templates.map((template) => (
          <Button
            key={template.id}
            variant={selectedTemplate === template.id ? 'default' : 'outline'}
            className="flex items-center gap-2 justify-start"
            onClick={() => onSelectTemplate(template.id)}
          >
            {template.icon}
            <span className="text-xs">{template.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
