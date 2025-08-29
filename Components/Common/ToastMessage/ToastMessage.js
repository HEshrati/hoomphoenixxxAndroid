import React from 'react';
import {View, TouchableOpacity, Text, StyleSheet} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import Toast, {
  BaseToast,
  ErrorToast,
  InfoToast,
} from 'react-native-toast-message';

const ToastMessage = () => {
  const toastConfig = {
    success: props => (
      <BaseToast
        {...props}
        style={{
          borderLeftColor: props.borderLeftColor
            ? props.borderLeftColor
            : Types.COLORS.hexLightGreen,
        }}
        contentContainerStyle={{
          paddingHorizontal: props.paddingHorizontal
            ? props.paddingHorizontal
            : 0,
        }}
        text1Style={{
          fontSize: props.fontSize ? props.fontSize : wp(3.5),
          fontFamily: props.fontFamily
            ? props.fontFamily
            : Types.FONTS[props.language],
        }}
      />
    ),
    error: props => (
      <ErrorToast
        {...props}
        text1Style={{
          fontSize: props.fontSize ? props.fontSize : wp(3.5),
          fontFamily: props.fontFamily
            ? props.fontFamily
            : Types.FONTS[props.language],
        }}
        text2Style={{
          fontSize: props.fontSize ? props.fontSize : wp(3.5),
          fontFamily: props.fontFamily
            ? props.fontFamily
            : Types.FONTS[props.language],
        }}
      />
    ),
    tomatoToast: ({ text1, props }) => (
      <View style={{ height: 60, width: '100%', backgroundColor: 'tomato' }}>
        <Text style={{fontSize: props.fontSize}}>{text1}</Text>
        <Text>{props.uuid}</Text>
      </View>
    ),
  };
  return <Toast config={toastConfig} />;
};

export {ToastMessage};
