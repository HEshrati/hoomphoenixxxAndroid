import React, {useEffect, useRef} from 'react';
import {TouchableOpacity, Animated, StyleSheet} from 'react-native';
import * as Types from '../../utils/Types';
import {wp} from '../styles/CustomStyle';
const Switch = props => {
  const {onSwitchClick, isOn, size, reverse, viewStyle} = props;
  const transferAnim = useRef(new Animated.Value(0)).current;
  const isSmall = size == 'large' ? false : true;
  useEffect(() => {
    if (!reverse) {
      if (isOn) {
        Animated.spring(transferAnim, {
          toValue: isSmall ? wp(5.3) : wp(6.6),
          useNativeDriver: true,
        }).start();
      } else {
        Animated.spring(transferAnim, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    } else {
      if (!isOn) {
        Animated.spring(transferAnim, {
          toValue: isSmall ? wp(5.3) : wp(6.6),
          useNativeDriver: true,
        }).start();
      } else {
        Animated.spring(transferAnim, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    }
  }, [isOn, reverse]);
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[
        isSmall ? styles.switchSmall : styles.switch,
        viewStyle,
        isOn ? {backgroundColor: Types.COLORS.hexDarkGreen} : null,
      ]}
      onPress={onSwitchClick}>
      <Animated.View
        style={[
          isSmall ? styles.circleSmall : styles.circle,
          {
            transform: [
              {
                translateX: transferAnim,
              },
            ],
          },
        ]}
      />
    </TouchableOpacity>
  );
};
export {Switch};
const styles = StyleSheet.create({
  switch: {
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: 100,
    height: wp(8.5),
    justifyContent: 'center',
    paddingHorizontal: 1,
    width: wp(15),
  },
  switchSmall: {
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: 100,
    height: wp(6.5),
    justifyContent: 'center',
    paddingHorizontal: 1,
    width: wp(12),
  },
  circle: {
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: 100,
    borderWidth: 0.5,
    elevation: 5,
    height: wp(8),
    width: wp(8),
  },
  circleSmall: {
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: 100,
    borderWidth: 0.5,
    elevation: 5,
    height: wp(6),
    width: wp(6),
  },
});
