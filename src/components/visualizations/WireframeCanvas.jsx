import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Layers3,
  MousePointer2,
  Move,
  Redo2,
  RotateCcw,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  Undo2,
  LayoutTemplate,
  Circle,
  Image,
  Menu,
  Monitor,
  Square
} from 'lucide-react';

const DEVICE_PRESETS = {
  desktop: { width: 1280, height: 900, label: 'Desktop' },
  tablet: { width: 900, height: 1200, label: 'Tablet' },
  mobile: { width: 390, height: 844, label: 'Mobile' }
};

const TOOLBAR_ITEMS = [
  { id: 'select', label: 'Select', icon: MousePointer2 },
  { id: 'rectangle', label: 'Box', icon: Square },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'image', label: 'Image', icon: Image },
  { id: 'navbar', label: 'Nav', icon: Menu }
];

const COLORS = {
  canvas: '#f8fafc',
  grid: '#e2e8f0',
  frame: '#cbd5e1',
  stroke: '#334155',
  selected: '#2563eb',
  text: '#0f172a',
  muted: '#64748b',
  fill: '#ffffff',
  fillSoft: '#f1f5f9',
  highlight: 'rgba(37, 99, 235, 0.12)'
};

const STORAGE_PREFIX = 'protoflow-wireframe';

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const deepClone = value => JSON.parse(JSON.stringify(value));

const getDevicePreset = deviceType => DEVICE_PRESETS[deviceType] || DEVICE_PRESETS.desktop;

const normalizeRect = (start, end) => {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const width = Math.max(Math.abs(end.x - start.x), 1);
  const height = Math.max(Math.abs(end.y - start.y), 1);

  return { x, y, width, height };
};

const buildTextLines = (text, maxWidth) => {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];

  const lines = [];
  let currentLine = words[0];

  for (let index = 1; index < words.length; index += 1) {
    const nextLine = `${currentLine} ${words[index]}`;
    if (nextLine.length > Math.max(8, Math.floor(maxWidth / 9))) {
      lines.push(currentLine);
      currentLine = words[index];
    } else {
      currentLine = nextLine;
    }
  }

  lines.push(currentLine);
  return lines;
};

const elementLabel = element => element.label || element.text || element.title || element.type;

const buildElement = ({ type, x, y, width, height, label, text, fill, stroke, id }) => ({
  id: id || createId(),
  type,
  x,
  y,
  width,
  height,
  label: label || text || '',
  text: text || label || '',
  fill,
  stroke
});

const screenSectionToElements = (screen, devicePreset) => {
  const { width, height } = devicePreset;
  const margin = 28;
  const elements = [];
  const screenTitle = screen?.title || screen?.name || screen?.label || 'Generated screen';
  const sections = Array.isArray(screen?.sections) ? screen.sections : [];

  elements.push(
    buildElement({
      type: 'navbar',
      x: 0,
      y: 0,
      width,
      height: 72,
      label: screenTitle,
      fill: '#0f172a',
      stroke: '#0f172a'
    })
  );

  let cursorY = 96;

  if (sections.length === 0) {
    elements.push(
      buildElement({
        type: 'rectangle',
        x: margin,
        y: cursorY,
        width: width - margin * 2,
        height: 180,
        label: 'Hero content',
        fill: '#e2e8f0'
      })
    );
    elements.push(
      buildElement({
        type: 'rectangle',
        x: margin,
        y: cursorY + 214,
        width: (width - margin * 3) / 2,
        height: 120,
        label: 'Feature card',
        fill: '#f8fafc'
      })
    );
    elements.push(
      buildElement({
        type: 'rectangle',
        x: margin + (width - margin * 3) / 2 + margin,
        y: cursorY + 214,
        width: (width - margin * 3) / 2,
        height: 120,
        label: 'Feature card',
        fill: '#f8fafc'
      })
    );
    elements.push(
      buildElement({
        type: 'rectangle',
        x: margin,
        y: height - 108,
        width: width - margin * 2,
        height: 54,
        label: 'Footer',
        fill: '#cbd5e1'
      })
    );
    return elements;
  }

  sections.forEach((section, index) => {
    const sectionType = String(section.type || section.kind || section.name || 'content').toLowerCase();
    const sectionLabel = section.label || section.title || section.name || sectionType;
    const fullWidth = width - margin * 2;

    if (sectionType.includes('hero') || sectionType.includes('banner')) {
      elements.push(
        buildElement({
          type: 'rectangle',
          x: margin,
          y: cursorY,
          width: fullWidth,
          height: 180,
          label: sectionLabel,
          fill: '#e2e8f0'
        })
      );
      cursorY += 208;
      return;
    }

    if (sectionType.includes('sidebar')) {
      const sidebarWidth = Math.max(180, Math.floor(fullWidth * 0.28));
      elements.push(
        buildElement({
          type: 'rectangle',
          x: margin,
          y: cursorY,
          width: sidebarWidth,
          height: 280,
          label: sectionLabel,
          fill: '#f1f5f9'
        })
      );
      elements.push(
        buildElement({
          type: 'rectangle',
          x: margin + sidebarWidth + 16,
          y: cursorY,
          width: fullWidth - sidebarWidth - 16,
          height: 280,
          label: 'Main content',
          fill: '#ffffff'
        })
      );
      cursorY += 312;
      return;
    }

    if (sectionType.includes('feature') || sectionType.includes('card') || sectionType.includes('grid')) {
      const cardWidth = (fullWidth - 32) / 3;
      const x = margin + (index % 3) * (cardWidth + 16);
      if (index % 3 === 0 && index > 0) {
        cursorY += 144;
      }
      elements.push(
        buildElement({
          type: 'rectangle',
          x,
          y: cursorY,
          width: cardWidth,
          height: 112,
          label: sectionLabel,
          fill: '#f8fafc'
        })
      );
      if (index % 3 === 2) {
        cursorY += 144;
      }
      return;
    }

    if (sectionType.includes('footer')) {
      elements.push(
        buildElement({
          type: 'rectangle',
          x: margin,
          y: height - 100,
          width: fullWidth,
          height: 52,
          label: sectionLabel,
          fill: '#cbd5e1'
        })
      );
      return;
    }

    const blockHeight = sectionType.includes('form') ? 160 : 108;
    elements.push(
      buildElement({
        type: 'rectangle',
        x: margin,
        y: cursorY,
        width: fullWidth,
        height: blockHeight,
        label: sectionLabel,
        fill: '#ffffff'
      })
    );
    cursorY += blockHeight + 24;
  });

  return elements;
};

const getElementBounds = element => {
  if (!element) return null;

  return {
    left: element.x,
    top: element.y,
    right: element.x + element.width,
    bottom: element.y + element.height
  };
};

const pointInCircle = (point, element) => {
  const centerX = element.x + element.width / 2;
  const centerY = element.y + element.height / 2;
  const radiusX = element.width / 2;
  const radiusY = element.height / 2;
  const normalizedX = (point.x - centerX) / radiusX;
  const normalizedY = (point.y - centerY) / radiusY;
  return normalizedX * normalizedX + normalizedY * normalizedY <= 1;
};

const pointInElement = (point, element) => {
  if (!element) return false;
  if (element.type === 'circle') {
    return pointInCircle(point, element);
  }

  const bounds = getElementBounds(element);
  return point.x >= bounds.left && point.x <= bounds.right && point.y >= bounds.top && point.y <= bounds.bottom;
};

const duplicateElement = element => ({
  ...deepClone(element),
  id: createId(),
  x: element.x + 20,
  y: element.y + 20,
  label: element.label || element.text || ''
});

const createDraftElement = (tool, startPoint, endPoint, devicePreset) => {
  const box = normalizeRect(startPoint, endPoint);

  if (tool === 'navbar') {
    return buildElement({
      type: 'navbar',
      x: 0,
      y: clamp(startPoint.y - 36, 0, devicePreset.height - 72),
      width: devicePreset.width,
      height: 72,
      label: 'Navigation',
      fill: '#0f172a',
      stroke: '#0f172a'
    });
  }

  if (tool === 'text') {
    return buildElement({
      type: 'text',
      x: box.x,
      y: box.y,
      width: Math.max(box.width, 140),
      height: Math.max(box.height, 48),
      label: 'Double-click to edit text',
      fill: 'transparent',
      stroke: '#94a3b8'
    });
  }

  if (tool === 'image') {
    return buildElement({
      type: 'image',
      x: box.x,
      y: box.y,
      width: Math.max(box.width, 180),
      height: Math.max(box.height, 120),
      label: 'Image placeholder',
      fill: '#f8fafc',
      stroke: '#94a3b8'
    });
  }

  if (tool === 'circle') {
    return buildElement({
      type: 'circle',
      x: box.x,
      y: box.y,
      width: Math.max(box.width, 56),
      height: Math.max(box.height, 56),
      label: 'Circle',
      fill: '#ffffff',
      stroke: '#94a3b8'
    });
  }

  return buildElement({
    type: 'rectangle',
    x: box.x,
    y: box.y,
    width: Math.max(box.width, tool === 'navbar' ? devicePreset.width : 120),
    height: Math.max(box.height, tool === 'navbar' ? 72 : 80),
    label: tool === 'rectangle' ? 'Box' : 'Component',
    fill: '#ffffff',
    stroke: '#94a3b8'
  });
};

const WireframeCanvas = ({
  projectType = 'web',
  generatedScreens = [],
  onSave
}) => {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStateRef = useRef(null);
  const draftStartRef = useRef(null);
  const initializedRef = useRef(false);
  const dirtyRef = useRef(false);
  const storageKey = `${STORAGE_PREFIX}:${projectType}`;

  const [deviceType, setDeviceType] = useState('desktop');
  const [selectedTool, setSelectedTool] = useState('select');
  const [elements, setElements] = useState([]);
  const [draftElement, setDraftElement] = useState(null);
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [activeScreenIndex, setActiveScreenIndex] = useState(0);
  const [canvasZoom, setCanvasZoom] = useState(1.2);
  const [isPropertiesCollapsed, setIsPropertiesCollapsed] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Choose a tool, then drag on the canvas to create a wireframe element.');

  const devicePreset = useMemo(() => getDevicePreset(deviceType), [deviceType]);
  const generatedPreview = useMemo(() => {
    if (!Array.isArray(generatedScreens) || generatedScreens.length === 0) {
      return [];
    }

    const screen = generatedScreens[clamp(activeScreenIndex, 0, generatedScreens.length - 1)];
    return screenSectionToElements(screen, devicePreset);
  }, [activeScreenIndex, devicePreset, generatedScreens]);

  const selectedElement = useMemo(
    () => elements.find(element => element.id === selectedElementId) || null,
    [elements, selectedElementId]
  );

  const loadDesignFromStorage = () => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) {
        return null;
      }

      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.elements)) {
        return null;
      }

      return {
        deviceType: parsed.deviceType || 'desktop',
        elements: parsed.elements,
        selectedTool: parsed.selectedTool || 'select',
        activeScreenIndex: typeof parsed.activeScreenIndex === 'number' ? parsed.activeScreenIndex : 0
      };
    } catch (error) {
      console.warn('Failed to load wireframe design:', error);
      return null;
    }
  };

  const persistDesign = nextElements => {
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          deviceType,
          selectedTool,
          activeScreenIndex,
          elements: nextElements,
          updatedAt: new Date().toISOString()
        })
      );
    } catch (error) {
      console.warn('Failed to persist wireframe design:', error);
    }
  };

  useEffect(() => {
    const saved = loadDesignFromStorage();

    if (saved) {
      setDeviceType(saved.deviceType);
      setElements(saved.elements);
      setSelectedTool(saved.selectedTool);
      setActiveScreenIndex(saved.activeScreenIndex);
      initializedRef.current = true;
      return;
    }

    if (generatedPreview.length > 0) {
      setElements(generatedPreview);
      initializedRef.current = true;
      return;
    }

    const starterLayout = screenSectionToElements({ title: 'Starter layout', sections: [] }, devicePreset);
    setElements(starterLayout);
    initializedRef.current = true;
  }, []);

  useEffect(() => {
    if (!initializedRef.current || !dirtyRef.current) {
      return;
    }

    persistDesign(elements);
  }, [elements, deviceType, selectedTool, activeScreenIndex]);

  useEffect(() => {
    if (!Array.isArray(generatedScreens) || generatedScreens.length === 0 || dirtyRef.current) {
      return;
    }

    const screenElements = generatedPreview.length > 0 ? generatedPreview : screenSectionToElements({ title: 'Generated screen', sections: [] }, devicePreset);
    setElements(screenElements);
    setSelectedElementId(null);
    setStatusMessage('Loaded generated screen content into the canvas.');
  }, [devicePreset, generatedPreview, generatedScreens]);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    const drawGrid = () => {
      const gridSize = 24;
      context.save();
      context.fillStyle = COLORS.canvas;
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.strokeStyle = COLORS.grid;
      context.lineWidth = 1;

      for (let x = 0; x <= canvas.width; x += gridSize) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, canvas.height);
        context.stroke();
      }

      for (let y = 0; y <= canvas.height; y += gridSize) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(canvas.width, y);
        context.stroke();
      }

      context.restore();
    };

    const drawText = (text, x, y, maxWidth, align = 'center', color = COLORS.text, font = '600 14px Inter, system-ui, sans-serif') => {
      context.save();
      context.fillStyle = color;
      context.font = font;
      context.textAlign = align;
      context.textBaseline = 'middle';

      const lines = buildTextLines(text, maxWidth);
      const lineHeight = 18;
      const startY = y - ((lines.length - 1) * lineHeight) / 2;

      lines.forEach((line, index) => {
        context.fillText(line, x, startY + index * lineHeight);
      });

      context.restore();
    };

    const drawElement = element => {
      const isSelected = element.id === selectedElementId;
      const strokeColor = isSelected ? COLORS.selected : element.stroke || COLORS.stroke;
      const fillColor = element.fill || COLORS.fill;

      context.save();
      context.lineWidth = isSelected ? 3 : 1.5;
      context.strokeStyle = strokeColor;

      if (element.type === 'circle') {
        context.beginPath();
        context.ellipse(
          element.x + element.width / 2,
          element.y + element.height / 2,
          element.width / 2,
          element.height / 2,
          0,
          0,
          Math.PI * 2
        );
        context.fillStyle = fillColor;
        context.fill();
        context.stroke();
      } else if (element.type === 'navbar') {
        context.fillStyle = fillColor;
        context.fillRect(element.x, element.y, element.width, element.height);
        context.strokeRect(element.x, element.y, element.width, element.height);
        context.fillStyle = '#ffffff';
        context.font = '700 16px Inter, system-ui, sans-serif';
        context.textAlign = 'left';
        context.textBaseline = 'middle';
        context.fillText(elementLabel(element), 20, element.y + element.height / 2);
        context.fillStyle = 'rgba(255,255,255,0.7)';
        context.font = '500 12px Inter, system-ui, sans-serif';
        context.fillText('Wireframe navigation', 20, element.y + element.height / 2 + 20);
      } else if (element.type === 'image') {
        context.fillStyle = fillColor;
        context.fillRect(element.x, element.y, element.width, element.height);
        context.strokeRect(element.x, element.y, element.width, element.height);
        context.strokeStyle = strokeColor;
        context.beginPath();
        context.moveTo(element.x + 16, element.y + 16);
        context.lineTo(element.x + element.width - 16, element.y + element.height - 16);
        context.moveTo(element.x + element.width - 16, element.y + 16);
        context.lineTo(element.x + 16, element.y + element.height - 16);
        context.stroke();
        drawText(elementLabel(element), element.x + element.width / 2, element.y + element.height / 2 + 42, element.width - 20, 'center', COLORS.muted, '500 13px Inter, system-ui, sans-serif');
      } else if (element.type === 'text') {
        context.fillStyle = '#ffffff';
        context.fillRect(element.x, element.y, element.width, element.height);
        context.strokeRect(element.x, element.y, element.width, element.height);
        drawText(elementLabel(element), element.x + element.width / 2, element.y + element.height / 2, element.width - 20, 'center', COLORS.text, '600 15px Inter, system-ui, sans-serif');
      } else {
        context.fillStyle = fillColor;
        context.fillRect(element.x, element.y, element.width, element.height);
        context.strokeRect(element.x, element.y, element.width, element.height);
        drawText(elementLabel(element), element.x + element.width / 2, element.y + element.height / 2, element.width - 24, 'center', COLORS.text, '600 14px Inter, system-ui, sans-serif');
      }

      if (isSelected) {
        context.save();
        context.strokeStyle = COLORS.selected;
        context.setLineDash([8, 4]);
        context.lineWidth = 2;
        context.strokeRect(element.x - 4, element.y - 4, element.width + 8, element.height + 8);
        context.setLineDash([]);

        const handleSize = 7;
        const handles = [
          { x: element.x - handleSize, y: element.y - handleSize },
          { x: element.x + element.width / 2 - handleSize / 2, y: element.y - handleSize },
          { x: element.x + element.width, y: element.y - handleSize },
          { x: element.x - handleSize, y: element.y + element.height / 2 - handleSize / 2 },
          { x: element.x + element.width, y: element.y + element.height / 2 - handleSize / 2 },
          { x: element.x - handleSize, y: element.y + element.height },
          { x: element.x + element.width / 2 - handleSize / 2, y: element.y + element.height },
          { x: element.x + element.width, y: element.y + element.height }
        ];

        context.fillStyle = '#ffffff';
        context.strokeStyle = COLORS.selected;
        handles.forEach(handle => {
          context.fillRect(handle.x, handle.y, handleSize, handleSize);
          context.strokeRect(handle.x, handle.y, handleSize, handleSize);
        });
        context.restore();
      }

      context.restore();
    };

    const drawCanvas = () => {
      drawGrid();

      elements.forEach(drawElement);

      if (draftElement) {
        context.save();
        context.globalAlpha = 0.45;
        drawElement(draftElement);
        context.restore();
      }

      if (devicePreset.width && devicePreset.height) {
        context.save();
        context.strokeStyle = COLORS.frame;
        context.lineWidth = 4;
        context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
        context.restore();
      }
    };

    drawCanvas();
  }, [devicePreset.height, devicePreset.width, draftElement, elements, selectedElementId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const handleKeyDown = event => {
      const hasModifier = event.metaKey || event.ctrlKey;

      if (hasModifier && event.key.toLowerCase() === 'z') {
        if (event.shiftKey) {
          setStatusMessage('Redo is not yet available in this version.');
        } else {
          setStatusMessage('Undo is not yet available in this version.');
        }
        return;
      }

      if (!selectedElementId) {
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        deleteSelectedElement();
        return;
      }

      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        const nudge = event.shiftKey ? 12 : 2;
        const delta = {
          x: event.key === 'ArrowLeft' ? -nudge : event.key === 'ArrowRight' ? nudge : 0,
          y: event.key === 'ArrowUp' ? -nudge : event.key === 'ArrowDown' ? nudge : 0
        };

        setElements(previous => previous.map(element => {
          if (element.id !== selectedElementId) {
            return element;
          }

          return {
            ...element,
            x: clamp(element.x + delta.x, 0, Math.max(0, devicePreset.width - element.width)),
            y: clamp(element.y + delta.y, 0, Math.max(0, devicePreset.height - element.height))
          };
        }));
        dirtyRef.current = true;
        setStatusMessage('Moved the selected element with the keyboard.');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [devicePreset.height, devicePreset.width, selectedElementId]);

  useEffect(() => {
    const handlePointerMove = event => {
      if (!canvasRef.current) {
        return;
      }

      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const point = {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
      };

      if (isDrawingRef.current && draftStartRef.current) {
        const nextDraft = createDraftElement(selectedTool, draftStartRef.current, point, devicePreset);
        setDraftElement(nextDraft);
      }

      if (isDraggingRef.current && dragStateRef.current) {
        const { elementId, offsetX, offsetY, originalX, originalY, width, height } = dragStateRef.current;
        const nextX = clamp(point.x - offsetX, 0, Math.max(0, devicePreset.width - width));
        const nextY = clamp(point.y - offsetY, 0, Math.max(0, devicePreset.height - height));

        setElements(previous => previous.map(element => {
          if (element.id !== elementId) {
            return element;
          }

          return { ...element, x: nextX, y: nextY };
        }));

        setStatusMessage(`Moving element from ${Math.round(originalX)}, ${Math.round(originalY)} to ${Math.round(nextX)}, ${Math.round(nextY)}.`);
      }
    };

    const handlePointerUp = () => {
      if (isDrawingRef.current) {
        isDrawingRef.current = false;

        if (draftElement) {
          let nextElement = deepClone(draftElement);

          if (nextElement.type === 'text') {
            const nextText = window.prompt('Edit text', nextElement.label || nextElement.text || 'Text block');
            if (nextText === null) {
              setDraftElement(null);
              return;
            }
            nextElement.label = nextText || 'Text block';
            nextElement.text = nextElement.label;
          }

          setElements(previous => {
            const nextElements = [...previous, nextElement];
            dirtyRef.current = true;
            persistDesign(nextElements);
            if (onSave) {
              onSave({
                deviceType,
                elements: nextElements,
                selectedTool,
                activeScreenIndex,
                savedAt: new Date().toISOString()
              });
            }
            return nextElements;
          });
          setSelectedElementId(nextElement.id);
          setStatusMessage(`Added a ${nextElement.type} element.`);
        }

        setDraftElement(null);
        draftStartRef.current = null;
      }

      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        dragStateRef.current = null;
        dirtyRef.current = true;
        persistDesign(elements);
        setStatusMessage('Updated the selected element position.');
      }
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
    };
  }, [activeScreenIndex, devicePreset, draftElement, deviceType, elements, onSave, selectedTool, selectedTool, persistDesign]);

  const getCanvasPoint = event => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  };

  const handleMouseDown = event => {
    const point = getCanvasPoint(event);
    if (!point) {
      return;
    }

    const hitElement = [...elements].reverse().find(element => pointInElement(point, element));

    if (hitElement) {
      setSelectedElementId(hitElement.id);
      isDraggingRef.current = true;
      dragStateRef.current = {
        elementId: hitElement.id,
        offsetX: point.x - hitElement.x,
        offsetY: point.y - hitElement.y,
        originalX: hitElement.x,
        originalY: hitElement.y,
        width: hitElement.width,
        height: hitElement.height
      };
      setSelectedTool('select');
      setStatusMessage(`Selected ${elementLabel(hitElement)}.`);
      return;
    }

    setSelectedElementId(null);

    if (selectedTool === 'select') {
      return;
    }

    isDrawingRef.current = true;
    draftStartRef.current = point;
    setDraftElement(createDraftElement(selectedTool, point, point, devicePreset));
    setStatusMessage(`Drawing a new ${selectedTool} element.`);
  };

  const commitElements = nextElements => {
    dirtyRef.current = true;
    setElements(nextElements);
    persistDesign(nextElements);
    if (onSave) {
      onSave({
        deviceType,
        elements: nextElements,
        selectedTool,
        activeScreenIndex,
        savedAt: new Date().toISOString()
      });
    }
  };

  const deleteSelectedElement = () => {
    if (!selectedElementId) {
      return;
    }

    const nextElements = elements.filter(element => element.id !== selectedElementId);
    commitElements(nextElements);
    setSelectedElementId(null);
    setStatusMessage('Deleted the selected element.');
  };

  const duplicateSelectedElement = () => {
    if (!selectedElement) {
      return;
    }

    const duplicated = duplicateElement(selectedElement);
    const nextElements = [...elements, duplicated];
    commitElements(nextElements);
    setSelectedElementId(duplicated.id);
    setStatusMessage('Duplicated the selected element.');
  };

  const editSelectedText = () => {
    if (!selectedElement) {
      return;
    }

    const currentText = selectedElement.label || selectedElement.text || 'Text block';
    const nextText = window.prompt('Edit text', currentText);
    if (nextText === null) {
      return;
    }

    const nextElements = elements.map(element => {
      if (element.id !== selectedElement.id) {
        return element;
      }

      return {
        ...element,
        label: nextText || 'Text block',
        text: nextText || 'Text block'
      };
    });

    commitElements(nextElements);
    setStatusMessage('Updated the selected text element.');
  };

  const loadGeneratedScreen = index => {
    if (!Array.isArray(generatedScreens) || generatedScreens.length === 0) {
      return;
    }

    const nextIndex = clamp(index, 0, generatedScreens.length - 1);
    const nextElements = screenSectionToElements(generatedScreens[nextIndex], devicePreset);
    dirtyRef.current = false;
    setActiveScreenIndex(nextIndex);
    setElements(nextElements);
    setSelectedElementId(null);
    setStatusMessage(`Loaded generated screen ${nextIndex + 1} of ${generatedScreens.length}.`);
  };

  const addCommonLayouts = () => {
    const baseY = 96;
    const nextElements = [
      buildElement({
        type: 'navbar',
        x: 0,
        y: 0,
        width: devicePreset.width,
        height: 72,
        label: 'Navigation',
        fill: '#0f172a',
        stroke: '#0f172a'
      }),
      buildElement({
        type: 'rectangle',
        x: 28,
        y: baseY,
        width: devicePreset.width - 56,
        height: 180,
        label: 'Hero section',
        fill: '#e2e8f0'
      }),
      buildElement({
        type: 'rectangle',
        x: 28,
        y: baseY + 208,
        width: (devicePreset.width - 72) / 2,
        height: 124,
        label: 'Feature card',
        fill: '#ffffff'
      }),
      buildElement({
        type: 'rectangle',
        x: 44 + (devicePreset.width - 72) / 2,
        y: baseY + 208,
        width: (devicePreset.width - 72) / 2,
        height: 124,
        label: 'Feature card',
        fill: '#ffffff'
      }),
      buildElement({
        type: 'rectangle',
        x: 28,
        y: devicePreset.height - 110,
        width: devicePreset.width - 56,
        height: 54,
        label: 'Footer',
        fill: '#cbd5e1'
      })
    ];

    commitElements(nextElements);
    setSelectedElementId(null);
    setStatusMessage('Inserted a common wireframe layout.');
  };

  const clearCanvas = () => {
    commitElements([]);
    setSelectedElementId(null);
    setDraftElement(null);
    dirtyRef.current = true;
    setStatusMessage('Cleared the wireframe canvas.');
  };

  const switchDeviceType = nextDevice => {
    const nextPreset = getDevicePreset(nextDevice);
    setDeviceType(nextDevice);

    if (!dirtyRef.current && Array.isArray(generatedScreens) && generatedScreens.length > 0) {
      const nextElements = screenSectionToElements(generatedScreens[activeScreenIndex] || generatedScreens[0], nextPreset);
      setElements(nextElements);
      setSelectedElementId(null);
      setStatusMessage(`Switched to ${nextPreset.label} and refreshed the generated screen.`);
      return;
    }

    if (!dirtyRef.current && elements.length === 0) {
      setElements(screenSectionToElements({ title: 'Starter layout', sections: [] }, nextPreset));
    }

    setStatusMessage(`Switched the canvas to ${nextPreset.label}.`);
  };

  const exportWireframe = () => {
    const payload = {
      projectType,
      deviceType,
      activeScreenIndex,
      elements,
      exportedAt: new Date().toISOString()
    };

    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `wireframe-${projectType}-${deviceType}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.warn('Failed to export wireframe:', error);
    }

    persistDesign(elements);
    if (onSave) {
      onSave(payload);
    }
    setStatusMessage('Exported the current wireframe design.');
  };

  const canvasWidth = devicePreset.width;
  const canvasHeight = devicePreset.height;
  const canvasDisplayWidth = Math.round(canvasWidth * canvasZoom);
  const canvasDisplayHeight = Math.round(canvasHeight * canvasZoom);

  return (
    <div className="w-full bg-slate-50">
      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Wireframe Designer</h3>
            <p className="text-sm text-slate-500">Build layouts, move components, edit text, and export the result.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => switchDeviceType('desktop')}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${deviceType === 'desktop' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              <Monitor size={16} />
              Desktop
            </button>
            <button
              onClick={() => switchDeviceType('tablet')}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${deviceType === 'tablet' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              <Tablet size={16} />
              Tablet
            </button>
            <button
              onClick={() => switchDeviceType('mobile')}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${deviceType === 'mobile' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              <Smartphone size={16} />
              Mobile
            </button>
          </div>
        </div>
      </div>

      <div className="relative grid gap-4 p-4 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <LayoutTemplate size={18} />
            <h4 className="font-semibold">Tools</h4>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {TOOLBAR_ITEMS.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedTool(item.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${selectedTool === item.id ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  <Icon size={15} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-2">
            <button
              onClick={addCommonLayouts}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <Layers3 size={16} />
              Add common layout
            </button>
            <button
              onClick={clearCanvas}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw size={16} />
              Clear canvas
            </button>
            <button
              onClick={exportWireframe}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
            >
              <Download size={16} />
              Save / export
            </button>
          </div>

          {Array.isArray(generatedScreens) && generatedScreens.length > 0 && (
            <div className="mt-6">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Layers3 size={15} />
                Generated screens
              </div>
              <div className="space-y-2">
                {generatedScreens.map((screen, index) => {
                  const title = screen.title || screen.name || screen.label || `Screen ${index + 1}`;
                  return (
                    <button
                      key={screen.id || `${title}-${index}`}
                      onClick={() => loadGeneratedScreen(index)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${activeScreenIndex === index ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                    >
                      <span className="truncate">{title}</span>
                      <span className="ml-2 rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold">
                        {index + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        <main className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:min-h-[calc(100vh-220px)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">Canvas</div>
              <p className="text-sm text-slate-500">Drag on empty space to draw. Click an element to select and drag it.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {devicePreset.label} {devicePreset.width} x {devicePreset.height}
              </div>
              <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600">
                <button
                  onClick={() => setCanvasZoom(current => clamp(Number((current - 0.1).toFixed(2)), 0.75, 2))}
                  className="rounded-full px-2 py-1 font-semibold hover:bg-slate-100"
                  type="button"
                >
                  -
                </button>
                <span className="min-w-[4rem] text-center font-medium">{Math.round(canvasZoom * 100)}%</span>
                <button
                  onClick={() => setCanvasZoom(current => clamp(Number((current + 0.1).toFixed(2)), 0.75, 2))}
                  className="rounded-full px-2 py-1 font-semibold hover:bg-slate-100"
                  type="button"
                >
                  +
                </button>
                <button
                  onClick={() => setCanvasZoom(1)}
                  className="ml-1 rounded-full px-2 py-1 font-semibold hover:bg-slate-100"
                  type="button"
                >
                  100%
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-4 xl:min-h-[calc(100vh-320px)]">
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              onMouseDown={handleMouseDown}
              onDoubleClick={() => {
                if (selectedElement && selectedElement.type === 'text') {
                  editSelectedText();
                }
              }}
              className="block rounded-xl bg-white shadow-[0_25px_70px_rgba(15,23,42,0.12)]"
              style={{
                width: `${canvasDisplayWidth}px`,
                height: `${canvasDisplayHeight}px`,
                minWidth: '100%',
                minHeight: '100%',
                cursor: isDraggingRef.current ? 'grabbing' : selectedTool === 'select' ? 'default' : 'crosshair'
              }}
            />
          </div>
        </main>

        <aside className={`fixed right-4 top-24 z-20 w-[320px] rounded-xl border border-slate-200 bg-white p-4 shadow-2xl transition-transform duration-300 xl:top-28 ${isPropertiesCollapsed ? 'translate-x-[calc(100%+1rem)]' : 'translate-x-0'}`}>
          <div className="mb-4 flex items-center justify-between gap-3 text-slate-900">
            <div className="flex items-center gap-2">
              <Move size={18} />
              <h4 className="font-semibold">Properties</h4>
            </div>
            <button
              onClick={() => setIsPropertiesCollapsed(current => !current)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              type="button"
            >
              {isPropertiesCollapsed ? 'Open' : 'Collapse'}
            </button>
          </div>

          <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">{statusMessage}</p>

          {selectedElement ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Selected element</div>
                <div className="mt-1 text-base font-semibold text-slate-900">{elementLabel(selectedElement)}</div>
                <div className="mt-2 text-sm text-slate-600">Type: {selectedElement.type}</div>
                <div className="mt-1 text-sm text-slate-600">
                  Position: {Math.round(selectedElement.x)}, {Math.round(selectedElement.y)}
                </div>
                <div className="mt-1 text-sm text-slate-600">
                  Size: {Math.round(selectedElement.width)} x {Math.round(selectedElement.height)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={duplicateSelectedElement}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Copy size={15} />
                  Duplicate
                </button>
                <button
                  onClick={deleteSelectedElement}
                  className="flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>

              <button
                onClick={editSelectedText}
                disabled={selectedElement.type !== 'text' && selectedElement.type !== 'navbar' && selectedElement.type !== 'rectangle' && selectedElement.type !== 'image'}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Edit label/text
              </button>

              <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-600">
                Keyboard shortcuts: delete or backspace removes the selected item. Arrow keys nudge it by 2px, or 12px with shift.
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
              Select an element to see its properties and edit it.
            </div>
          )}
        </aside>
      </div>

      <button
        onClick={() => setIsPropertiesCollapsed(current => !current)}
        className="fixed right-0 top-40 z-30 rounded-l-full border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700 shadow-lg hover:bg-slate-50"
        type="button"
      >
        {isPropertiesCollapsed ? 'Open properties' : 'Hide properties'}
      </button>
    </div>
  );
};

export default WireframeCanvas;