import React from 'react';
import { Pressable, View, Text, TextInput, StyleSheet, ViewStyle } from 'react-native';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';

type SearchBarProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onPress?: () => void;
  editable?: boolean;
  autoFocus?: boolean;
  dark?: boolean;
  trailingIcon?: string;
  onTrailingPress?: () => void;
  style?: ViewStyle;
};

const SearchBar = ({
  placeholder = 'Search…',
  value,
  onChangeText,
  onPress,
  editable = true,
  autoFocus,
  dark,
  trailingIcon,
  onTrailingPress,
  style,
}: SearchBarProps): JSX.Element => {
  const bg = dark ? 'rgba(255,255,255,0.08)' : colors.lightGray;
  const fg = dark ? 'rgba(255,255,255,0.7)' : colors.bodyGreen;

  if (!editable) {
    return (
      <Pressable onPress={onPress} style={[styles.bar, { backgroundColor: bg }, style]}>
        <Icon name="search" size={16} color={fg} />
        <Text style={[styles.placeholder, { color: fg }]}>{placeholder}</Text>
        {trailingIcon ? <Icon name={trailingIcon} size={15} color={fg} /> : null}
      </Pressable>
    );
  }

  return (
    <View style={[styles.bar, { backgroundColor: bg }, style]}>
      <Icon name="search" size={16} color={fg} />
      <TextInput
        autoFocus={autoFocus}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={fg}
        style={[styles.input, { color: dark ? colors.white : colors.primary }]}
      />
      {trailingIcon ? (
        <Pressable onPress={onTrailingPress}>
          <Icon name={trailingIcon} size={15} color={fg} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: 44,
    borderRadius: radii.full,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  placeholder: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 13.5,
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 14,
    padding: 0,
  },
});

export default SearchBar;
