import { useState, useRef } from 'react';
import { GestureResponderEvent } from 'react-native';

// Define types
export interface Point {
  x: number;
  y: number;
}

export interface DrawPath {
  id: string;
  color: string;
  width: number;
  d: string;
  points: Point[];
  opacity?: number;
  mode?: string;
}

interface UseDrawingOptions {
  defaultColor?: string;
  defaultWidth?: number;
  defaultMode?: string;
}

interface TouchHandlers {
  onTouchStart: (event: GestureResponderEvent) => void;
  onTouchMove: (event: GestureResponderEvent) => void;
  onTouchEnd: () => void;
}

/**
 * Custom hook for drawing functionality
 * @param options Configuration options
 * @returns Drawing state and functions
 */
const useDrawing = (options: UseDrawingOptions = {}) => {
  const {
    defaultColor = '#000000',
    defaultWidth = 3,
    defaultMode = 'pen',
  } = options;

  // Drawing state
  const [paths, setPaths] = useState<DrawPath[]>([]);
  const [currentPath, setCurrentPath] = useState<DrawPath | null>(null);
  const [strokeColor, setStrokeColor] = useState<string>(defaultColor);
  const [strokeWidth, setStrokeWidth] = useState<number>(defaultWidth);
  const [drawMode, setDrawMode] = useState<string>(defaultMode);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  // Start drawing a new path
  const startDrawing = (point: Point | null) => {
    if (!point) return;
    
    setIsDrawing(true);
    setCurrentPath({
      id: Date.now().toString(),
      color: drawMode === 'eraser' ? '#FFFFFF' : strokeColor,
      width: strokeWidth,
      opacity: drawMode === 'highlighter' ? 0.4 : 1,
      mode: drawMode,
      d: `M ${point.x} ${point.y}`,
      points: [point]
    });
  };

  // Continue drawing the current path
  const continueDrawing = (point: Point | null) => {
    if (!isDrawing || !currentPath || !point) return;
    
    const newPoints = [...currentPath.points, point];
    const newPath = `${currentPath.d} L ${point.x} ${point.y}`;
    
    setCurrentPath({
      ...currentPath,
      d: newPath,
      points: newPoints
    });
  };

  // End drawing the current path
  const endDrawing = () => {
    if (isDrawing && currentPath) {
      setPaths([...paths, currentPath]);
      setCurrentPath(null);
      setIsDrawing(false);
    }
  };

  // Clear all paths
  const clearDrawing = () => {
    setPaths([]);
    setCurrentPath(null);
    setIsDrawing(false);
  };

  // Undo the last path
  const undoLastPath = () => {
    if (paths.length > 0) {
      const newPaths = [...paths];
      newPaths.pop();
      setPaths(newPaths);
    }
  };

  // Export drawing as SVG string
  const exportAsSVG = (width: number, height: number): string => {
    let svgContent = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
    
    // Add all paths
    paths.forEach(path => {
      svgContent += `<path d="${path.d}" stroke="${path.color}" stroke-width="${path.width}" 
        stroke-linecap="round" stroke-linejoin="round" fill="none" 
        stroke-opacity="${path.opacity || 1}" />`;
    });
    
    svgContent += '</svg>';
    return svgContent;
  };

  // Get point from touch event
  const getPointFromEvent = (event: GestureResponderEvent): Point | null => {
    if (!event || !event.nativeEvent) return null;
    
    const { locationX, locationY } = event.nativeEvent;
    return { x: locationX, y: locationY };
  };

  // Event handlers for components
  const touchHandlers: TouchHandlers = {
    onTouchStart: (event: GestureResponderEvent) => {
      const point = getPointFromEvent(event);
      startDrawing(point);
    },
    onTouchMove: (event: GestureResponderEvent) => {
      const point = getPointFromEvent(event);
      continueDrawing(point);
    },
    onTouchEnd: () => {
      endDrawing();
    }
  };

  return {
    // State
    paths,
    currentPath,
    strokeColor,
    strokeWidth,
    drawMode,
    isDrawing,
    
    // Setters
    setStrokeColor,
    setStrokeWidth,
    setDrawMode,
    setPaths,
    
    // Drawing functions
    startDrawing,
    continueDrawing,
    endDrawing,
    clearDrawing,
    undoLastPath,
    exportAsSVG,
    
    // Event handlers for components
    touchHandlers,
  };
};

export default useDrawing;