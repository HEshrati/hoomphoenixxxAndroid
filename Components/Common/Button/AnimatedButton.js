import React, {useRef, useEffect, useState} from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Image,
  // Animated,
} from 'react-native';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import IconF from 'react-native-vector-icons/Feather';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {Shadow, RoundedRect, Canvas, Blur} from '@shopify/react-native-skia';
import Animated, {
  useSharedValue,
  withSpring,
  useAnimatedStyle,
} from 'react-native-reanimated';
const AnimatedButton = props => {
  // const transformAnim = useRef(new Animated.Value(0)).current;
  const transformAnim = useSharedValue({height: wp(14)});
  const [increaseHeight, setIncreaseHeight] = useState(wp(14));
  const [openBtn, setOpenBtn] = useState(false);
  const animatedstyle = useAnimatedStyle(() => {
    return {
      height: withSpring(transformAnim.value.height, {
        duration: 200,
      }),
    };
  });
  useEffect(() => {
    // console.log('dari call mishi?', openBtn);
    if (openBtn) {
      setIncreaseHeight(props.dataLen ? wp(8 * (props.dataLen + 2)) : wp(14));
      transformAnim.value = {
        height: props.dataLen ? wp(8 * (props.dataLen + 2)) : wp(14),
      };
      // Animated.spring(transformAnim, {
      //   toValue: props.dataLen ? wp(8 * (props.dataLen + 2)) : wp(14),
      //   useNativeDriver: false,
      // }).start();
    } else {
      setIncreaseHeight(wp(14));
      transformAnim.value = {
        height: wp(14),
      };
      // Animated.spring(transformAnim, {
      //   toValue: wp(7),
      //   useNativeDriver: false,
      // }).start();
    }
  }, [openBtn]);
  const animatedContent = () => {
    return (
      <Animated.View
        style={[
          styles.viewWrapper,
          props.viewWrapper,
          animatedstyle,
          // {
          //   // flexDirection: props.rtl ? 'row-reverse' : 'row',
          //   transformAnim,
          // },
        ]}>
        <View
          style={[
            styles.txtAndIconWrapper,
            {flexDirection: props.rtl ? 'row-reverse' : 'row'},
          ]}>
          <View
            style={[
              styles.leftSide,
              {flexDirection: props.rtl ? 'row-reverse' : 'row'},
            ]}>
            {props.imgUrl ? (
              <Image
                style={[styles.img, props.imgStyle]}
                source={props.imgUrl}
              />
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
          <View
            style={[
              styles.rightSide,
              {
                justifyContent: props.rtl ? 'flex-start' : 'flex-end',
              },
            ]}>
            {props.hasTxt ? (
              <Text style={[styles.textstyle, props.textstyle]}>
                {props.selectedTxt}
              </Text>
            ) : null}
            {props.rtl && !props.hasTxt && !openBtn ? (
              <IconF
                style={[styles.iconstyle, props.iconstyle]}
                name={'chevron-left'}
                size={wp(5)}
                color={props.iconcolor || Types.COLORS.hexDarkBlue}
              />
            ) : !props.rtl && !props.hasTxt && !openBtn ? (
              <IconF
                style={[styles.iconstyle, props.iconstyle]}
                name={'chevron-right'}
                size={wp(5)}
                color={props.iconcolor || Types.COLORS.hexDarkBlue}
              />
            ) : openBtn && !props.hasTxt ? (
              <IconF
                style={[styles.iconstyle, props.iconstyle]}
                name={'chevron-down'}
                size={wp(5)}
                color={props.iconcolor || Types.COLORS.hexDarkBlue}
              />
            ) : null}
          </View>
        </View>
        {openBtn ? props.children : null}
      </Animated.View>
    );
  };
  const actionOnBtn = () => {
    setOpenBtn(prev => !prev);
  };
  return (
    <View
      style={[
        styles.buttonstyle,
        props.style,
        {
          // backgroundColor: Types.COLORS.transparent,
          height: increaseHeight + wp(4),
        },
      ]}>
      <Canvas
        style={[
          styles.inner,
          props.canvaStyle,
          {
            // backgroundColor: Types.COLORS.transparent,
            height: increaseHeight + wp(4),
          },
        ]}>
        <RoundedRect
          x={wp(2)}
          y={wp(2)}
          width={props.canvaStyle.width - wp(4)}
          height={increaseHeight}
          r={wp(3)}
          color={props.canvaStyle.backgroundColor}>
          <Blur blur={1} />
          <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
          <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
        </RoundedRect>
      </Canvas>
      <TouchableOpacity
        style={[
          styles.innerBtn,
          props.style,
          // {backgroundColor: Types.COLORS.transparent},
        ]}
        onPress={actionOnBtn}>
        {animatedContent()}
      </TouchableOpacity>
    </View>
  );
};
export {AnimatedButton};

const styles = StyleSheet.create({
  buttonstyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.transparent,
    justifyContent: 'center',
    minHeight: wp(18),
    minWidth: wp(85),
    overflow: 'hidden',
    // width: wp(80),
    // height: wp(20),
    // elevation: wp(1),
    // paddingVertical: wp(4),
    // borderRadius: wp(4),
    // borderWidth: 1,
    // marginVertical: 0,
    // borderColor: Types.COLORS.black,
    // alignItems: 'stretch',
  },
  iconstyle: {
    // flex:2,
    alignSelf: 'center',
    // marginHorizontal: wp(1),
  },
  img: {
    height: wp(5),
    resizeMode: 'contain',
    width: wp(5),
  },
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(20),
    justifyContent: 'center',
    position: 'absolute',
    width: wp(80),
    overflow: 'hidden',
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  innerBtn: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    justifyContent: 'center',
    overflow: 'hidden',
    // position: 'absolute',
    // top: wp(20),
    // left: wp(16),
    // width: wp(80),
    // height: wp(20),
  },
  leftSide: {
    flexDirection: 'row',
    height: '100%',
    width: '70%',
    // backgroundColor: 'blue',
  },
  rightSide: {
    flexDirection: 'row',
    height: '100%',
    width: '30%',
    // backgroundColor: 'white',
  },
  textstyle: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginHorizontal: wp(2),
    position: 'relative',
    textAlign: 'center',
    // top: -wp(0.5),
  },
  txtAndIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(7),
    justifyContent: 'space-between',
    width: '100%',
    // backgroundColor: 'red',
  },
  viewWrapper: {
    // alignSelf: 'stretch',
    alignItems: 'center',
    // backgroundColor: 'red',
    // flexDirection: 'row',
    justifyContent: 'space-around',
    width: wp(72),
    // paddingHorizontal: wp(2),
  },
});
