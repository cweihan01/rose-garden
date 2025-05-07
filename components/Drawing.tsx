import { Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';

import useDrawing, { DrawPath } from '../hooks/useDrawing';

interface DrawingProps {
  initialPaths?: DrawPath[];
  onSave?: (paths: DrawPath[]) => void;
  onClose?: () => void;
  className?: string;
  height?: number | string;
}

/**
 * A reusable drawing component that can be embedded in any view
 */
const Drawing: React.FC<DrawingProps> = ({
  initialPaths = [],
  onSave,
  onClose,
  className = '',
  height = 300,
}) => {
  // Initialize the drawing hook
  const drawing = useDrawing({
    defaultColor: '#000000',
    defaultWidth: 3,
    defaultMode: 'pen',
  });

  const [showControls, setShowControls] = useState<boolean>(true);

  // Load initial paths
  useEffect(() => {
    if (initialPaths.length > 0) {
      drawing.setPaths(initialPaths);
    }
  }, []);

  // Handle save action
  const handleSave = () => {
    if (onSave) {
      onSave(drawing.paths);
    }
  };

  return (
    <View
      className={`overflow-hidden rounded-lg border border-gray-200 bg-white ${className}`}
      style={{ height }}>
      {/* Drawing canvas */}
      <View className="flex-1" {...drawing.touchHandlers}>
        <Svg height="100%" width="100%">
          <G>
            {/* Render completed paths */}
            {drawing.paths.map((path) => (
              <Path
                key={path.id}
                d={path.d}
                stroke={path.color}
                strokeWidth={path.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeOpacity={path.opacity || 1}
              />
            ))}

            {/* Render current path being drawn */}
            {drawing.currentPath && (
              <Path
                d={drawing.currentPath.d}
                stroke={drawing.currentPath.color}
                strokeWidth={drawing.currentPath.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeOpacity={drawing.currentPath.opacity || 1}
              />
            )}
          </G>
        </Svg>

        {/* Toggle controls button */}
        <TouchableOpacity 
          className="absolute right-2 top-2 rounded-full border border-gray-200 bg-white p-2 shadow-sm"
          onPress={() => setShowControls(!showControls)}>
          <Ionicons name={showControls ? 'chevron-down' : 'chevron-up'} size={18} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Drawing controls */}
      {showControls && (
        <View className="h-12 flex-row items-center justify-between border-t border-gray-200 px-2">
          {/* Color picker */}
          <View className="flex-row">
            {['#000000', '#FF0000', '#0000FF', '#00BB00'].map((color) => (
              <TouchableOpacity
                key={color}
                className={`mx-1 h-6 w-6 rounded-full border ${drawing.strokeColor === color ? 'border-blue-500' : 'border-gray-200'}`}
                style={{ backgroundColor: color }}
                onPress={() => drawing.setStrokeColor(color)}
              />
            ))}
          </View>

          {/* Tool buttons */}
          <View className="flex-row">
            {/* Pen / Eraser toggle */}
            <TouchableOpacity 
              className="mx-1 px-2 py-1"
              onPress={() => drawing.setDrawMode(drawing.drawMode === 'pen' ? 'eraser' : 'pen')}>
              <Ionicons 
                name={drawing.drawMode === 'pen' ? 'pencil' : 'eraser'}
                size={18} 
                color="#666" 
              />
            </TouchableOpacity>

            {/* Undo button */}
            <TouchableOpacity className="mx-1 px-2 py-1" onPress={drawing.undoLastPath}>
              <Ionicons name="arrow-undo" size={18} color="#666" />
            </TouchableOpacity>

            {/* Clear button */}
            <TouchableOpacity className="mx-1 px-2 py-1" onPress={drawing.clearDrawing}>
              <Ionicons name="trash" size={18} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Action buttons */}
          <View className="flex-row">
            {onClose && (
              <TouchableOpacity className="mx-1 rounded bg-gray-100 px-3 py-1" onPress={onClose}>
                <Text className="text-xs text-gray-700">Cancel</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity className="mx-1 rounded bg-blue-500 px-3 py-1" onPress={handleSave}>
              <Text className="text-xs text-white">Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

export default Drawing;
