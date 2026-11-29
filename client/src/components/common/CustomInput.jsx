import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../../constants/colors';

const CustomInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  iconName,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  editable = true,
  multiline = false,
  helperText,
  style,
  ...rest
}) => {
  const theme = useThemeColors();
  const inputRef = useRef(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const shouldSecure = secureTextEntry && !isPasswordVisible;

  return (
    <View style={[styles.container, style]}>
      {label ? (
        <Text style={[styles.label, { color: theme.textPrimary }]}>
          {label}
        </Text>
      ) : null}
      <Pressable
        onPress={() => {
          if (editable) {
            inputRef.current?.focus();
          }
        }}
        style={[
          styles.inputWrapper,
          multiline && styles.multilineWrapper,
          {
            backgroundColor: editable ? theme.surface : theme.surfaceAlt,
            borderColor: error
              ? theme.danger
              : isFocused
              ? theme.primary
              : theme.border,
          },
          isFocused && styles.focusedInputWrapper,
        ]}
      >
        {iconName ? (
          <Ionicons
            name={iconName}
            size={20}
            color={
              error
                ? theme.danger
                : isFocused
                ? theme.primary
                : theme.textSecondary
            }
            style={[styles.leftIcon, multiline && { marginTop: 12 }]}
          />
        ) : null}

        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            { color: theme.textPrimary },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
          secureTextEntry={shouldSecure}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...rest}
        />

        {secureTextEntry ? (
          <TouchableOpacity
            style={styles.eyeIcon}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        ) : null}
      </Pressable>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 50,
  },
  multilineWrapper: {
    minHeight: 92,
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  focusedInputWrapper: {
    borderColor: colors.primaryLight,
    shadowColor: colors.primaryLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  errorInputWrapper: {
    borderColor: colors.danger,
    backgroundColor: '#FFF5F5',
  },
  disabledInputWrapper: {
    backgroundColor: '#F1F5F9',
    borderColor: colors.border,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    minHeight: 46,
    color: colors.textPrimary,
    fontSize: typography.fontSizes.md,
  },
  multilineInput: {
    minHeight: 72,
    paddingTop: 2,
  },
  eyeIcon: {
    padding: 6,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.fontSizes.xs,
    marginTop: 4,
    marginLeft: 4,
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.xs,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default CustomInput;
 