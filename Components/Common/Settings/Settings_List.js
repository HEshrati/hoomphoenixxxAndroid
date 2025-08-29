/* eslint-disable prettier/prettier */
import React from 'react';
import {View, Text, StyleSheet, Image, TouchableOpacity} from 'react-native';
import IconF from 'react-native-vector-icons/Feather';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import * as Types from '../../utils/Types';
import {wp} from '../styles/CustomStyle';
import {Shadow, RoundedRect, Canvas, LinearGradient, vec, Blur} from '@shopify/react-native-skia';
const Settings_List = props => {
  const {
    style,
    desc,
    rtl,
    font,
    title,
    body,
    img,
    disabled,
    onListClick,
    iconname,
    iconColor,
    titleStyle,
    descStyle,
    iconSize,
    imgStyle,
    bodyStyle,
    extraIcons,
    isActive,
    isMerged,
    info,
    infoStyle,
    fromServer,
    gradientArray,
  } = props;
  return (
    <TouchableOpacity
      activeOpacity={1}
      disabled={disabled}
      style={[
        styles.container,
        style,
        {flexDirection: !rtl ? 'row-reverse' : 'row'},
      ]}
      onPress={onListClick}>
      <Canvas
        style={[styles.inner, style, {backgroundColor: Types.COLORS.transparent}]}>
        <RoundedRect
          x={wp(1)}
          y={wp(1)}
          width={style.width - wp(2)}
          height={style.height - wp(2)}
          r={wp(3)}
          color={style.backgroundColor}>
            <Blur blur={1} />
            {gradientArray && (
              <LinearGradient
                start={vec(256, 256)}
                end={vec(0, 0)}
                colors={gradientArray}
              />
            )}
          <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
          <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
        </RoundedRect>
      </Canvas>
      <View style={styles.dotWrapper}>
        <IconF
          name={'chevron-right'}
          size={wp(6)}
          color={Types.COLORS.hexLightGreen}
        />
      </View>
      <View style={styles.detailsWrapper}>
        <Text style={[styles.text, titleStyle, {fontFamily: font}]}>
          {title}
        </Text>
        {body ? (
          <Text style={[styles.desc, bodyStyle, {fontFamily: font}]}>
            {body}
          </Text>
        ) : null}
        {info ? (
          <Text style={[styles.desc, infoStyle, {fontFamily: font}]}>
            {info}
          </Text>
        ) : null}
        {desc ? (
          <Text style={[styles.desc, descStyle, {fontFamily: font}]}>
            {desc}
          </Text>
        ) : null}
      </View>
      <View>
        <View style={styles.iconOrImgWrapper}>
          {props.img && fromServer ? (
            <Image style={[styles.img, imgStyle]} source={{uri: img}} />
          ) : props.img && !fromServer ? (
            <Image style={[styles.img, imgStyle]} source={img} />
            ) : (
            <IconF
              name={iconname}
              size={iconSize || wp(6)}
              color={iconColor || 'white'}
            />

          )}
        </View>
        {extraIcons ? (
          <View style={styles.extraIconWrapper}>
            <IconM
              name={isActive ? 'checkbox-outline' : 'checkbox-blank-outline'}
              size={wp(5.5)}
              color={
                isActive
                  ? Types.COLORS.hexLightGreen
                  : Types.COLORS.hexLightGrey
              }
            />
            <IconM
              name={isMerged ? 'checkbox-outline' : 'checkbox-blank-outline'}
              size={wp(5.5)}
              color={
                isMerged
                  ? Types.COLORS.hexLightGreen
                  : Types.COLORS.hexLightGrey
              }
            />
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};
export {Settings_List};
const styles = StyleSheet.create({
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(35),
    justifyContent: 'center',
    position: 'absolute',
    width: wp(85),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
    // overflow: 'hidden',
  },
  container: {
    alignItems: 'center',
    borderRadius: wp(4),
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: wp(1),
    // alignSelf: 'stretch',
    // backgroundColor: Types.COLORS.hexLightGrey,
    // paddingHorizontal: wp(1),
    // paddingVertical: wp(3),
    // borderWidth: 1.5,
    // borderColor: Types.COLORS.hexSuperLightGray,
  },
  detailsWrapper: {
    height: '99%',
    justifyContent: 'space-around',
    padding: wp(3),
    width: '52%',
    // flex: 7,
    // alignItems: 'center',
    // backgroundColor: 'red',
  },
  iconOrImgWrapper: {
    alignItems: 'center',
    flex: 0.7,
    justifyContent: 'center',
    paddingHorizontal: wp(3),
    // width: '40%',
    // height: '99%',
    // alignSelf: 'stretch',
    // backgroundColor: 'blue',
  },
  extraIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 0.3,
    justifyContent: 'space-between',
    paddingHorizontal: wp(3),
    // width: '40%',
    // height: '99%',
    // alignSelf: 'stretch',
    // backgroundColor: 'red',
  },
  dotWrapper: {
    alignItems: 'center',
    borderLeftColor: Types.COLORS.hexLightGreen,
    borderLeftWidth: 1,
    height: '80%',
    justifyContent: 'center',
    width: '9%',
    // flex: 1,
    // alignSelf: 'stretch',
    // backgroundColor: 'red',
  },
  img: {
    height: wp(27),
    resizeMode: 'contain',
    width: wp(27),
  },
  text: {
    color: Types.COLORS.hexWhite2,
    fontSize: wp(3.5),
    marginHorizontal: wp(1),
  },
  desc: {
    color: Types.COLORS.hexWhite2,
    fontSize: wp(3),
    marginHorizontal: wp(2),
  },
});
