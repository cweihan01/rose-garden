import { text } from 'drizzle-orm/gel-core';
import { useRef, useState } from 'react';
import { PanResponder, Keyboard } from 'react-native';

export type TextBox = {
  id: number;
  text: string;
  x: number;
  y: number;
  editing: boolean;
};

export function useTextBoxes(initialBoxes: TextBox[] = []) {
  const [textBoxes, setTextBoxes] = useState<TextBox[]>(initialBoxes);

  const draggingId = useRef<number | null>(null);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleDragRelease = (id: number, x: number, y: number) => {
    setTextBoxes((prevBoxes) => prevBoxes.map((box) => (box.id === id ? { ...box, x, y } : box)));
  };

  const toggleEdit = (id: number) => {
    setTextBoxes((prev) =>
      prev.map((box) => (box.id === id ? { ...box, editing: !box.editing } : box))
    );
  };

  const updateText = (id: number, newText: string) => {
    setTextBoxes((prev) => prev.map((box) => (box.id === id ? { ...box, text: newText } : box)));
  };

  const addTextBox = (text: string, x: number, y: number) => {
    setTextBoxes((prev) => [
      ...prev,
      {
        id: Date.now(),
        text,
        x,
        y,
        editing: true,
      },
    ]);
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return {
    textBoxes,
    handleDragRelease,
    toggleEdit,
    updateText,
    addTextBox,
    dismissKeyboard,
  };
}
