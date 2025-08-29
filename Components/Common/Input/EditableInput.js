/* eslint-disable prettier/prettier */
import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import IconF from 'react-native-vector-icons/Feather';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
const EditableInput = props => {
  const {rtl, iconname, onEditClick, font, titr, desc, disabled} = props;
  return (
    <View
      style={[
        styles.container,
        {
          flexDirection: rtl ? 'row' : 'row-reverse',
          justifyContent: disabled ? 'flex-end' : 'space-between',
        },
      ]}>
      {disabled ? null : (
        <TouchableOpacity onPress={onEditClick}>
          <IconF
            style={[styles.iconstyle]}
            name={'edit'}
            size={wp(6)}
            color={Types.COLORS.hexLightGreen}
          />
        </TouchableOpacity>
      )}
      <View
        style={[
          styles.iconDetailWrapper,
          {flexDirection: rtl ? 'row' : 'row-reverse'},
        ]}>
        <View
          style={[
            styles.detail,
            {alignItems: rtl ? 'flex-end' : 'flex-start'},
          ]}>
          <Text
            style={[
              styles.titr,
              {marginVertical: !rtl ? wp(1) : 0},
              {fontFamily: font},
            ]}>
            {titr}
          </Text>
          <Text
            style={[
              styles.desc,
              {marginVertical: !rtl ? wp(1) : 0},
              {fontFamily: font},
            ]}>
            {desc}
          </Text>
        </View>
        <IconF
          style={[styles.iconstyle]}
          name={iconname}
          size={wp(8)}
          color={Types.COLORS.hexLightGreen}
        />
      </View>
    </View>
  );
};
export {EditableInput};
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexDarkBlue,
    borderRadius: wp(1),
    borderWidth: wp(0.5),
    height: wp(17),
    justifyContent: 'space-between',
    marginBottom: wp(2),
    paddingHorizontal: wp(2),
  },
  desc: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4.2),
  },
  detail: {
    marginHorizontal: wp(3),
  },
  iconDetailWrapper: {
    alignItems: 'center',
  },
  titr: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.2),
  },
});
