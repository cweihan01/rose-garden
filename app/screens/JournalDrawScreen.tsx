import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Eraser from 'assets/eraser.svg';
import * as MediaLibrary from 'expo-media-library';
import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  SafeAreaView,
  Dimensions,
  Alert,
  StatusBar,
  StyleSheet,
  Modal,
  PanResponder,
} from 'react-native';
import Svg, { Path, G, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import useDrawing from 'hooks/useDrawing';
import { useRouter } from 'expo-router';

// Get screen dimensions
const { width, height } = Dimensions.get('window');

const JournalDrawScreen = () => {
  // Get entry ID from route parameters or generate a new one
  const entryId = `entry_${Date.now()}`;

  const router = useRouter();

  // Initialize drawing hook
  const drawing = useDrawing({
    defaultColor: '#000000',
    defaultWidth: 3,
    defaultMode: 'pen'
  });

  // UI state
  const [activeTool, setActiveTool] = useState<string>('draw');
  const [showDrawTools, setShowDrawTools] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [selectedColor, setSelectedColor] = useState<string>(drawing.strokeColor);

  // Available colors
  const [colors, setColors] = useState<string[]>([
    '#FF0000', // red
    '#FFA500', // orange
    '#00BB00', // green
    '#0000FF', // blue
    '#800080', // purple
    '#000000', // black
  ]);

  // Available stroke widths
  const widths: number[] = [2, 4, 6, 10, 14];

  // Load saved drawing when component mounts
  useEffect(() => {
    const loadSavedDrawing = async () => {
      try {
        const savedDrawing = await AsyncStorage.getItem(`drawing_${entryId}`);
        if (savedDrawing) {
          const parsed = JSON.parse(savedDrawing);
          if (parsed.paths) {
            drawing.setPaths(parsed.paths);
          }
        }
      } catch (err) {
        console.error('Error loading saved drawing:', err);
      }
    };
    loadSavedDrawing();
  }, [entryId]);

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(drawing.paths.length > 0);
  }, [drawing.paths]);

  const handleBack = () => {
    if (hasUnsavedChanges) {
      Alert.alert(
        'Unsaved Changes',
        'Do you want to save your drawing before leaving?',
        [
          { text: 'Discard', onPress: () => router.back() },
          { text: 'Save', onPress: () => saveDrawing(true) }
        ]
      );
    } else {
      router.back();
    }
  };
  
  const saveDrawing = async (goBack = false) => {
    try {
      // Save the drawing data
      await AsyncStorage.setItem(
        `drawing_${entryId}`,
        JSON.stringify({ paths: drawing.paths, lastModified: Date.now() })
      );
  
      setHasUnsavedChanges(false);
  
      if (goBack) {
        router.back();
      } else {
        Alert.alert('Success', 'Your drawing has been saved.');
      }
    } catch (err) {
      console.error('Error saving drawing:', err);
      Alert.alert('Error', 'Failed to save your drawing.');
    }
  };
  
  const exportDrawing = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Allow access to save drawings.');
        return;
      }
      // Rest of the function...
    } catch (err) {
      console.error('Error exporting drawing:', err);
      Alert.alert('Error', 'Failed to export your drawing.');
    }
  };
  
  const changeDrawMode = (mode: string) => {
    drawing.setDrawMode(mode);
  };

  // Add a new color to the palette
  const addNewColor = (color: string) => {
    if (!colors.includes(color)) {
      setColors([...colors, color]);
    }
    drawing.setStrokeColor(color);
    setShowColorPicker(false);
  };
  
  // Convert HSV to RGB
  const HSVtoRGB = (h: number, s: number, v: number) => {
    let r = 0, g = 0, b = 0;
    
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    
    switch (i % 6) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      case 5: r = v; g = p; b = q; break;
    }
    
    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255)
    };
  };

  // Convert RGB to Hex
  const RGBtoHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };
  
  // Color wheel picker component
  const ColorWheelPicker = () => {
    const wheelSize = 240;
    const centerX = wheelSize / 2;
    const centerY = wheelSize / 2;
    const radius = wheelSize / 2 - 10;
    const [pickerColor, setPickerColor] = useState(selectedColor);
    
    const panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: handleTouch,
      onPanResponderMove: handleTouch,
    });
    
    function handleTouch(evt: any) {
      const { locationX, locationY } = evt.nativeEvent;
      
      // Calculate position relative to wheel center
      const dx = locationX - centerX;
      const dy = locationY - centerY;
      
      // Calculate distance from center (for saturation)
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= radius) {
        // Calculate angle (for hue) - with correct orientation
        let angle = Math.atan2(dy, dx);
        // Convert to degrees (0-360) and rotate by 90 degrees to align colors properly
        let hue = ((angle * 180 / Math.PI) + 360) % 360 / 360;
        
        // Calculate saturation (0 at center, 1 at edge)
        const saturation = Math.min(1, distance / radius);
        
        // Always use full brightness/value
        const value = 1;
        
        // Convert HSV to RGB
        const rgb = HSVtoRGB(hue, saturation, value);
        
        // Convert RGB to hex
        const hex = RGBtoHex(rgb.r, rgb.g, rgb.b);
        
        setPickerColor(hex);
        setSelectedColor(hex);
      }
    }
    
    // Generate color wheel segments
    const segments = [];
    const segmentCount = 36; // More segments for smoother gradient
    
    for (let i = 0; i < segmentCount; i++) {
      const startAngle = (i / segmentCount) * 2 * Math.PI;
      const endAngle = ((i + 1) / segmentCount) * 2 * Math.PI;
      
      const startX = centerX + radius * Math.cos(startAngle);
      const startY = centerY + radius * Math.sin(startAngle);
      const endX = centerX + radius * Math.cos(endAngle);
      const endY = centerY + radius * Math.sin(endAngle);
      
      // Calculate color for this segment
      const hue = i / segmentCount;
      const rgb = HSVtoRGB(hue, 1, 1);
      const color = RGBtoHex(rgb.r, rgb.g, rgb.b);
      
      segments.push(
        <Path
          key={i}
          d={`M ${centerX} ${centerY} L ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY} Z`}
          fill={color}
        />
      );
    }
    
    return (
      <View className="items-center">
        {/* Color wheel */}
        <View 
          className="w-60 h-60 justify-center items-center rounded-full overflow-hidden"
          {...panResponder.panHandlers}
        >
          <Svg height={wheelSize} width={wheelSize} viewBox={`0 0 ${wheelSize} ${wheelSize}`}>
            <G>
              {segments}
              <Circle
                cx={centerX}
                cy={centerY}
                r={radius}
                fill="url(#saturationGradient)"
              />
              <Defs>
                <RadialGradient
                  id="saturationGradient"
                  cx="50%"
                  cy="50%"
                  r="50%"
                  fx="50%"
                  fy="50%"
                >
                  <Stop offset="0%" stopColor="white" stopOpacity="1" />
                  <Stop offset="100%" stopColor="white" stopOpacity="0" />
                </RadialGradient>
              </Defs>
            </G>
          </Svg>
        </View>
        
        {/* Color preview and buttons */}
        <View className="flex-row items-center mt-6">
          <View className="w-10 h-10 bg-[${pickerColor}] rounded-full border border-gray-300 mr-4" />
          <Text className="text-lg font-medium">{pickerColor.toUpperCase()}</Text>
        </View>
        
        <View className="flex-row justify-between w-full mt-4">
          <TouchableOpacity
            className="flex-1 py-3 rounded-2xl bg-gray-100 mr-4"
            onPress={() => setShowColorPicker(false)}
          >
            <Text className="text-gray-500 font-medium text-center">Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 py-3 rounded-2xl bg-[#2F5639] ml-4"
            onPress={() => addNewColor(pickerColor)}
          >
            <Text className="text-white font-medium text-center">Add Color</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  // Sidebar styled to fill vertical space and center its children
  const renderSidebar = () => (
    <View className="absolute right-8 top-1/2 -translate-y-20 bg-white rounded-3xl p-4 elevation-4 shadow-lg z-10">
      <TouchableOpacity 
        className="p-3 mb-3 rounded-full"
        onPress={() => {
          setActiveTool('draw');
          setShowDrawTools(!showDrawTools);
        }}
      >
        <Ionicons name="brush" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity 
        className="p-3 mb-3 rounded-full"
        onPress={() => {
          setActiveTool('templates');
          setShowDrawTools(false);
        }}
      >
        <Ionicons name="grid" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity 
        className="p-3 rounded-full"
        onPress={() => {
          setActiveTool('more');
          setShowDrawTools(false);
        }}
      >
        <Ionicons name="ellipsis-horizontal" size={24} color="#2F5639" />
      </TouchableOpacity>
    </View>
  );

  const renderDrawToolsPopup = () => {
    if (activeTool !== 'draw' || !showDrawTools) return null;
    return (
      <View className="absolute right-20 top-1/4 bg-white rounded-3xl p-4 elevation-6 shadow-lg z-10">
        {/* Modes */}
        <View className="flex-row mb-4">
          {['pen','highlighter','eraser'].map((m) => (
            <TouchableOpacity
              key={m}
              className={`p-2 rounded-full mx-2 ${drawing.drawMode === m ? 'bg-[#E6F4EA]' : ''}`}
              onPress={() => changeDrawMode(m)}
            >
              {m === 'pen' && <Ionicons name="pencil" size={20} color="#2F5639" />}
              {m === 'highlighter' && <Ionicons name="brush" size={20} color="#2F5639" />}
              {m === 'eraser' && <Eraser width={20} height={20} fill="#2F5639" />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Colors */}
        <View className="flex-row flex-wrap mb-4">
          {colors.map(c => (
            <TouchableOpacity
              key={c}
              className={`w-8 h-8 rounded-full border border-gray-300 mx-2 ${drawing.strokeColor === c ? 'border-[#3B82F6]' : ''}`}
              onPress={() => drawing.setStrokeColor(c)}
            >
              <View className={`w-full h-full bg-[${c}]`} />
            </TouchableOpacity>
          ))}
          <TouchableOpacity 
            className="w-8 h-8 rounded-full border border-gray-300 mx-2 flex justify-center items-center"
            onPress={() => setShowColorPicker(true)}
          >
            <Text className="text-lg">+</Text>
          </TouchableOpacity>
        </View>

        {/* Widths + undo */}
        <View className="flex-row justify-between mb-4">
          <View className="flex-row">
            {widths.map(w => (
              <TouchableOpacity
                key={w}
                className={`p-1 mx-2 rounded-full ${drawing.strokeWidth === w ? 'bg-[#E6F4EA]' : ''}`}
                onPress={() => drawing.setStrokeWidth(w)}
              >
                <View className={`w-${w} h-${w} rounded-full bg-black`} />
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity className="p-2 rounded-full" onPress={drawing.undoLastPath}>
            <Ionicons name="arrow-undo" size={20} color="#2F5639" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white pb-6">
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View className="h-11 px-4 justify-center">
        <TouchableOpacity 
          className="p-1"
          onPress={handleBack}
        >
          <Ionicons name="chevron-back" size={28} color="#2F5639" />
        </TouchableOpacity>
      </View>

      {/* Drawing canvas */}
      <View className="flex-1" {...drawing.touchHandlers}>
        <Svg width="100%" height="100%">
          <G>
            {drawing.paths.map(p => (
              <Path
                key={p.id}
                d={p.d}
                stroke={p.color}
                strokeWidth={p.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeOpacity={p.opacity ?? 1}
              />
            ))}
            {drawing.currentPath && (
              <Path
                d={drawing.currentPath.d}
                stroke={drawing.currentPath.color}
                strokeWidth={drawing.currentPath.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeOpacity={drawing.currentPath.opacity ?? 1}
              />
            )}
          </G>
        </Svg>
      </View>

      {renderSidebar()}
      {renderDrawToolsPopup()}

      {/* Color picker modal */}
      <Modal
        visible={showColorPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowColorPicker(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black bg-opacity-50 justify-center items-center"
          activeOpacity={1}
          onPress={() => setShowColorPicker(false)}
        >
          <View className="w-11/12 max-w-md">
            <View className="bg-white rounded-3xl p-6 shadow-lg">
              <Text className="text-lg font-medium text-center mb-4">Select a Color</Text>
              <ColorWheelPicker />
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Save button */}
      <TouchableOpacity 
        className="absolute bottom-6 right-4 bg-[#2F5639] w-14 h-14 rounded-full items-center justify-center shadow-lg z-20"
        onPress={() => saveDrawing(false)}
      >
        <Ionicons name="checkmark" size={32} color="#fff" />
      </TouchableOpacity>

      {/* Calendar button */}
      <TouchableOpacity 
        className="absolute bottom-6 left-4 bg-[#749a60] w-14 h-14 rounded-full items-center justify-center shadow-lg z-20"
        onPress={() => router.push('/screens/CalendarComponent')}
      >
        <Ionicons name="calendar" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default JournalDrawScreen;
