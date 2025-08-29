import React from 'react';
import {StyleSheet, View, Image, Text, TouchableOpacity} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import Icon from 'react-native-vector-icons/Feather';
import IconI from 'react-native-vector-icons/Ionicons';
import IconE from 'react-native-vector-icons/EvilIcons';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import * as Constants from '../../utils/Constants';

const CustomList = props => {
  const {
    itemKey,
    WrapperStyle,
    onPressHandler,
    isEnable,
    isLimited,
    language,
    remainingDays,
    userTypeId,
    phoneNumber,
    emailAddress,
    displayName,
    nickName,
    accessRoleId,
    hasPub,
    deviceInfo,
    hasAvatar,
    avatar,
  } = props;
  return (
    <TouchableOpacity
      onPress={onPressHandler}
      key={itemKey}
      activeOpacity={1}
      style={[styles.innerStyle, WrapperStyle]}>
      <Icon name={'more-vertical'} size={wp(5)} color={Types.COLORS.hexBlack} />
      <View style={styles.timeTypePhoneWrapper}>
        <View style={styles.typeAndTimeWrapper}>
          <View
            style={[
              styles.remainingTimeCircularWrapper,
              {
                backgroundColor: !isEnable
                  ? Types.COLORS.hexLightGrey2
                  : Types.COLORS.hexDarkGreen,
              },
            ]}>
            {isLimited ? (
              <Text
                style={[
                  styles.remainingDaysTxt,
                  {fontFamily: Types.FONTS[language]},
                ]}>
                {remainingDays}
              </Text>
            ) : (
              <IconI
                name={'infinite'}
                size={wp(4.5)}
                color={Types.COLORS.hexWhite2}
              />
            )}
          </View>
          {userTypeId == 0 ? (
            <IconM
              name={'cellphone-wireless'}
              size={wp(4)}
              color={
                !isEnable ? Types.COLORS.hexLightGrey2 : Types.COLORS.hexBlack
              }
            />
          ) : (
            <IconM
              name={'remote'}
              size={wp(4)}
              color={
                !isEnable ? Types.COLORS.hexLightGrey2 : Types.COLORS.hexBlack
              }
            />
          )}
        </View>
        {userTypeId == 0 && phoneNumber != '' ? (
          <Text
            style={[
              styles.phoneEmailTxt,
              {
                fontFamily: Types.FONTS[language],
                color: !isEnable
                  ? Types.COLORS.hexLightGrey2
                  : Types.COLORS.hexBlack,
              },
            ]}>
            {phoneNumber}
          </Text>
        ) : userTypeId == 0 && phoneNumber == '' ? (
          <Text
            style={[
              styles.phoneEmailTxt,
              {
                fontFamily: Types.FONTS[language],
                fontSize: wp(2.1),
                color: !isEnable
                  ? Types.COLORS.hexLightGrey2
                  : Types.COLORS.hexBlack,
              },
            ]}>
            {emailAddress}
          </Text>
        ) : (
          <View />
        )}
      </View>
      <View style={styles.nameAndRoleContainer}>
        <Text
          numberOfLines={1}
          style={[
            styles.nameTxtStyle,
            {
              fontFamily: Types.FONTS[language],
              color: !isEnable
                ? Types.COLORS.hexLightGrey2
                : Types.COLORS.hexBlack,
            },
          ]}>
          {userTypeId == 0 ? displayName : nickName}
        </Text>
        {userTypeId == 0 ? (
          <Text
            style={[
              styles.roleTxt,
              {
                fontFamily: Types.FONTS[language],
                color: !isEnable
                  ? Types.COLORS.hexLightGrey2
                  : Types.COLORS.hexBlack,
              },
            ]}>
            {Constants.TXTS[language].roleTxts[accessRoleId]}
          </Text>
        ) : null}
        {hasPub ? (
          <Text
            style={[
              styles.deviceInfo,
              {
                fontFamily: Types.FONTS[language],
                color: !isEnable
                  ? Types.COLORS.hexLightGrey2
                  : Types.COLORS.hexBlack,
              },
            ]}>
            {`${deviceInfo.manufacturer} ${deviceInfo.device_model}`}
          </Text>
        ) : null}
      </View>
      {userTypeId == 0 && hasAvatar ? (
        <Image source={{uri: avatar}} style={styles.userImgStyle} />
      ) : (
        <IconE
          name={'user'}
          size={wp(10)}
          color={
            !isEnable ? Types.COLORS.hexLightGrey2 : Types.COLORS.hexDarkGreen
          }
        />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  deviceInfo: {
    color: Types.COLORS.hexLightGreenGradient3,
    fontFamily: Types.FONTS[0],
    fontSize: wp(2.5),
  },
  innerStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    borderColor: Types.COLORS.hexLightGrey,
    borderRadius: wp(3),
    borderWidth: 1,
    elevation: wp(1),
    flexDirection: 'row',
    height: 68,
    justifyContent: 'flex-end',
    margin: wp(1),
    paddingHorizontal: wp(2),
    width: wp(92),
    // marginBottom: wp(3),
  },
  nameAndRoleContainer: {
    alignItems: 'flex-end',
    height: wp(18),
    justifyContent: 'space-around',
    paddingHorizontal: wp(2),
    paddingVertical: wp(2),
    width: wp(35),
    // backgroundColor: 'red',
  },
  nameTxtStyle: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  phoneEmailTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
    paddingTop: wp(1),
  },
  remainingDaysTxt: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(2.8),
    paddingTop: wp(1),
    textAlign: 'center',
  },
  remainingTimeCircularWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(7) / 2,
    height: wp(7),
    justifyContent: 'center',
    width: wp(7),
  },
  roleTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  timeTypePhoneWrapper: {
    alignItems: 'center',
    height: wp(18),
    justifyContent: 'center',
    paddingHorizontal: wp(2),
    width: wp(39),
    // backgroundColor: 'red'
  },
  typeAndTimeWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-around',
    width: '50%',
    // backgroundColor: 'grey',
  },
  userImgStyle: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(8) / 2,
    borderWidth: 1.5,
    height: wp(8),
    justifyContent: 'center',
    width: wp(8),
  },
});

export {CustomList};
