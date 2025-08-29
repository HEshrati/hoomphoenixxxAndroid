import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  TouchableOpacity,
} from 'react-native';
import IconF from 'react-native-vector-icons/Feather';
import * as Types from '../../utils/Types';
import {wp} from '../styles/CustomStyle';
const Settings_with_switch = props => {
  const {
    style,
    desc,
    rtl,
    font,
    title,
    img,
    iconname,
    iconColor,
    titleStyle,
    descStyle,
    iconSize,
    size,
    isOn,
    onSwitchClick,
  } = props;
  const transferAnim = useRef(new Animated.Value(0)).current;
  const isSmall = size == 'large' ? false : true;
  useEffect(() => {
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
  }, [isOn]);
  return (
    <View
      style={[
        styles.wrapper,
        style,
        {flexDirection: !rtl ? 'row-reverse' : 'row'},
      ]}>
      <TouchableOpacity
        activeOpacity={0.9}
        style={[
          isSmall ? styles.switchSmall : styles.switch,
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
          ]}/>
      </TouchableOpacity>
      <View style={styles.container}>
        <View style={styles.detailsWrapper}>
          <Text style={[styles.text, titleStyle, {fontFamily: font}]}>
            {title}
          </Text>
          {desc ? (
            <Text style={[styles.desc, descStyle, {fontFamily: font}]}>
              {desc}
            </Text>
          ) : null}
        </View>
        <View style={styles.iconOrImgWrapper}>
          {props.img ? (
            <Image style={styles.img} source={img} />
          ) : (
            <IconF
              name={iconname}
              size={iconSize || wp(6)}
              color={iconColor || 'white'}
            />
          )}
        </View>
      </View>
    </View>
  );
};
export {Settings_with_switch};
const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: Types.COLORS.hexLightGreen,
    borderColor: Types.COLORS.hexLightGreen,
    borderRadius: wp(1),
    borderWidth: 1,
    justifyContent: 'space-between',
    marginBottom: wp(1.5),
    paddingHorizontal: wp(1),
    paddingVertical: wp(3),
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: 10,
    width: wp(40),
    // backgroundColor:'grey'
  },
  detailsWrapper: {
    // flex: 7,
    justifyContent: 'center',
  },
  iconOrImgWrapper: {
    // flex: 1,
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  img: {
    height: wp(6),
    resizeMode: 'contain',
    width: wp(6),
  },
  text: {
    color: Types.COLORS.hexWhite2,
    fontSize: wp(3.5),
    marginHorizontal: wp(1),
    paddingRight: 10,
  },
  desc: {
    color: Types.COLORS.hexWhite2,
    fontSize: wp(3),
    marginHorizontal: wp(2),
  },
  switch: {
    backgroundColor: Types.COLORS.hexWhiteGrey,
    borderRadius: 100,
    height: wp(8.5),
    justifyContent: 'center',
    paddingHorizontal: 1,
    width: wp(15),
  },
  switchSmall: {
    backgroundColor: Types.COLORS.hexWhiteGrey,
    borderRadius: 100,
    height: wp(6.5),
    justifyContent: 'center',
    paddingHorizontal: 1,
    width: wp(12),
  },
  circle: {
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexWhiteGrey,
    borderRadius: 100,
    borderWidth: 0.5,
    elevation: 5,
    height: wp(8),
    width: wp(8),
  },
  circleSmall: {
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexWhiteGrey,
    borderRadius: 100,
    borderWidth: 0.5,
    elevation: 5,
    height: wp(6),
    width: wp(6),
  },
});
