import React from 'react';
import {StyleSheet, View, Text, Image, TouchableOpacity} from 'react-native';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import IconF from 'react-native-vector-icons/Feather';
import IconE from 'react-native-vector-icons/EvilIcons';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {Switch} from '../Switch/Switch';
import {Shadow, RoundedRect, Canvas, Blur} from '@shopify/react-native-skia';

const SwitchButton = props => {
  const [isEnabled, setIsEnabled] = React.useState(props.switchValue);
  const toggleSwitch = () => setIsEnabled(previousState => !previousState);
  const contentInside = () => {
    return (
      <View
        style={[
          // styles.viewWrapper,
          styles.innerWrapper,
          props.viewWrapper,
          {
            backgroundColor: Types.COLORS.transparent,
          },
        ]}>
        <Canvas
          style={[
            styles.inner,
            props.viewWrapper,
            {backgroundColor: Types.COLORS.transparent},
          ]}>
          <RoundedRect
            x={wp(2)}
            y={wp(2)}
            width={props.viewWrapper.width - wp(4)}
            height={props.viewWrapper.height - wp(4)}
            r={wp(3)}
            color={props.viewWrapper.backgroundColor}>
            <Blur blur={1} />
            <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
            <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
          </RoundedRect>
        </Canvas>
        <View
          style={[
            styles.txtAndIconWrapper,
            {
              flexDirection: props.rtl ? 'row-reverse' : 'row',
              right: props.rtl ? wp(6) : wp(28),
            },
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
        {props.hasEdit ? (
          <TouchableOpacity
            style={[styles.editBtn, {left: props.rtl ? wp(17) : wp(52)}]}
            onPress={props.onEditAction}>
            <IconE
              name={'gear'}
              size={wp(8)}
              color={Types.COLORS.hexDarkGreen}
            />
          </TouchableOpacity>
        ) : null}
        <Switch
          viewStyle={{position: 'absolute', right: props.rtl ? wp(68) : wp(5)}}
          reverse={props.rtl}
          isOn={isEnabled}
          onSwitchClick={() => {
            toggleSwitch();
            props.switchState(!isEnabled);
          }}
          size="small"
        />
      </View>
    );
  };
  return contentInside();
};
export {SwitchButton};

const styles = StyleSheet.create({
  editBtn: {
    alignItems: 'center',
    height: wp(9),
    justifyContent: 'center',
    position: 'absolute',
    width: '20%',
    // backgroundColor: 'red',
  },
  iconstyle: {
    // flex:2,
    alignSelf: 'center',
    // marginHorizontal: wp(2),
  },
  img: {
    height: wp(5),
    resizeMode: 'contain',
    width: wp(5),
  },
  inner: {
    backgroundColor: Types.COLORS.hexWhite2,
    alignItems: 'center',
    justifyContent: 'center',
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
    width: wp(80),
    overflow: 'hidden',
    height: wp(20),
    borderRadius: wp(3),
  },
  innerWrapper: {
    backgroundColor: Types.COLORS.transparent,
    alignItems: 'center',
    justifyContent: 'center',
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
    width: wp(80),
    height: wp(20),
    overflow: 'hidden',
  },
  textstyle: {
    marginHorizontal: wp(2),
    alignSelf: 'center',
    textAlign: 'center',
    color: Types.COLORS.hexSuperLightGray,
    fontSize: wp(4),
    position: 'relative',
    // top: -wp(0.5),
    fontFamily: Types.FONTS[0],
  },
  txtAndIconWrapper: {
    flexDirection: 'row',
    height: '100%',
    position: 'absolute',
    right: wp(28),
    width: '60%',
    // backgroundColor: 'red',
  },
});
