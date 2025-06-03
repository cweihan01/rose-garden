import React from 'react';
import { View, Text, ViewProps } from 'react-native';

interface TextBannerProps extends ViewProps {
  className?: string;
  textClassName?: string;
  variant?: 'lg' | 'sm';
  children: React.ReactNode;
}

export const TextBanner: React.FC<TextBannerProps> = ({
  className = '',
  textClassName = '',
  children,
  variant = 'lg',
  ...rest
}) => {
  const padding = variant === 'lg' ? 'px-6 py-4' : 'px-4 py-2';
  const textSize = variant === 'lg' ? 'text-3xl' : 'text-md';

  return (
    <View
      className={`rounded-full border-2 border-outline bg-background ${padding} opacity-90 ${className}`}
      {...rest}>
      <Text className={`font-fredoka text-textDark ${textSize} font-semibold ${textClassName}`}>
        {children}
      </Text>
    </View>
  );
};
