import { Canvas, Group } from '@shopify/react-native-skia';
import { useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  useDerivedValue,
  useSharedValue,
  withClamp,
  withDecay,
  withSpring,
} from 'react-native-reanimated';

const applyResistance = (num: number, boundary: number, strength = 1) => {
  'worklet';
  // distance beyond the boundary
  const excess = num - boundary;
  return boundary + excess / (1 + Math.abs(excess) * strength);
};

const clampWidth = (value: number, scale: number, width: number, height: number) => {
  'worklet';
  return Math.min(Math.max(value, width * (1 - scale)), 0);
};
const clampHeight = (value: number, scale: number, width: number, height: number) => {
  'worklet';
  return Math.min(Math.max(value, height * (1 - scale)), 0);
};
const getPanForScale = (
  focalX: number,
  focalY: number,
  panX: number,
  panY: number,
  oldScale: number,
  newScale: number
) => {
  'worklet';
  // ok this is the brunt of it how to zoom on the focal (pinch) point
  // the way the transformations are done that we pan first then scale.
  // going backwards from screen space (focalX) -> canvas space (x),
  // the focal point in canvas space: x = (focalX - oldPan) / oldScale.
  // we want x to stay at the same screen space before and after the zoom
  // so we set (oldScale)(x) + (oldPan) = (newScale)(x) + (newPan)
  // and solve for newPan
  // substitute x and we get the below equations!
  const newPanX = focalX - (focalX - panX) * (newScale / oldScale);
  const newPanY = focalY - (focalY - panY) * (newScale / oldScale);
  return { newPanX, newPanY };
};

interface ZoomPanCanvasProps {
  disabled?: boolean;
  children: React.ReactNode;
}

const ZoomPanCanvas = ({ disabled = false, children }: ZoomPanCanvasProps) => {
  const { width, height } = useWindowDimensions();
  const scale = useSharedValue(1);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);
  const initialScale = useSharedValue(1);

  const minScale = 1;
  const maxScale = 1.5;

  const panGesture = Gesture.Pan()
    .hitSlop({ left: -20 })
    .onChange((e) => {
      const newPanX = panX.value + e.changeX;
      const newPanY = panY.value + e.changeY;
      panX.value = clampWidth(newPanX, scale.value, width, height);
      panY.value = clampHeight(newPanY, scale.value, width, height);
    })
    .onEnd((e) => {
      const deceleration = 0.99;
      const velocityFactor = 0.5;
      panX.value = withClamp(
        { max: 0, min: width * (1 - scale.value) },
        withDecay({
          velocity: e.velocityX,
          deceleration,
          velocityFactor,
        })
      );
      panY.value = withClamp(
        { max: 0, min: height * (1 - scale.value) },
        withDecay({
          velocity: e.velocityY,
          deceleration,
          velocityFactor,
        })
      );
    });

  // pinch to zoom!
  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      if (disabled) return;
      initialScale.value = scale.value;
    })
    .onUpdate((e) => {
      // actual zoom logic
      // past max/min scale, apply resistance so it doesn't go too far over
      if (disabled) return;
      const rawScale = e.scale * initialScale.value;
      let newScale = rawScale;
      if (rawScale > maxScale) {
        newScale = applyResistance(rawScale, maxScale, 1);
      } else if (rawScale < minScale) {
        newScale = minScale;
      }
      const { newPanX, newPanY } = getPanForScale(
        e.focalX,
        e.focalY,
        panX.value,
        panY.value,
        scale.value,
        newScale
      );
      panX.value = clampWidth(newPanX, newScale, width, height);
      panY.value = clampHeight(newPanY, newScale, width, height);
      scale.value = newScale;
    })
    .onEnd((e) => {
      // handles zooming back to min/max scale
      // need to pan too for zoom to look natural
      if (disabled) return;
      const spring = {
        damping: 30,
        stiffness: 225,
        // critical damping! damping = 2 * sqrt(stiffness * mass)
        mass: 1,
        restDisplacementThreshold: 0.005,
        restSpeedThreshold: 0.005,
      };
      if (scale.value < minScale) {
        // if zoomed out too far, pan to center
        panX.value = withSpring(0, spring);
        panY.value = withSpring(0, spring);
        scale.value = withSpring(minScale, spring);
      } else if (scale.value > maxScale) {
        // if zoomed in too far, pan to focal point
        const { newPanX, newPanY } = getPanForScale(
          e.focalX,
          e.focalY,
          panX.value,
          panY.value,
          scale.value,
          maxScale
        );
        panX.value = withSpring(clampWidth(newPanX, scale.value, width, height), spring);
        panY.value = withSpring(clampHeight(newPanY, scale.value, width, height), spring);
        scale.value = withSpring(maxScale, spring);
      }
    });

  const combinedGesture = Gesture.Simultaneous(panGesture, pinchGesture);
  const animatedTransform = useDerivedValue(() => {
    return [{ translateX: panX.value }, { translateY: panY.value }, { scale: scale.value }];
  });

  return (
    <View className="absolute">
      <GestureDetector gesture={combinedGesture}>
        <Canvas style={{ width, height }}>
          <Group transform={animatedTransform}>{children}</Group>
        </Canvas>
      </GestureDetector>
    </View>
  );
};

export default ZoomPanCanvas;
