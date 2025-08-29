import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import * as Types from '../../utils/Types';
import {wp} from '../styles/CustomStyle';
import {NeuMorphButton} from '../Button/NeuMorphButton';
import * as Constants from '../../utils/Constants';
const WeekDays = props => {
  const {
    selectedDays,
    onDayPress,
    language,
    disable,
    weekWrapperStyle,
    weekBtnStyle,
    weekTxtStyle,
  } = props;
  const days = Constants.TXTS[language].weekDays;
  // console.log('selected days:', selectedDays);
  return (
    <View style={[styles.container, weekWrapperStyle]}>
      {days.map(function (item, i) {
        const isSelected = selectedDays.includes(item.id);
        // console.log('is selected:', isSelected);
        return (
          <TouchableOpacity
            activeOpacity={1}
            disabled={disable}
            key={item.id}
            style={[
              styles.dayWrapper,
              weekBtnStyle,
              {
                backgroundColor: isSelected
                  ? Types.COLORS.hexDarkGreen
                  : Types.COLORS.hexWhiteNeuBg,
              },
            ]}
            onPress={() => onDayPress(item.id)}>
            <Text
              style={[
                styles.dayName,
                {
                  fontFamily: Types.FONTS[language],
                  fontSize: weekBtnStyle
                    ? weekBtnStyle.size
                    : language == 0
                    ? wp(2.5)
                    : wp(4),
                  color: isSelected
                    ? Types.COLORS.hexWhite2
                    : Types.COLORS.hexDarkBlue,
                },
                weekTxtStyle,
              ]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
export {WeekDays};
const styles = StyleSheet.create({
  dayWrapper: {
    width: wp(8.5),
    height: wp(8.5),
    borderRadius: wp(8.5) / 2,
    justifyContent: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    alignItems: 'center',
    marginHorizontal: wp(1),
    elevation: wp(1),
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayName: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    // position: 'relative',
    // top: -wp(0.5),
  },
});
// <NeuMorphButton
//   key={item.id}
//   onPress={() => onDayPress(item.id)}
//   pressableView={true}
//   isCircle={true}
//   isDisable={disable}
//   circleStyle={{
//     cx: weekBtnStyle ? weekBtnStyle.cx : wp(7),
//     cy: weekBtnStyle ? weekBtnStyle.cy : wp(7),
//     r: weekBtnStyle ? weekBtnStyle.r : wp(11) / 2,
//     backgroundColor: isSelected
//       ? Types.COLORS.hexDarkGreen
//       : Types.COLORS.hexWhiteNeuBg,
//   }}
//   text={item.name}
//   text2={''}
//   customTxtStyle={{
//     color: Types.COLORS.black,
//     size: weekBtnStyle
//       ? weekBtnStyle.size
//       : language == 0
//       ? wp(2.5)
//       : wp(4),
//     x: weekTxtStyle ? weekTxtStyle.x : wp(-3.1),
//     y: weekTxtStyle ? weekTxtStyle.y : wp(5),
//   }}
//   itemSelected={isSelected}
//   innerStyle={{
//     width: weekBtnStyle ? weekBtnStyle.width : wp(14),
//     height: weekBtnStyle ? weekBtnStyle.height : wp(14),
//     backgroundColor: Types.COLORS.hexNeuGray,
//   }}>
// </NeuMorphButton>
