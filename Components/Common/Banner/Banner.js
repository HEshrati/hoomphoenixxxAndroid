import React from 'react';
import {StyleSheet, View, Image, Text, TouchableOpacity} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';

const Banner = props => {
  const {
    wrapperStyle,
    image,
    imageWrapper,
    descTxt,
    txtStyle,
    iconName,
    gradient,
    headerText,
    iconSize,
    iconColor,
    rtl,
    font,
    onBtnClick,
    backgroundImg,
  } = props;
  return (
    <TouchableOpacity
      // isDisable={false}
      // pressableView={true}
      onPress={onBtnClick}
      style={styles.containerStyle}>
      <LinearGradient
        colors={gradient}
        start={{x: -1, y: 0}}
        end={{x: 1, y: 1}}
        style={[
          styles.gradientStyle,
          {flexDirection: rtl ? 'row' : 'row-reverse'},
        ]}>
        {image ? (
          <Image
            style={[styles.imageStyle, imageWrapper]}
            source={{uri: image}}
          />
        ) : (
          <Icon name={iconName} size={iconSize} color={iconColor} />
        )}
        <View
          style={[
            styles.contentWrapper,
            {alignItems: rtl ? 'flex-end' : 'flex-start'},
          ]}>
          <Text style={[styles.header, txtStyle, {fontFamily: font}]}>
            {headerText}
          </Text>
          <Text style={[styles.desc, txtStyle, {fontFamily: font}]}>
            {descTxt}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    width: wp(92),
    height: wp(18),
    borderRadius: wp(3),
    overflow: 'hidden',
    marginBottom: wp(2),
    elevation: wp(2),
  },
  gradientStyle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  contentWrapper: {
    alignItems: 'flex-end',
    height: '95%',
    justifyContent: 'center',
    width: '80%',
    // backgroundColor: 'red',
  },
  desc: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  header: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  imageStyle: {
    height: wp(11),
    resizeMode: 'contain',
    width: wp(11),
    // backgroundColor: 'blue',
  },
});

export {Banner};
