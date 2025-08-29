import React from 'react';
import {StyleSheet, View, Pressable} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {
  Shadow,
  RoundedRect,
  Canvas,
  Circle,
  LinearGradient,
  vec,
  Blur,
  RadialGradient,
} from '@shopify/react-native-skia';
const SelectingDeviceBtn = props => {
  const {
    children,
    innerStyle,
    pressableView,
    onPress,
    isDisable,
    isCircle,
    circleStyle,
    gradientArray,
    radialGradientArray,
    activeTopShadow,
    activeBottomShadow,
    inActiveTopShadow,
    inActiveBottomShadow,
    showColorInTouch,
    radialCenter,
    radialR,
  } = props;
  return (
    <View
      style={[
        styles.innerWrapper,
        innerStyle,
        {backgroundColor: Types.COLORS.transparent},
      ]}>
      <Canvas
        onTouchStart={onPress}
        style={[
          styles.inner,
          innerStyle,
          {backgroundColor: Types.COLORS.transparent},
        ]}>
        {!isDisable && !isCircle ? (
          <RoundedRect
            x={wp(2)}
            y={wp(2)}
            width={innerStyle.width - wp(4)}
            height={innerStyle.height - wp(4)}
            r={wp(3)}
            color={innerStyle.backgroundColor}>
            {gradientArray && (
              <LinearGradient
                start={vec(256, 256)}
                end={vec(0, 0)}
                colors={gradientArray}
              />
            )}
            {radialGradientArray && (
              <RadialGradient
                c={vec(radialCenter.x, radialCenter.y)}
                r={radialR}
                colors={radialGradientArray}
              />
            )}
            <Blur blur={1} />
            <Shadow
              dx={4}
              dy={4}
              blur={3}
              color={
                activeBottomShadow
                  ? activeBottomShadow
                  : Types.COLORS.hexLightGrey2
              }
            />
            <Shadow
              dx={-4}
              dy={-4}
              blur={3}
              color={activeTopShadow ? activeTopShadow : Types.COLORS.hexWhite2}
            />
          </RoundedRect>
        ) : !isCircle ? (
          <RoundedRect
            x={wp(2)}
            y={wp(2)}
            width={innerStyle.width - wp(4)}
            height={innerStyle.height - wp(4)}
            r={wp(3)}
            color={innerStyle.backgroundColor}>
            {gradientArray && (
              <LinearGradient
                start={vec(256, 256)}
                end={vec(0, 0)}
                colors={gradientArray}
              />
            )}
            <Blur blur={1} />
            <Shadow
              dx={4}
              dy={4}
              blur={3}
              color={
                inActiveTopShadow
                  ? inActiveTopShadow
                  : Types.COLORS.hexLightGrey2
              }
              inner
            />
            <Shadow
              dx={-4}
              dy={-4}
              blur={3}
              color={
                inActiveBottomShadow
                  ? inActiveBottomShadow
                  : Types.COLORS.hexWhite2
              }
              inner
            />
          </RoundedRect>
        ) : (
          <Circle
            cx={circleStyle.cx}
            cy={circleStyle.cy}
            r={circleStyle.r}
            color={circleStyle.backgroundColor}>
            <Blur blur={1} />
            {gradientArray && (
              <LinearGradient
                start={vec(256, 256)}
                end={vec(0, 0)}
                colors={gradientArray}
              />
            )}
            <Shadow dx={4} dy={4} blur={2} color={Types.COLORS.hexLightGrey2} />
            <Shadow dx={-4} dy={-4} blur={2} color={Types.COLORS.hexWhite2} />
          </Circle>
        )}
      </Canvas>
      {pressableView ? (
        <Pressable
          disabled={isDisable}
          onPress={onPress}
          android_ripple={{
            color:
              !isCircle && showColorInTouch
                ? Types.COLORS.hexLightGreen
                : 'transparent',
            foreground: true,
          }}
          style={({pressed}) => [
            innerStyle,
            styles.innerBtn,
            {
              width: innerStyle.width - wp(4),
              height: innerStyle.height - wp(4),
            },
          ]}>
          {children}
        </Pressable>
      ) : (
        <View
          style={[
            innerStyle,
            styles.innerBtn,
            {
              width: innerStyle.width - wp(5),
              height: innerStyle.height - wp(5),
            },
          ]}>
          {children}
        </View>
      )}
    </View>
  );
};
export {SelectingDeviceBtn};

const styles = StyleSheet.create({
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    height: wp(12),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(12),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  innerBtn: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(12),
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'absolute',
    width: wp(12),
    // top: wp(20),
    // left: wp(16),
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(12),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(12),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
});
