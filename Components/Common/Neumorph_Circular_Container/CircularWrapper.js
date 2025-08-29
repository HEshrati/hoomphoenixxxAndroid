import React from 'react';
import {StyleSheet} from 'react-native';
import * as Types from '../../utils/Types';
import {Shadow, Circle, Canvas, Blur, Group} from '@shopify/react-native-skia';
import {wp} from '../styles/CustomStyle';
const CircularWrapper = props => {
  const {
    cx,
    cy,
    r,
    canvasStyle,
    gradientArray,
    circleColor,
    hasGroup,
    cx2,
    cy2,
    r2,
    gradientArray2,
    cx3,
    cy3,
    r3,
    gradientArray3,
  } = props;
  return (
    <Canvas style={[styles.canvaStyle, canvasStyle]}>
      <Circle cx={cx} cy={cy} r={r} color={circleColor}>
        <Blur blur={1} />
        <Shadow dx={4} dy={4} blur={3} color={gradientArray[0]} />
        <Shadow dx={-4} dy={-4} blur={3} color={gradientArray[1]} />
      </Circle>
      {hasGroup ? (
        <Group>
          <Circle cx={cx2} cy={cy2} r={r2} color={circleColor}>
            <Blur blur={1} />
            <Shadow dx={4} dy={4} blur={3} color={gradientArray2[0]} />
            <Shadow dx={-4} dy={-4} blur={3} color={gradientArray2[1]} />
          </Circle>
          <Circle cx={cx3} cy={cy3} r={r3} color={circleColor}>
            <Blur blur={1} />
            <Shadow dx={4} dy={4} blur={3} color={gradientArray3[0]} />
            <Shadow dx={-4} dy={-4} blur={3} color={gradientArray3[1]} />
          </Circle>
        </Group>
      ) : null}
    </Canvas>
  );
};
export {CircularWrapper};
const styles = StyleSheet.create({
  canvaStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(80),
    justifyContent: 'center',
    width: wp(100),
  },
});
