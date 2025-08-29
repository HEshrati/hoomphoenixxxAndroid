import React from 'react';
import {StyleSheet, Pressable, View} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
const NeuMorphWithShadow = props => {
  const {
    children,
    innerStyle,
    topShadowStyle,
    bottomShadowStyle,
    pressableView,
    onPress,
    isDisable,
  } = props;
  if (pressableView) {
    return (
      <Pressable
        disabled={isDisable}
        onPress={onPress}
        android_ripple={{
          color: Types.COLORS.hexLightGreen,
          foreground: true,
        }}
        style={({pressed}) => [styles.inner, innerStyle]}>
        {children}
      </Pressable>
    );
  } else {
    return <View style={[styles.inner, innerStyle]}>{children}</View>;
  }
};
export {NeuMorphWithShadow};

const styles = StyleSheet.create({
  inner: {
    backgroundColor: Types.COLORS.hexWhite2,
    alignItems: 'center',
    justifyContent: 'center',
    // borderWidth: 0.5,
    width: wp(12),
    height: wp(12),
    borderRadius: wp(3),
    elevation: wp(2),
    // shadowColor: Types.COLORS.hexNeuGray,
    overflow: 'hidden',
  },
});
