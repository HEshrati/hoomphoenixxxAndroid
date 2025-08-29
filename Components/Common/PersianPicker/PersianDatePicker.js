import * as React from 'react';
import {StyleSheet, View} from 'react-native';
import {wp} from '../styles/CustomStyle';
import {WheelPicker} from './WheelPicker';
import {NeuMorphButton} from '../Button/NeuMorphButton';
import * as Types from '../../utils/Types';
import * as Constants from '../../utils/Constants';
export const monthList = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];
const PersianDatePicker = props => {
  const {
    startYear = 0,
    endYear = 0,
    font,
    pickercontainerStyle = {},
    pickerWrapperStyle = {},
    pickerItemStyle = {},
    pickerProps = {},
    defaultValue = null,
    onConfirm = val => {},
  } = props;
  var defaultDay,
    defaultMonth,
    defaultYear = null;
  if (defaultValue && defaultValue.length) {
    // console.log('default val:', defaultValue);
    defaultYear = defaultValue[0];
    defaultMonth = defaultValue[1];
    defaultDay = defaultValue[2];
  }
  const day = React.useRef(defaultDay);
  const month = React.useRef(defaultMonth);
  const year = React.useRef(defaultYear);

  var dayList = Array(31)
    .fill(0)
    .map((e, i) => i + 1);
  if (month.current > 6)
    var dayList = Array(30)
      .fill(0)
      .map((e, i) => i + 1);
  if (month.current == 12)
    var dayList = Array(29)
      .fill(0)
      .map((e, i) => i + 1);

  var yearList = [];
  for (let a = startYear; a <= endYear; a++) yearList.push(a);

  const onSubmitDate = () => {
    let value = {value: year.current + '/' + month.current + '/' + day.current};
    let result = onConfirm({
      value,
      year: year.current,
      month: month.current,
      day: day.current,
    });
    return result;
  };
  return (
    <View style={styles.container}>
      <View style={[styles.row, pickercontainerStyle]}>
        <View style={[styles.col, pickerWrapperStyle]}>
          <WheelPicker
            defaultValue={yearList.indexOf(defaultYear)}
            // indicatorStyle={{width: '32%'}}
            items={yearList}
            itemHeight={wp(15)}
            onIndexChange={i => {
              year.current = yearList[i];
            }}
          />
        </View>
        <View style={[styles.col, pickerWrapperStyle]}>
          <WheelPicker
            defaultValue={defaultMonth - 1}
            // indicatorStyle={{width: '32%'}}
            items={monthList}
            itemHeight={wp(15)}
            onIndexChange={i => {
              month.current = i + 1;
            }}
          />
        </View>
        <View style={[styles.col, pickerWrapperStyle]}>
          <WheelPicker
            defaultValue={dayList.indexOf(defaultDay)}
            // indicatorStyle={{width: '32%'}}
            items={dayList}
            itemHeight={wp(15)}
            onIndexChange={i => {
              day.current = dayList[i];
            }}
          />
        </View>
      </View>
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={onSubmitDate}
        text={Constants.TXTS[0].select}
        text2={''}
        customTxtStyle={{
          size: wp(4),
          x: wp(27),
          y: wp(6),
        }}
        itemSelected={true}
        // buttonText={Constants.TXTS[0].select}
        // textstyle={{
        //   fontSize: wp(4),
        //   fontFamily: font,
        //   color: Types.COLORS.hexWhite2,
        // }}
      />
    </View>
  );
};
export {PersianDatePicker};
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(75),
  },
  col: {
    height: wp(50),
    justifyContent: 'center',
    width: '33%',
    // flex: 1,
    // backgroundColor: 'red'
  },
  container: {
    alignItems: 'center',
    height: wp(80),
    justifyContent: 'space-around',
    width: wp(75),
    // backgroundColor: 'black',
  },
  row: {
    flexDirection: 'row',
    height: '70%',
    justifyContent: 'space-between',
    width: '85%',
    // backgroundColor: 'red',
  },
});
