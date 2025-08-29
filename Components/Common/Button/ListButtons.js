import React from 'react';
import {StyleSheet, TouchableOpacity, View, Text, Image} from 'react-native';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import IconF from 'react-native-vector-icons/Feather';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {Shadow, RoundedRect, Canvas, Blur} from '@shopify/react-native-skia';

const ListButtons = props => {
  const contentInside = () => {
    return (
      <View
        style={[
          styles.viewWrapper,
          props.viewWrapper,
          {flexDirection: props.rtl ? 'row-reverse' : 'row'},
        ]}>
        <View
          style={[
            styles.txtAndIconWrapper,
            {flexDirection: props.rtl ? 'row-reverse' : 'row'},
          ]}>
          {props.imgUrl ? (
            <Image style={[styles.img, props.imgStyle]} source={props.imgUrl} />
          ) : null}
          {props.iconname && props.packageName == 'Feather' ? (
            <IconF
              style={[styles.iconstyle, props.iconstyle]}
              name={props.iconname || 'account'}
              size={props.iconsize || wp(5)}
              color={props.iconcolor || '#fff'}
            />
          ) : props.iconname && props.packageName == 'Material' ? (
            <IconM
              style={[styles.iconstyle, props.iconstyle]}
              name={props.iconname || 'account'}
              size={props.iconsize || wp(5)}
              color={props.iconcolor || '#fff'}
            />
          ) : null}
          {props.buttonText ? (
            <Text style={[styles.textstyle, props.textstyle]}>
              {props.buttonText}
            </Text>
          ) : null}
        </View>
        {props.hasTxt ? (
          <Text
            numberOfLines={1}
            style={[styles.childTextstyle, props.textstyle]}>
            {props.selectedTxt}
          </Text>
        ) : null}
        {props.rtl && !props.hasTxt ? (
          <IconF
            style={[styles.iconstyle, props.iconstyle]}
            name={'chevron-left'}
            size={wp(5)}
            color={props.iconcolor || Types.COLORS.hexDarkBlue}
          />
        ) : !props.rtl && !props.hasTxt ? (
          <IconF
            style={[styles.iconstyle, props.iconstyle]}
            name={'chevron-right'}
            size={wp(5)}
            color={props.iconcolor || Types.COLORS.hexDarkBlue}
          />
        ) : null}
      </View>
    );
  };
  return (
    <View
      style={[
        styles.innerWrapper,
        props.style,
        {backgroundColor: Types.COLORS.transparent},
      ]}>
      <Canvas
        style={[
          styles.inner,
          props.style,
          {backgroundColor: Types.COLORS.transparent},
        ]}>
        <RoundedRect
          x={wp(2)}
          y={wp(2)}
          width={props.style.width - wp(4)}
          height={props.style.height - wp(4)}
          r={wp(3)}
          color={props.style.backgroundColor}>
          <Blur blur={1} />
          <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
          <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
        </RoundedRect>
      </Canvas>
      <TouchableOpacity
        disabled={props.isDisabled}
        style={[props.style, styles.innerBtn]}
        onPress={props.onbuttonclick}>
        {contentInside()}
      </TouchableOpacity>
    </View>
  );
};
export {ListButtons};

const styles = StyleSheet.create({
  childTextstyle: {
    // alignSelf: 'center',
    color: Types.COLORS.hexSuperLightGray,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    // position: 'relative',
    textAlign: 'center',
    width: '30%',
    // marginHorizontal: wp(2),
    // backgroundColor: 'red',
    // top: -wp(0.5),
  },
  iconstyle: {
    // flex:2,
    alignSelf: 'center',
    marginHorizontal: wp(2),
  },
  img: {
    height: wp(5),
    resizeMode: 'contain',
    width: wp(5),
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
  txtAndIconWrapper: {
    flexDirection: 'row',
    height: '100%',
    width: '70%',
    // backgroundColor: 'yellow',
  },
  viewWrapper: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: wp(2),
    // backgroundColor: 'blue'
  },
});
