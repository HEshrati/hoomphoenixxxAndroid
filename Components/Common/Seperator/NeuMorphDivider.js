import React from 'react';
import {StyleSheet} from 'react-native';
import * as Types from '../../utils/Types';
import {Shadow, RoundedRect, Canvas, Blur} from '@shopify/react-native-skia';
import {wp} from '../styles/CustomStyle';
const NeuMorphDivider = props => {
  const {x, y, width, height, r, wrapperStyle} = props;
  return (
    <Canvas style={[styles.canvaStyle, wrapperStyle]}>
      <RoundedRect
        x={x}
        y={y}
        width={width}
        height={height}
        r={r}
        color={Types.COLORS.hexWhiteNeuBg}>
        <Blur blur={1} />
        <Shadow dx={3} dy={3} blur={1} color={Types.COLORS.hexLightGrey2} />
        <Shadow dx={-3} dy={-3} blur={1} color={Types.COLORS.hexWhite2} />
      </RoundedRect>
    </Canvas>
  );
};
export {NeuMorphDivider};
const styles = StyleSheet.create({
  canvaStyle: {
    backgroundColor: Types.COLORS.transparent,
    height: wp(5),
    marginVertical: wp(3),
    width: wp(80),
  },
});
