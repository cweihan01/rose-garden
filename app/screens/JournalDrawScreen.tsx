import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Eraser from 'assets/eraser.svg';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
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
  Image,
  StyleSheet,
  FlatList,
  Animated,
  TextInput,
  Text,
  TouchableWithoutFeedback,
  PanResponder,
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

  // Initialize with showGallery
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [galleryImages, setGalleryImages] = useState<MediaLibrary.Asset[]>([]);
  const [previewImage, setPreviewImage] = useState<{
    uri: string;
    width: number;
    height: number;
    aspectRatio: number;
  } | null>(null);
  const [showImagePreview, setShowImagePreview] = useState<boolean>(false);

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

  // Handle back button press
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

  // Save the drawing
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
      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Allow access to your photo library to select images.');
        return;
      }

      // Get all assets from the camera roll
      const { assets } = await MediaLibrary.getAssetsAsync({
        first: 50, // Show more images
        mediaType: 'photo',
        sortBy: ['creationTime'],
      });

      // Process the gallery images
      const processedAssets = await Promise.all(
        assets.map(async (asset) => {
          try {
            const assetInfo = await MediaLibrary.getAssetInfoAsync(asset.id);
            const displayUri = assetInfo.localUri || assetInfo.uri || asset.uri;
            return {
              ...asset,
              displayUri,
            };
          } catch (err) {
            console.error('Error processing asset:', err);
            return asset;
          }
        })
      );

      setGalleryImages(processedAssets);
      setShowGallery(true);
    } catch (err) {
      console.error('Error loading gallery images:', err);
      Alert.alert('Error', 'Failed to load your images.');
    }
  };

  // Helper to get a usable URI for the gallery thumbnail display
  const getUsableImageUri = (item) => {
    if (!item) return null;
    // If we already processed this asset and added displayUri, use it
    if (item.displayUri) {
      return item.displayUri;
    }
    // Otherwise fall back to the original URI
    return item.uri;
  };

  // Select image and add it to the canvas
  const handleSelectImage = async (image: MediaLibrary.Asset) => {
    try {
      // Get the image info with error handling
      const assetInfo = await MediaLibrary.getAssetInfoAsync(image.id);
      // Use the most reliable URI options
      let imageUri = image.displayUri || assetInfo.localUri || assetInfo.uri || image.uri;

      // Fall back to file system for problematic URLs if needed
      if (imageUri && imageUri.startsWith('ph://')) {
        try {
          const { FileSystem } = require('expo-file-system');
          // Create a unique filename in the app's cache directory
          const fileUri = `${FileSystem.cacheDirectory}temp_${Date.now()}.jpg`;
          // Copy the asset to our local cache as a file
          await FileSystem.copyAsync({
            from: imageUri,
            to: fileUri,
          });
          // Use the local file URI instead
          imageUri = fileUri;
        } catch (fileErr) {
          console.error('Error copying file from photo library:', fileErr);
        }
      }

      // Check if we have a valid URI
      if (!imageUri) {
        Alert.alert('Error', 'Unable to access the selected image.');
        return;
      }

      // Get image size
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
    } catch (err) {
      console.error('Error selecting image:', err);
      Alert.alert('Error', 'Failed to add the selected image to your drawing.');
    }
  };

  // When user clicks on gallery icon, load images
  const handleGalleryButtonClick = () => {
    setActiveTool('gallery');
    setShowDrawTools(false);
    loadGalleryImages();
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

  // Delete an image from the canvas
  const handleDeleteImage = (imageId: string) => {
    Alert.alert(
      'Delete Image',
      'Are you sure you want to remove this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          drawing.removeImage(imageId);
        }},
      ]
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
        onPress={handleGalleryButtonClick}
      >
        <Ionicons name="images" size={24} color="#2F5639" />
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

  // Draw tools popup
  const renderDrawToolsPopup = () => {
    if (activeTool !== 'draw' || !showDrawTools) return null;
    return (
      <View style={styles.popup}>
        <View style={styles.row}>
          {['pen', 'highlighter', 'eraser'].map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.modeButton, drawing.drawMode === m && styles.activeMode]}
              onPress={() => drawing.setDrawMode(m)}
            >
              {m === 'pen' && <Ionicons name="pencil" size={20} color="#2F5639" />}
              {m === 'highlighter' && <Ionicons name="brush" size={20} color="#2F5639" />}
              {m === 'eraser' && <Eraser width={20} height={20} fill="#2F5639" />}
            </TouchableOpacity>
          ))}
        </View>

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
            onPress={() => setShowColorPicker(true)}
          >
            <Text style={{ fontSize: 20 }}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.row, styles.justifyBetween]}>
          <View style={styles.row}>
            {widths.map((w) => (
              <TouchableOpacity
                key={w}
                style={[styles.widthButton, drawing.strokeWidth === w && styles.activeMode]}
                onPress={() => drawing.setStrokeWidth(w)}
              >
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

  // Gallery popup
  const renderGalleryPopup = () => {
    if (!showGallery) return null;

    return (
      <View style={styles.galleryOverlay}>
        <View style={styles.galleryPopup}>
          <View style={styles.galleryHeader}>
            <Text style={styles.galleryTitle}>Camera Roll</Text>
            <TouchableOpacity
              style={styles.galleryCloseButton}
              onPress={() => setShowGallery(false)}
            >
              <Ionicons name="close" size={24} color="#C5E1A5" />
            </TouchableOpacity>
          </View>

          <View style={styles.galleryDivider} />

          <View style={styles.galleryGrid}>
            <FlatList
              contentContainerStyle={styles.galleryFlatListContent}
              data={[{ id: 'add_more', isAddButton: true }, ...galleryImages]}
              numColumns={3}
              keyExtractor={(item) => item.id || 'empty'}
              renderItem={({ item }) => {
                if (item.isAddButton) {
                  return (
                    <TouchableOpacity
                      style={styles.galleryAddMoreButton}
                      onPress={async () => {
                        try {
                          const result = await ImagePicker.launchImageLibraryAsync({
                            mediaTypes: ImagePicker.MediaTypeOptions.Images,
                            allowsEditing: false,
                            quality: 1,
                          });

                          if (!result.canceled && result.assets && result.assets.length > 0) {
                            const selectedAsset = result.assets[0];
                            const uri = selectedAsset.uri;

                            Image.getSize(
                              uri,
                              (imgWidth, imgHeight) => {
                                const maxSize = Math.min(width, height) * 0.5;
                                const aspectRatio = imgWidth / imgHeight;

                                let displayWidth, displayHeight;

                                if (aspectRatio > 1) {
                                  displayWidth = maxSize;
                                  displayHeight = maxSize / aspectRatio;
                                } else {
                                  displayHeight = maxSize;
                                  displayWidth = maxSize * aspectRatio;
                                }

                                const x = (width - displayWidth) / 2;
                                const y = (height - displayHeight) / 2;

                                drawing.addImage(uri, x, y, displayWidth, displayHeight);
                                setShowGallery(false);
                              },
                              (error) => {
                                console.error('Error getting image size:', error);
                                Alert.alert('Error', 'Failed to process the selected image.');
                              }
                            );
                          }
                        } catch (err) {
                          console.error('Error picking image:', err);
                          Alert.alert('Error', 'Failed to select an image from your gallery.');
                        }
                      }}
                    >
                      <Ionicons name="add" size={40} color="#2F5639" />
                    </TouchableOpacity>
                  );
                }

                const imageUri = getUsableImageUri(item);
                return (
                  <TouchableOpacity
                    style={styles.galleryImageContainer}
                    onPress={() => handleSelectImage(item)}
                  >
                    {imageUri ? (
                      <Image
                        source={{ uri: imageUri }}
                        style={styles.galleryImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.galleryImagePlaceholder} />
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.galleryEmptyContainer}>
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

        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color="#2F5639" />
          </TouchableOpacity>
        </View>

        {/* Gallery image selection popup */}
        {renderGalleryPopup()}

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
          delayLongPress={100}
        >
          <View style={styles.canvas}>
            <Svg
              width="100%"
              height="100%"
              {...(!drawing.selectedImageId ? drawing.touchHandlers : {})}
            >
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

            {drawing.images.map((image) => (
              <View
                key={image.id}
                style={{
                  position: 'absolute',
                  left: image.x,
                  top: image.y,
                  width: image.width,
                  height: image.height,
                  borderWidth: drawing.selectedImageId === image.id ? 2 : 0,
                  borderColor: '#2F5639',
                  borderStyle: 'dashed',
                  zIndex: image.zIndex || 1,
                }}
              >
                {drawing.selectedImageId === image.id ? (
                  <RotationGestureHandler
                    ref={rotationRef}
                    onGestureEvent={onRotateGestureEvent}
                    onHandlerStateChange={(event) => onGestureStateChange(event, 'rotate')}
                  >
                    <Animated.View style={{ flex: 1 }}>
                      <PinchGestureHandler
                        ref={pinchRef}
                        onGestureEvent={onPinchGestureEvent}
                        onHandlerStateChange={(event) => onGestureStateChange(event, 'pinch')}
                      >
                        <Animated.View style={{ flex: 1 }}>
                          <PanGestureHandler
                            ref={panRef}
                            onGestureEvent={onPanGestureEvent}
                            onHandlerStateChange={(event) => onGestureStateChange(event, 'pan')}
                          >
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
                              }}
                            >
                              <Image
                                source={{ uri: image.uri }}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  transform: [
                                    { rotate: `${image.rotation || 0}rad` },
                                    { scale: image.scale || 1 },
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
                    onPress={() => drawing.selectImage(image.id)}
                  >
                    <Image
                      source={{ uri: image.uri }}
                      style={{
                        width: '100%',
                        height: '100%',
                        transform: [
                          { scale: image.scale || 1 },
                          { rotate: `${(image.rotation || 0)}rad` },
                        ],
                      }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}

                {drawing.selectedImageId === image.id && (
                  <TouchableOpacity
                    style={styles.deleteImageButton}
                    onPress={() => handleDeleteImage(image.id)}
                  >
                    <View style={styles.deleteImageButtonInner}>
                      <Ionicons name="close" size={16} color="#FFF" />
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        </TouchableWithoutFeedback>

        {/* Sidebar with tools */}
        {renderSidebar()}
        {renderDrawToolsPopup()}

        {/* Color picker modal */}
        <Modal
          visible={showColorPicker}
          transparent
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
  galleryOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryPopup: {
    width: '85%',
    maxHeight: '80%',
    backgroundColor: '#C5E1A5', // Light green background
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  galleryHeader: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  galleryDivider: {
    height: 1,
    backgroundColor: '#000',
    opacity: 0.2,
    marginHorizontal: 12,
  },
  galleryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  galleryCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 1,
  },
  galleryContainer: {
    flex: 1,
  },
  galleryGrid: {
    padding: 12,
  },
  galleryFlatListContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  galleryAddMoreButton: {
    margin: 4,
    width: 90,
    height: 90,
    backgroundColor: '#fff',
    borderRadius: 15,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryImageContainer: {
    margin: 4,
    width: 90,
    height: 90,
    backgroundColor: '#fff',
    borderRadius: 15,
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  galleryEmptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  galleryEmptyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  galleryEmptyBox: {
    width: 90,
    height: 90,
    margin: 4,
    backgroundColor: '#fff',
    borderRadius: 15,
  },
  deleteImageButton: {
    position: 'absolute',
    top: -12,
    right: -12,
    width: 24,
    height: 24,
    zIndex: 10,
  },
  deleteImageButtonInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
