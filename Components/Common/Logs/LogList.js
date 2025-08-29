import React from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import IconF from 'react-native-vector-icons/Feather';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
const LogList = props => {
  const {
    userName,
    name,
    userPhone,
    mode,
    logTime,
    userImage,
    isRemote,
    font,
    rtl,
    isValid,
    isOnline,
  } = props;
  let content;
  // console.log('logTime in render:', logTime);
  // let MsToDate = new Date(logTime)
  // if (command == 8 || command == 1) {
  content = (
    <View
      style={[
        styles.container,
        {
          borderLeftColor: !isValid
            ? Types.COLORS.hexYellow
            : Types.COLORS.hexLightGreen,
        },
      ]}>
      <View style={styles.detailsWrapper}>
        <Text numberOfLines={1} style={[styles.userName, {fontFamily: font}]}>
          {userName}
        </Text>
        <View style={styles.modeAndLocationWrapper}>
          <Text
            style={[
              styles.userLogDesc,
              {fontFamily: font, fontSize: rtl ? wp(2.7) : wp(3)},
            ]}>
            {mode}
          </Text>
          <Text
            style={[
              styles.userLogDesc,
              {fontFamily: font, fontSize: rtl ? wp(2.7) : wp(3)},
            ]}>
            {' / '}
          </Text>
          <Text
            style={[
              styles.userLogDesc,
              {fontFamily: font, fontSize: rtl ? wp(2.7) : wp(3)},
            ]}>
            {name}
          </Text>
        </View>
        {isRemote ? (
          <Text style={[styles.userPhoneStyle, {fontFamily: font}]} />
        ) : (
          <Text style={[styles.userPhoneStyle, {fontFamily: font}]}>
            {userPhone}
          </Text>
        )}
        <Text
          style={[
            styles.userLogDesc,
            {
              fontFamily: font,
              fontSize: rtl ? wp(2.7) : wp(3),
              textAlign: 'left',
            },
          ]}>
          {logTime}
        </Text>
      </View>
      <View style={styles.imgWrapper}>
        {isRemote ? (
          <View
            style={[
              styles.imgCircle,
              {justifyContent: 'center', alignItems: 'center'},
            ]}>
            <IconF name="user" size={wp(6)} color={Types.COLORS.hexDarkBlue} />
          </View>
        ) : (
          <View style={styles.imgCircle}>
            {userImage ? (
              <Image style={styles.img} source={{uri: userImage}} />
            ) : (
              <IconF name={'user'} size={wp(6)} color={Types.COLORS.hexBlack} />
            )}
          </View>
        )}
      </View>
      {isRemote ? (
        <View style={[styles.iconWrapper, {top: rtl ? wp(9) : wp(6.4)}]}>
          <Icon
            name={'remote'}
            size={wp(4)}
            color={Types.COLORS.hexLightGreen}
          />
        </View>
      ) : (
        <View
          style={[styles.appUserIconWrapper, {top: rtl ? wp(6.3) : wp(3.7)}]}>
          <View style={styles.iconContainer}>
            <Icon
              name={'cellphone'}
              size={wp(4)}
              color={Types.COLORS.hexLightGreen}
            />
          </View>
          <View style={styles.iconContainer}>
            {isOnline ? (
              <IconF
                name={'wifi'}
                size={wp(4)}
                color={Types.COLORS.hexLightGreen}
              />
            ) : (
              <IconF
                name={'bluetooth'}
                size={wp(4)}
                color={Types.COLORS.hexLightGreen}
              />
            )}
          </View>
        </View>
      )}
      <View style={styles.borderBottom} />
    </View>
  );
  // } else {
  //   content = null;
  // }
  return content;
};

export {LogList};
const styles = StyleSheet.create({
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    borderLeftColor: Types.COLORS.hexLightGreen,
    borderLeftWidth: wp(1),
    borderRightColor: Types.COLORS.hexLightGreenGradient1,
    borderRightWidth: 0.7,
    flexDirection: 'row',
    marginRight: wp(4),
    padding: wp(2),
    // borderTopLeftRadius: wp(2),
    // borderBottomLeftRadius: wp(2),
    // borderRadius: wp(3),
  },
  modeAndLocationWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: wp(1),
  },
  userPhoneStyle: {
    alignSelf: 'flex-end',
    color: Types.COLORS.black,
    fontSize: wp(2.5),
  },
  borderBottom: {
    alignSelf: 'stretch',
    backgroundColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 0.5,
    bottom: 0,
    height: 1,
    left: wp(10),
    position: 'absolute',
    right: wp(10),
  },
  iconWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexLightGreen,
    borderRadius: 100,
    borderWidth: 1,
    height: wp(8),
    justifyContent: 'center',
    position: 'absolute',
    right: -wp(4),
    top: wp(6.4),
    width: wp(8),
    zIndex: 1,
  },
  appUserIconWrapper: {
    alignItems: 'center',
    height: wp(14),
    justifyContent: 'space-around',
    position: 'absolute',
    right: -wp(5),
    top: wp(6.4),
    width: wp(10),
    // borderRadius: 100,
    // flexDirection: 'row',
    // borderWidth: 1,
    // borderColor: Types.COLORS.hexLightGreen,
    // backgroundColor: 'red',
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexLightGreen,
    borderRadius: wp(7) / 2,
    borderWidth: 1,
    height: wp(7),
    justifyContent: 'center',
    width: wp(7),
    zIndex: 1,
  },
  userLogDesc: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3),
  },
  userName: {
    alignSelf: 'flex-end',
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    marginBottom: wp(1),
  },
  img: {
    borderRadius: wp(9) / 2,
    height: wp(9),
    resizeMode: 'cover',
    width: wp(9),
    // flex: 1,
  },
  imgCircle: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexLightGreen,
    borderRadius: wp(10) / 2,
    borderWidth: 2,
    height: wp(10),
    justifyContent: 'center',
    width: wp(10),
    // overflow: 'hidden',
  },
  imgWrapper: {
    alignItems: 'flex-start',
    flex: 1,
    justifyContent: 'center',
  },
  detailsWrapper: {
    flex: 3,
    paddingRight: wp(3),
    // justifyContent: 'center',
    // alignItems: 'center',
    // backgroundColor:'red'
  },
});
