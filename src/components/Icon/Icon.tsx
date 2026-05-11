import React from 'react';
import { icons, LucideProps } from 'lucide-react-native';
import { colors } from '@constants/theme';

type IconProps = {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
};

const toPascal = (name: string): string =>
  name
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

const Icon = ({ name, size = 18, color = colors.primary, strokeWidth = 2, fill = 'none' }: IconProps): JSX.Element | null => {
  const key = toPascal(name) as keyof typeof icons;
  const LucideIcon = icons[key] as React.ComponentType<LucideProps> | undefined;
  if (!LucideIcon) return null;
  return <LucideIcon size={size} color={color} strokeWidth={strokeWidth} fill={fill} />;
};

export default Icon;
