/* eslint-disable prettier/prettier */
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import * as Types from '../../utils/Types';
import {wp} from '../styles/CustomStyle';
const Seperator = props => {
  const {title, titleStyle} = props;
  return (
    <View style={styles.container}>
      <Text style={[styles.title, titleStyle]}>{title}</Text>
      <View style={styles.line} />
    </View>
  );
};
export {Seperator};
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: wp(10),
    position: 'relative',
  },
  line: {
    backgroundColor: Types.COLORS.hexLightGrey,
    height: 0.8,
    width: wp(90),
  },
  title: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4),
    paddingHorizontal: wp(5),
    position: 'absolute',
    zIndex: 9,
  },
});
