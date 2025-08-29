import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  View,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {
  Shadow,
  RoundedRect,
  Canvas,
  LinearGradient,
  vec,
  Blur,
} from '@shopify/react-native-skia';
const ButtonWithIcon = props => {
  const {
    loading,
    style,
    gradientArray,
    onbuttonclick,
    textstyle,
    buttonText,
    iconstyle,
    iconname,
    iconsize,
    iconcolor,
    imgUrl,
    imgStyle,
    loadingColor,
    viewWrapper,
    bottomShadow,
    topShadow,
  } = props;
  const contentInside = () => {
    if (loading) {
      return (
        <ActivityIndicator
          color={loadingColor ? loadingColor : '#fff'}
          size="small"
        />
      );
    } else {
      return (
        <View style={[styles.viewWrapper, viewWrapper]}>
          {imgUrl ? (
            <Image style={[styles.img, imgStyle]} source={imgUrl} />
          ) : null}
          {buttonText ? (
            <Text style={[styles.textstyle, textstyle]}>{buttonText}</Text>
          ) : null}
          {iconname ? (
            <Icon
              style={[styles.iconstyle, iconstyle]}
              name={iconname || 'account'}
              size={iconsize || wp(5)}
              color={iconcolor || '#fff'}
            />
          ) : null}
        </View>
      );
    }
  };
  return (
    <View
      style={[
        styles.innerWrapper,
        style,
        {backgroundColor: Types.COLORS.transparent},
      ]}>
      <Canvas
        style={[
          styles.inner,
          style,
          {backgroundColor: Types.COLORS.transparent},
        ]}>
        <RoundedRect
          x={wp(2)}
          y={wp(2)}
          width={style && style.width ? style.width - wp(4) : wp(80)}
          height={style && style.height ? style.height - wp(4) : wp(15)}
          r={wp(3)}
          color={
            style && style.backgroundColor
              ? style.backgroundColor
              : Types.COLORS.hexNeuGray
          }>
          <Blur blur={1} />
          {gradientArray && (
            <LinearGradient
              start={vec(256, 256)}
              end={vec(0, 0)}
              colors={gradientArray}
            />
          )}
          <Shadow
            dx={4}
            dy={4}
            blur={3}
            color={bottomShadow ? bottomShadow : Types.COLORS.hexLightGrey2}
          />
          <Shadow
            dx={-4}
            dy={-4}
            blur={3}
            color={topShadow ? topShadow : Types.COLORS.hexWhite2}
          />
        </RoundedRect>
      </Canvas>
      <TouchableOpacity
        disabled={loading}
        // style={[styles.buttonstyle, style]}
        style={[style, styles.innerBtn]}
        onPress={onbuttonclick}>
        {contentInside()}
      </TouchableOpacity>
    </View>
  );
};
export {ButtonWithIcon};

const styles = StyleSheet.create({
  innerBtn: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(20),
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'absolute',
    width: wp(80),
    // top: wp(20),
    // left: wp(16),
  },
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    height: wp(20),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(80),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(20),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(80),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  viewWrapper: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  img: {
    height: wp(5),
    resizeMode: 'contain',
    width: wp(5),
  },
  textstyle: {
    alignSelf: 'center',
    color: Types.COLORS.hexSuperLightGray,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginHorizontal: wp(2),
    position: 'relative',
    textAlign: 'center',
    // top: -wp(0.5),
  },
  iconstyle: {
    // flex:2,
    alignSelf: 'center',
    marginHorizontal: wp(2),
  },
});
