import React from 'react';
import {View, Text, StyleSheet, Image, TouchableOpacity} from 'react-native';
import IconF from 'react-native-vector-icons/Feather';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import * as Types from '../../utils/Types';
import {wp} from '../styles/CustomStyle';
import {Shadow, RoundedRect, Canvas, Blur} from '@shopify/react-native-skia';

const Notifications_List = props => {
  const {
    style,
    desc,
    notifTypeId,
    rtl,
    font,
    title,
    img,
    disabled,
    onListClick,
    iconname,
    iconColor,
    titleStyle,
    descStyle,
    iconSize,
    imgStyle,
    seenStatus,
  } = props;
  return (
    <TouchableOpacity
      activeOpacity={0.5}
      disabled={disabled}
      style={[
        styles.container,
        style,
        {flexDirection: !rtl ? 'row-reverse' : 'row'},
      ]}
      onPress={onListClick}>
      <Canvas
        style={[
          styles.inner,
          style,
          {backgroundColor: Types.COLORS.transparent},
        ]}>
        <RoundedRect
          x={wp(1)}
          y={wp(1)}
          width={style.width - wp(2)}
          height={style.height - wp(2)}
          r={wp(3)}
          color={style.backgroundColor}>
          <Blur blur={1} />
          <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
          <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
        </RoundedRect>
      </Canvas>
      {!disabled ? (
        <View style={styles.dotWrapper}>
          <IconF
            name={'chevron-right'}
            size={wp(6)}
            color={
              seenStatus ? Types.COLORS.hexLightGrey : Types.COLORS.hexDarkGreen
            }
          />
        </View>
      ) : null}
      <View style={styles.detailsWrapper}>
        <Text
          style={[
            styles.text,
            titleStyle,
            {
              fontFamily: font,
              color: seenStatus
                ? Types.COLORS.hexLightGrey
                : Types.COLORS.hexDarkGreen,
            },
          ]}>
          {title}
        </Text>
        {desc ? (
          <Text
            style={[
              styles.desc,
              descStyle,
              {
                fontFamily: font,
                color: seenStatus
                  ? Types.COLORS.hexLightGrey
                  : Types.COLORS.hexDarkBlue,
              },
            ]}>
            {desc}
          </Text>
        ) : null}
      </View>
      <View>
        <View style={styles.iconOrImgWrapper}>
          {props.img ? (
            <Image
              style={[
                styles.img,
                imgStyle,
                {tintColor: seenStatus && Types.COLORS.hexLightGrey},
              ]}
              source={{uri: img}}
            />
          ) : (
            <IconM
              name={iconname}
              size={iconSize || wp(6)}
              color={iconColor || 'white'}
            />
          )}
        </View>
      </View>
      <View style={styles.typeIdWrapper}>
        {!seenStatus ? (
          <IconM
            name={'alert-circle'}
            size={wp(4.5)}
            color={
              notifTypeId ? Types.COLORS.hexPurple : Types.COLORS.hexRedBadge
            }
          />
        ) : null}
      </View>
    </TouchableOpacity>
  );
};
export {Notifications_List};
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: wp(4),
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: wp(1),
  },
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
    flex: 0.5,
    justifyContent: 'center',
    paddingHorizontal: wp(1),
    // width: '100%',
    // height: '99%',
    // flexDirection: 'column',
    // alignSelf: 'stretch',
    // backgroundColor: 'blue',
  },
  dotWrapper: {
    alignItems: 'center',
    borderLeftColor: Types.COLORS.hexLightGrey,
    borderLeftWidth: 1,
    height: '80%',
    justifyContent: 'center',
    width: '8%',
    // flex: 1,
    // alignSelf: 'stretch',
    // backgroundColor: 'red',
  },
  typeIdWrapper: {
    alignItems: 'center',
    height: '95%',
    justifyContent: 'flex-start',
    paddingVertical: wp(1),
    width: '8%',
    // backgroundColor: 'grey',
  },
  img: {
    height: wp(22),
    resizeMode: 'contain',
    width: wp(22),
  },
  text: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    marginHorizontal: wp(1),
  },
  desc: {
    color: Types.COLORS.hexLightGrey,
    fontSize: wp(3),
    marginHorizontal: wp(2),
  },
});
