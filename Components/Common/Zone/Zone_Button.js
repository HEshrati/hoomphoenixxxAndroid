import React from 'react';
import {View, Image, TouchableOpacity, Text, StyleSheet} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
const Zone_Button = props => {
  const {zoneImg, zoneName, onPress, isSelected} = props;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View
        style={[
          styles.imgWrapper,
          isSelected ? {backgroundColor: Types.COLORS.hexSuperLightGray} : null,
        ]}>
        <Image style={styles.img} source={{uri: zoneImg}} />
      </View>
      <Text
        style={[
          styles.text1,
          isSelected
            ? {fontFamily: Types.FONTS[0], color: Types.COLORS.black}
            : null,
        ]}>
        {zoneName}
      </Text>
    </TouchableOpacity>
  );
};
export {Zone_Button};
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    marginHorizontal: wp(3),
  },
  img: {
    height: '100%',
    resizeMode: 'contain',
    width: '100%',
  },
  imgWrapper: {
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(4),
    borderWidth: 1,
    height: wp(24),
    padding: wp(3),
    width: wp(24),
  },
  text1: {
    color: Types.COLORS.hexgrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    marginTop: wp(3),
  },
});
