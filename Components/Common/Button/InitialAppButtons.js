import React from 'react';
import {StyleSheet, Text, View, Image, TouchableOpacity} from 'react-native';
import {wp} from '../styles/CustomStyle';
import Icon from 'react-native-vector-icons/Feather';
import * as Types from '../../utils/Types';
import {
  Shadow,
  RoundedRect,
  Canvas,
  LinearGradient,
  vec,
  Blur,
} from '@shopify/react-native-skia';
const InitialAppButtons = props => {
  const {
    x,
    y,
    r,
    width,
    height,
    gradientArray,
    language,
    headerTxt,
    image,
    descriptionTxt,
    onPresHandler,
    continueTxt,
    wrapperStyle,
  } = props;
  return (
    <View style={[styles.getAccessTutorialWrapper, wrapperStyle]}>
      <Canvas style={styles.canvaStyle}>
        <RoundedRect
          x={x}
          y={y}
          width={width}
          height={height}
          r={r}
          color={Types.COLORS.hexWhiteNeuBg}>
          <Blur blur={1} />
          <LinearGradient
            start={vec(256, 256)}
            end={vec(0, 0)}
            colors={gradientArray}
          />
          <Shadow dx={3} dy={3} blur={1} color={Types.COLORS.hexLightGrey2} />
          <Shadow dx={-3} dy={-3} blur={1} color={Types.COLORS.hexWhite2} />
        </RoundedRect>
      </Canvas>
      <View style={styles.imageBackgroundStyle}>
        <View
          style={[
            styles.headerGetAcc,
            {justifyContent: language ? 'flex-start' : 'flex-end'},
          ]}>
          <Text
            style={[
              styles.header,
              {
                fontFamily: Types.FONTS[language],
              },
            ]}>
            {headerTxt}
          </Text>
        </View>
        <View
          style={[
            styles.getAccDescWrapper,
            {flexDirection: language ? 'row-reverse' : 'row'},
          ]}>
          <Image style={styles.imageStyle} source={image} />
          <View style={styles.contentWrapper}>
            <Text
              style={[
                styles.firstTimeDesc,
                {fontFamily: Types.FONTS[language]},
              ]}>
              {descriptionTxt}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={onPresHandler}
          style={[
            styles.coninueWrapper,
            {
              flexDirection: language ? 'row' : 'row-reverse',
            },
          ]}>
          <Text style={[styles.header, {fontFamily: Types.FONTS[language]}]}>
            {continueTxt}
          </Text>
          {language ? (
            <Icon
              name={'chevron-right'}
              size={wp(5)}
              color={Types.COLORS.hexWhite}
            />
          ) : (
            <Icon
              name={'chevron-left'}
              size={wp(5)}
              color={Types.COLORS.hexWhite}
            />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};
export {InitialAppButtons};

const styles = StyleSheet.create({
  canvaStyle: {
    backgroundColor: Types.COLORS.transparent,
    height: wp(55),
    position: 'absolute',
    width: wp(90),
  },
  coninueWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(9),
    justifyContent: 'flex-end',
    width: '95%',
    // backgroundColor: 'red',
  },
  contentWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '70%',
    // backgroundColor: 'red',
  },
  firstTimeDesc: {
    color: Types.COLORS.hexWhite,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
  },
  getAccDescWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(29),
    justifyContent: 'flex-start',
    width: '95%',
    // backgroundColor: 'red',
  },
  getAccessTutorialWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(45),
    justifyContent: 'center',
    marginTop: wp(10),
    width: wp(85),
    // elevation: wp(1.5),
  },
  header: {
    color: Types.COLORS.hexWhite,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
  },
  headerGetAcc: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(11),
    justifyContent: 'flex-end',
    paddingVertical: wp(1),
    width: '95%',
    // backgroundColor: 'red'
  },
  imageBackgroundStyle: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: '99%',
    justifyContent: 'center',
    width: '99%',
  },
  imageStyle: {
    height: '100%',
    resizeMode: 'contain',
    width: '30%',
    // backgroundColor: 'blue',
  },
});
