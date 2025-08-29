/* eslint-disable prettier/prettier */
import React from 'react';
import {TouchableOpacity, Image, Text, StyleSheet} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
const G_Picker = props => {
  const {
    onGpickerClick,
    label,
    imgUrl,
    style,
    title,
    rtl,
    labelStyle,
    arrowStyle,
    titleStyle,
  } = props;
  return (
    <TouchableOpacity
      style={[
        styles.container,
        style,
        {flexDirection: rtl ? 'row' : 'row-reverse'},
      ]}
      onPress={onGpickerClick}>
      {rtl == true ? (
        <>
          <Icon
            style={styles.down}
            size={wp(5)}
            color={Types.COLORS.hexDarkBlue}
            name="chevron-down"
          />
          <Text style={[styles.title, titleStyle]}>{title}</Text>
          {imgUrl ? <Image source={imgUrl} style={styles.img} /> : null}
          <Text style={[styles.label, labelStyle]}>{`${label}: `}</Text>
        </>
      ) : (
        <>
          <Text style={[styles.title, titleStyle]}>{title}</Text>
          {imgUrl ? <Image source={imgUrl} style={styles.img} /> : null}
          <Text style={[styles.label, labelStyle]}>{`${label}: `}</Text>
          <Icon
            style={[styles.down, arrowStyle]}
            size={wp(5)}
            color={Types.COLORS.hexDarkBlue}
            name="chevron-down"
          />
        </>
      )}
    </TouchableOpacity>
  );
};
export {G_Picker};
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexDarkBlue,
    borderRadius: wp(4),
    borderWidth: 1,
    elevation: wp(1),
    height: wp(15),
    justifyContent: 'flex-end',
    paddingHorizontal: wp(3),
    width: wp(80),
    // flexDirection: 'row',
    // position: 'relative',
    // borderRadius: wp(4),
    // paddingVertical: wp(3),
    // paddingHorizontal: wp(5),
    // borderWidth: wp(0.5),
    // borderColor: Types.COLORS.hexDarkBlue,
    // alignSelf: 'stretch',
    // justifyContent: 'flex-start',
    // alignItems: 'center',
  },
  down: {
    left: wp(3),
    position: 'absolute',
  },
  img: {
    height: wp(8),
    resizeMode: 'contain',
    width: wp(8),
  },
  label: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    // backgroundColor: '#fff',
    // position: 'absolute',
    // left: wp(4),
    // top: -wp(3),
    // paddingHorizontal: wp(2),
  },
  title: {
    // marginLeft: wp(2),
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
});
