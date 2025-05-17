import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Eraser from 'assets/eraser.svg';
import * as MediaLibrary from 'expo-media-library';
import { useRouter } from 'expo-router';
import useDrawing from 'hooks/useDrawing';
import { TextBox, useTextBoxes } from 'hooks/useTextBoxes';
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Alert,
  StatusBar,
  Modal,
  PanResponder,
  Image,
  StyleSheet,
  FlatList,
  Animated,
  TextInput,
  Text,
  TouchableWithoutFeedback,
} from 'react-native';
import Draggable from 'react-native-draggable';
import {
  PanGestureHandler,
  PinchGestureHandler,
  RotationGestureHandler,
  State,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Svg, {
  Path,
  G,
  Circle,
  Defs,
  RadialGradient,
  Stop,
  // Image as SvgImage,
} from 'react-native-svg';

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
    defaultMode: 'pen',
  });

  // Initialize text boxes hook
  const { textBoxes, addTextBox, updateText, handleDrag, toggleEdit, dismissKeyboard } =
    useTextBoxes();

  // UI state
  const [activeTool, setActiveTool] = useState<string>('draw');
  const [showDrawTools, setShowDrawTools] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [selectedColor, setSelectedColor] = useState<string>(drawing.strokeColor);

  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [galleryImages, setGalleryImages] = useState<MediaLibrary.Asset[]>([]);
  // const [selectedImages, setSelectedImages] = useState<string[]>([]);

  // Gesture references for the selected image
  const panRef = useRef(null);
  const rotationRef = useRef(null);
  const pinchRef = useRef(null);

  // Animated values for gestures
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  // Last offset values for continuous gesture updates
  const lastOffset = useRef({ x: 0, y: 0, scale: 1, rotation: 0 });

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
          if (parsed.images) {
            drawing.setImages(parsed.images);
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
    setHasUnsavedChanges(drawing.paths.length > 0 || drawing.images.length > 0);
  }, [drawing.paths, drawing.images]);

  const handleBack = () => {
    if (hasUnsavedChanges) {
      Alert.alert('Unsaved Changes', 'Do you want to save your drawing before leaving?', [
        { text: 'Discard', onPress: () => router.back() },
        { text: 'Save', onPress: () => saveDrawing(true) },
      ]);
    } else {
      router.back();
    }
  };

  const saveDrawing = async (goBack = false) => {
    try {
      // Save the drawing data
      await AsyncStorage.setItem(
        `drawing_${entryId}`,
        JSON.stringify({
          paths: drawing.paths,
          images: drawing.images,
          lastModified: Date.now(),
        })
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

  // Handle pan gesture for selected image
  const onPanGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX, translationY: translateY } }],
    { useNativeDriver: true }
  );

  // Handle rotation gesture for selected image
  const onRotateGestureEvent = Animated.event([{ nativeEvent: { rotation: rotate } }], {
    useNativeDriver: true,
  });

  // Handle pinch gesture for selected image
  const onPinchGestureEvent = Animated.event([{ nativeEvent: { scale } }], {
    useNativeDriver: true,
  });

  // Handle gesture state changes
  const onGestureStateChange = (event: any, gestureType: string) => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      // Update the offset values when the gesture ends
      if (drawing.selectedImageId) {
        const imageToUpdate = drawing.images.find((img) => img.id === drawing.selectedImageId);

        if (imageToUpdate) {
          let updatedProps = {};

          if (gestureType === 'pan') {
            lastOffset.current.x += event.nativeEvent.translationX;
            lastOffset.current.y += event.nativeEvent.translationY;
            translateX.setValue(0);
            translateY.setValue(0);
            updatedProps = {
              x: imageToUpdate.x + event.nativeEvent.translationX,
              y: imageToUpdate.y + event.nativeEvent.translationY,
            };
          } else if (gestureType === 'rotate') {
            lastOffset.current.rotation += event.nativeEvent.rotation;
            rotate.setValue(0);
            updatedProps = {
              rotation: imageToUpdate.rotation + event.nativeEvent.rotation,
            };
          } else if (gestureType === 'pinch') {
            lastOffset.current.scale *= event.nativeEvent.scale;
            scale.setValue(1);
            updatedProps = {
              scale: imageToUpdate.scale * event.nativeEvent.scale,
            };
          }

          drawing.updateImage(imageToUpdate.id, updatedProps);
        }
      }
    }
  };

  // Load camera roll images
  const loadGalleryImages = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Allow access to your photo library to select images.');
        return;
      }

      // Get all assets from the camera roll
      const { assets } = await MediaLibrary.getAssetsAsync({
        first: 20,
        mediaType: 'photo',
        sortBy: ['creationTime'],
      });

      setGalleryImages(assets);
      setShowGallery(true);
    } catch (err) {
      console.error('Error loading gallery images:', err);
      Alert.alert('Error', 'Failed to load your images.');
    }
  };

  const changeDrawMode = (mode: string) => {
    drawing.setDrawMode(mode);
  };

  // Select image and add it to the canvas
  const handleSelectImage = async (image: MediaLibrary.Asset) => {
    try {
      // Get the image info
      const assetInfo = await MediaLibrary.getAssetInfoAsync(image.id);
      const imageUri = assetInfo.localUri || image.uri;

      if (imageUri) {
        // Get the image dimensions to calculate aspect ratio
        Image.getSize(
          imageUri,
          (imgWidth, imgHeight) => {
            // Calculate the size to fit on canvas while maintaining aspect ratio
            const maxSize = Math.min(width, height) * 0.5; // Max 50% of screen dimension
            const aspectRatio = imgWidth / imgHeight;

            let displayWidth, displayHeight;

            if (aspectRatio > 1) {
              // Width is larger than height
              displayWidth = maxSize;
              displayHeight = maxSize / aspectRatio;
            } else {
              // Height is larger than or equal to width
              displayHeight = maxSize;
              displayWidth = maxSize * aspectRatio;
            }

            // Place in center of canvas
            const x = (width - displayWidth) / 2;
            const y = (height - displayHeight) / 2;

            // Add image to drawing
            drawing.addImage(imageUri, x, y, displayWidth, displayHeight);
            setShowGallery(false);

            // Clear animation values
            translateX.setValue(0);
            translateY.setValue(0);
            scale.setValue(1);
            rotate.setValue(0);
            lastOffset.current = { x: 0, y: 0, scale: 1, rotation: 0 };
          },
          (error) => {
            console.error('Error getting image size:', error);
            Alert.alert('Error', 'Failed to process the selected image.');
          }
        );
      } else {
        Alert.alert('Error', 'Unable to access the selected image.');
      }
    } catch (err) {
      console.error('Error selecting image:', err);
      Alert.alert('Error', 'Failed to add the selected image to your drawing.');
    }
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
    let r = 0,
      g = 0,
      b = 0;

    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    switch (i % 6) {
      case 0:
        r = v;
        g = t;
        b = p;
        break;
      case 1:
        r = q;
        g = v;
        b = p;
        break;
      case 2:
        r = p;
        g = v;
        b = t;
        break;
      case 3:
        r = p;
        g = q;
        b = v;
        break;
      case 4:
        r = t;
        g = p;
        b = v;
        break;
      case 5:
        r = v;
        g = p;
        b = q;
        break;
    }

    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255),
    };
  };

  // Convert RGB to Hex
  const RGBtoHex = (r: number, g: number, b: number) => {
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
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
        const angle = Math.atan2(dy, dx);
        // Convert to degrees (0-360) and rotate by 90 degrees to align colors properly
        const hue = (((angle * 180) / Math.PI + 360) % 360) / 360;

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
        <View style={styles.wheelContainer} {...panResponder.panHandlers}>
          <Svg height={wheelSize} width={wheelSize} viewBox={`0 0 ${wheelSize} ${wheelSize}`}>
            <G>
              {segments}
              <Circle cx={centerX} cy={centerY} r={radius} fill="url(#saturationGradient)" />
              <Defs>
                <RadialGradient id="saturationGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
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
            onPress={() => setShowColorPicker(false)}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.colorButton, styles.addButton]}
            onPress={() => addNewColor(pickerColor)}>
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
        }}>
        <Ionicons name="brush" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.toolButton}
        onPress={() => {
          setActiveTool('gallery');
          setShowDrawTools(false);
          loadGalleryImages();
        }}>
        <Ionicons name="images" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.toolButton, activeTool === 'text' && styles.activeTool]}
        onPress={() => {
          setActiveTool('text');
          setShowDrawTools(false);
        }}>
        <Ionicons name="text" size={24} color="#2F5639" />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.toolButton}
        onPress={() => {
          setActiveTool('more');
          setShowDrawTools(false);
        }}>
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
          {['pen', 'highlighter', 'eraser'].map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.modeButton, drawing.drawMode === m && styles.activeMode]}
              onPress={() => changeDrawMode(m)}>
              {m === 'pen' && <Ionicons name="pencil" size={20} color="#2F5639" />}
              {m === 'highlighter' && <Ionicons name="brush" size={20} color="#2F5639" />}
              {m === 'eraser' && <Eraser width={20} height={20} fill="#2F5639" />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Colors */}
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          {colors.map((c) => (
            <TouchableOpacity
              key={c}
              style={[
                styles.colorSwatch,
                { backgroundColor: c },
                drawing.strokeColor === c && styles.colorActive,
              ]}
              onPress={() => drawing.setStrokeColor(c)}
            />
          ))}
          <TouchableOpacity
            style={[styles.colorSwatch, styles.addColor]}
            onPress={() => setShowColorPicker(true)}>
            <Text style={{ fontSize: 20 }}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Widths + undo */}
        <View style={[styles.row, styles.justifyBetween]}>
          <View style={styles.row}>
            {widths.map((w) => (
              <TouchableOpacity
                key={w}
                style={[styles.widthButton, drawing.strokeWidth === w && styles.activeMode]}
                onPress={() => drawing.setStrokeWidth(w)}>
                <View
                  style={{ width: w, height: w, backgroundColor: '#000', borderRadius: w / 2 }}
                />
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

  const renderGalleryPopup = () => {
    if (!showGallery) return null;

    return (
      <View style={styles.galleryPopup}>
        {/* Arrow pointing to the gallery button */}
        <View style={styles.galleryArrow}>
          <View style={styles.galleryArrowInner} />
        </View>

        {/* Main camera roll container */}
        <View style={styles.galleryContainer}>
          {/* Header */}
          <View style={styles.galleryHeader}>
            <Text style={styles.galleryTitle}>Camera Roll</Text>
            <TouchableOpacity
              style={styles.galleryCloseButton}
              onPress={() => setShowGallery(false)}>
              <Ionicons name="close" size={20} color="#D9E7D0" />
            </TouchableOpacity>
          </View>

          {/* Grid of images */}
          <View style={styles.galleryGrid}>
            <FlatList
              data={galleryImages}
              numColumns={3}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.galleryImageContainer}
                  onPress={() => handleSelectImage(item)}>
                  {item.uri ? (
                    <Image
                      source={{ uri: item.uri }}
                      style={styles.galleryImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.galleryImagePlaceholder} />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.galleryEmptyContainer}>
                  {/* Grid of empty boxes (3x4)*/}
                  <View style={styles.galleryEmptyGrid}>
                    {Array(12)
                      .fill(0)
                      .map((_, index) => (
                        <View key={index} style={styles.galleryEmptyBox} />
                      ))}
                  </View>
                </View>
              }
            />
          </View>
        </View>
      </View>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
          {/* Drawing canvas with nested gesture handlers */}
          <View style={styles.canvas}>
            {/* SVG for paths */}
            <Svg
              width="100%"
              height="100%"
              {...((!drawing.selectedImageId && activeTool == 'draw') ? drawing.touchHandlers : {})}>
              <G>
                {drawing.paths.map((p) => (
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

            {/* Images with gesture handling */}
            {drawing.images.map((img) => (
              <View
                key={img.id}
                style={[
                  styles.imageContainer,
                  {
                    position: 'absolute',
                    top: img.y,
                    left: img.x,
                    width: img.width,
                    height: img.height,
                    zIndex: img.zIndex,
                    borderWidth: drawing.selectedImageId === img.id ? 2 : 0,
                    borderColor: '#2F5639',
                    borderStyle: 'dashed',
                  },
                ]}>
                {drawing.selectedImageId === img.id ? (
                  <RotationGestureHandler
                    ref={rotationRef}
                    onGestureEvent={onRotateGestureEvent}
                    onHandlerStateChange={(event) => onGestureStateChange(event, 'rotate')}>
                    <Animated.View style={{ flex: 1 }}>
                      <PinchGestureHandler
                        ref={pinchRef}
                        onGestureEvent={onPinchGestureEvent}
                        onHandlerStateChange={(event) => onGestureStateChange(event, 'pinch')}>
                        <Animated.View style={{ flex: 1 }}>
                          <PanGestureHandler
                            ref={panRef}
                            onGestureEvent={onPanGestureEvent}
                            onHandlerStateChange={(event) => onGestureStateChange(event, 'pan')}>
                            <Animated.View
                              style={{
                                flex: 1,
                                transform: [
                                  { translateX },
                                  { translateY },
                                  {
                                    rotate: rotate.interpolate({
                                      inputRange: [-Math.PI, Math.PI],
                                      outputRange: [`${-Math.PI}rad`, `${Math.PI}rad`],
                                    }),
                                  },
                                  { scale },
                                ],
                              }}>
                              <Image
                                source={{ uri: img.uri }}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  transform: [
                                    { rotate: `${img.rotation}rad` },
                                    { scale: img.scale },
                                  ],
                                }}
                                resizeMode="contain"
                              />
                            </Animated.View>
                          </PanGestureHandler>
                        </Animated.View>
                      </PinchGestureHandler>
                    </Animated.View>
                  </RotationGestureHandler>
                ) : (
                  <TouchableOpacity
                    style={{ width: '100%', height: '100%' }}
                    onPress={() => drawing.selectImage(img.id)}>
                    <Image
                      source={{ uri: img.uri }}
                      style={{
                        width: '100%',
                        height: '100%',
                        transform: [{ rotate: `${img.rotation}rad` }, { scale: img.scale }],
                      }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            {/* Overlay Draggable TextBoxes (absolute layer above canvas) */}
            {textBoxes.map((box: TextBox) => (
              <Draggable
                key={box.id}
                x={box.x}
                y={box.y}
                onDrag={(_e, gestureState) => {
                  handleDrag(box.id, gestureState.dx + box.x, gestureState.dy + box.y);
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
                      borderWidth: 1,
                      padding: 10,
                      borderStyle: 'dashed'
                    }}
                    value={box.text}
                    multiline
                    onChangeText={(newText) => updateText(box.id, newText)}
                    submitBehavior='newline'
                    onBlur={() => toggleEdit(box.id)}
                    autoFocus
                    scrollEnabled={false}
                  />
                ) : (
                  <Text 
                    style={{ 
                      fontSize: 16,
                      borderWidth: 1,
                      padding: 10,
                      borderColor: 'transparent'
                    }} 
                    onPress={() => toggleEdit(box.id)}
                  >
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
        {renderGalleryPopup()}

        {/* Color picker modal */}
        <Modal
          visible={showColorPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowColorPicker(false)}>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowColorPicker(false)}>
            <View style={styles.modalContent}>
              <View style={styles.colorPickerModal}>
                <Text style={styles.colorPickerTitle}>Select a Color</Text>
                <ColorWheelPicker />
              </View>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Save button */}
        <TouchableOpacity style={styles.saveButton} onPress={() => saveDrawing(false)}>
          <Ionicons name="checkmark" size={32} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default JournalDrawScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 24, // ensure save button is visible above bottom inset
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
  galleryPopup: {
    position: 'absolute',
    right: 20,
    top: 20,
    zIndex: 10,
  },
  galleryArrow: {
    position: 'absolute',
    right: 0,
    top: 24,
    width: 4,
    height: 8,
    overflow: 'hidden',
  },
  galleryArrowInner: {
    position: 'absolute',
    width: 6,
    height: 6,
    backgroundColor: '#D9E7D0',
    transform: [{ rotate: '45deg' }],
    right: -3,
  },
  galleryContainer: {
    width: 80,
    backgroundColor: '#D9E7D0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  galleryHeader: {
    paddingHorizontal: 4,
    paddingVertical: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#2F5639',
  },
  galleryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2F5639',
  },
  galleryCloseButton: {
    backgroundColor: '#2F5639',
    borderRadius: 8,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryGrid: {
    padding: 2,
  },
  galleryImageContainer: {
    margin: 1,
    width: 80,
    height: 80,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#fff',
  },
  galleryEmptyContainer: {
    paddingVertical: 16,
  },
  galleryEmptyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  galleryEmptyBox: {
    width: 80,
    height: 80,
    margin: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  imageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 100,
    height: 100,
    zIndex: 1,
  },
});
