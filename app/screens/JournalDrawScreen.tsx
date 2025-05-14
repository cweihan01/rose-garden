import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Eraser from 'assets/eraser.svg';
import * as MediaLibrary from 'expo-media-library';
import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Alert,
  StatusBar,
  StyleSheet,
  Modal,
  PanResponder,
  TextInput,
  Text,
  TouchableWithoutFeedback,
  Animated,
  Touchable,
} from 'react-native';
import Svg, { Path, G, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import useDrawing from 'hooks/useDrawing';
import { useRouter } from 'expo-router';
import { useTextBoxes } from 'hooks/useTextBoxes';
import Draggable from 'react-native-draggable';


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

  // Initialize text boxes hook
  const { textBoxes, handleDragRelease, toggleEdit, updateText, addTextBox, dismissKeyboard } =
    useTextBoxes([]);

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
      <View style={styles.colorWheelContainer}>
        {/* Color wheel */}
        <View 
          style={styles.wheelContainer}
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
        <View style={styles.colorPreview}>
          <View style={[styles.selectedColorPreview, { backgroundColor: pickerColor }]} />
          <Text style={styles.colorHexText}>{pickerColor.toUpperCase()}</Text>
        </View>
        
        <View style={styles.colorPickerButtons}>
          <TouchableOpacity
            style={[styles.colorButton, styles.cancelButton]}
            onPress={() => setShowColorPicker(false)}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.colorButton, styles.addButton]}
            onPress={() => addNewColor(pickerColor)}
          >
            <Text style={styles.addButtonText}>Add Color</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  // Sidebar styled to fill vertical space and center its children
  const renderSidebar = () => (
    <View style={styles.sidebar}>
      <TouchableOpacity 
        style={[styles.toolButton, activeTool === 'draw' && styles.activeTool]}
        onPress={() => {
          setActiveTool('draw');
          setShowDrawTools(!showDrawTools);
        }}
      >
        <Ionicons name="brush" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity 
        style={styles.toolButton}
        onPress={() => {
          setActiveTool('templates');
          setShowDrawTools(false);
        }}
      >
        <Ionicons name="grid" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.toolButton, activeTool === 'text' && styles.activeTool]}
        onPress={() => {
          setActiveTool('text');
          setShowDrawTools(false);
        }}
      >
        <Ionicons name="text" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity 
        style={styles.toolButton}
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
      <View style={styles.popup}>
        {/* Modes */}
        <View style={styles.row}>
          {['pen','highlighter','eraser'].map((m) => (
            <TouchableOpacity
              key={m}
              style={[
                styles.modeButton,
                drawing.drawMode === m && styles.activeMode
              ]}
              onPress={() => changeDrawMode(m)}
            >
              {m === 'pen' && <Ionicons name="pencil" size={20} color="#2F5639" />}
              {m === 'highlighter' && <Ionicons name="brush" size={20} color="#2F5639" />}
              {m === 'eraser' && <Eraser width={20} height={20} fill="#2F5639" />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Colors */}
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          {colors.map(c => (
            <TouchableOpacity
              key={c}
              style={[
                styles.colorSwatch,
                { backgroundColor: c },
                drawing.strokeColor === c && styles.colorActive
              ]}
              onPress={() => drawing.setStrokeColor(c)}
            />
          ))}
          <TouchableOpacity 
            style={[styles.colorSwatch, styles.addColor]}
            onPress={() => setShowColorPicker(true)}
          >
            <Text style={{ fontSize: 20 }}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Widths + undo */}
        <View style={[styles.row, styles.justifyBetween]}>
          <View style={styles.row}>
            {widths.map(w => (
              <TouchableOpacity
                key={w}
                style={[
                  styles.widthButton,
                  drawing.strokeWidth === w && styles.activeMode
                ]}
                onPress={() => drawing.setStrokeWidth(w)}
              >
                <View style={{ width: w, height: w, backgroundColor: '#000', borderRadius: w/2 }} />
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.undoButton} onPress={drawing.undoLastPath}>
            <Ionicons name="arrow-undo" size={20} color="#2F5639" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#2F5639" />
        </TouchableOpacity>
      </View>

      <TouchableWithoutFeedback
        onPress={() => {
          if (activeTool === 'text') {
            dismissKeyboard();
          }
        }}
        onLongPress={(e) => {
          if (activeTool === 'text') {
            const { locationX, locationY } = e.nativeEvent;
            addTextBox('Edit text', locationX, locationY);
          }
        }}
        delayLongPress={100} // delay for long press to avoid accidental text box creation
      >
        <View style={styles.canvas} onStartShouldSetResponder={() => activeTool === 'text'}>
          {/* SVG Drawing Canvas */}
          <View style={styles.canvas} {...(activeTool === 'draw' ? drawing.touchHandlers : {})}>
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

          {/* Overlay Draggable TextBoxes (absolute layer above canvas) */}
          {textBoxes.map((box) => (
            <Draggable
              key={box.id}
              x={box.x}
              y={box.y}
              onDrag={() => {}}
              // eslint-disable-next-line node/handle-callback-err
              onDragRelease={(e, gestureState) => {
                handleDragRelease(box.id, gestureState.dx + box.x, gestureState.dy + box.y);
              }}
              disabled={activeTool === 'draw'}
              onRelease={() => {}}
              renderColor="transparent"
              renderSize={100} // prevent default circle
              shouldReverse={false}>
              {box.editing ? (
                <TextInput
                  style={{
                    fontSize: 16,
                  }}
                  value={box.text}
                  onChangeText={(newText) => updateText(box.id, newText)}
                  onBlur={() => toggleEdit(box.id)}
                  autoFocus
                />
              ) : (
                <Text style={{ fontSize: 16 }} onPress={() => toggleEdit(box.id)}>
                  {box.text}
                </Text>
              )}
            </Draggable>
          ))}
        </View>
      </TouchableWithoutFeedback>

      {/* Sidebar with tools */}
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
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowColorPicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.colorPickerModal}>
              <Text style={styles.colorPickerTitle}>Select a Color</Text>
              <ColorWheelPicker />
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Save button */}
      <TouchableOpacity 
        style={styles.saveButton} 
        onPress={() => saveDrawing(false)}
      >
        <Ionicons name="checkmark" size={32} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default JournalDrawScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 24,        // ensure save button is visible above bottom inset
  },
  header: {
    height: 44,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  backButton: {
    padding: 4,
  },
  canvas: {
    flex: 1,
    backgroundColor: '#fff',
  },
  sidebar: {
    position: 'absolute',
    right: 8,
    top: '50%',  
    transform: [{ translateY: -70 }],
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 10,
  },
  toolButton: {
    padding: 12,
    marginBottom: 12,
    borderRadius: 24,
  },
  activeTool: {
    backgroundColor: '#E6F4EA',
  },
  popup: {
    position: 'absolute',
    right: 80,
    top: height * 0.25,
    width: 256,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    zIndex: 10,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'center',
  },
  justifyBetween: {
    justifyContent: 'space-between',
  },
  modeButton: {
    padding: 8,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  activeMode: {
    backgroundColor: '#E6F4EA',
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    margin: 4,
    borderWidth: 2,
    borderColor: '#DDD',
  },
  colorActive: {
    borderColor: '#3B82F6',
  },
  addColor: {
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  widthButton: {
    padding: 4,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#EEE',
  },
  saveButton: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2F5639',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    zIndex: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 340,
  },
  colorPickerModal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  colorPickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  colorWheelContainer: {
    alignItems: 'center',
  },
  wheelContainer: {
    width: 240,
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
    borderRadius: 120,
    overflow: 'hidden',
  },
  colorPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 15,
  },
  selectedColorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
  },
  colorHexText: {
    fontSize: 16,
    fontWeight: '500',
  },
  colorPickerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  colorButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#2F5639',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});