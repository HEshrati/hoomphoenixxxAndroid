import React from 'react';
import {View, StyleSheet} from 'react-native';
import {wp} from '../styles/CustomStyle';
import {Slider} from '@miblanchard/react-native-slider';
import * as Types from '../../utils/Types';
import LinearGradient from 'react-native-linear-gradient';
const CubeSlider = props => {
  const {
    style,
    value,
    onValueChange,
    step,
    gradient,
    gradientArray,
    minValue,
    maxValue,
  } = props;
  // const [value1, setValue] = useState(value);
  // useEffect(() => {
  //   setValue(value);
  // }, [value]);
  return (
    <View style={[styles.container, style]}>
      {gradient ? (
        <>
          <Slider
            containerStyle={styles.sliderContainer}
            allowTouchTrack
            animateTransitions={true}
            animationType={'timing'}
            step={step}
            value={value}
            thumbStyle={styles.thumbImage}
            trackStyle={styles.trackStyle}
            trackClickable={true}
            // trackMarks={[0, 100]}
            // debugTouchArea={true}
            minimumValue={minValue}
            maximumValue={maxValue}
            // thumbTouchSize={{width: wp(30), height: wp(20)}}
            minimumTrackTintColor={'transparent'}
            // onValueChange={value => {
            //   setValue(value[0]);
            // }}
            onSlidingComplete={value => {
              // console.log('real slider value:', value[0]);
              onValueChange(value[0]);
            }}
          />
          <LinearGradient
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            colors={gradientArray}
            style={styles.linearGradient}>
            <View style={styles.first} />
            <View style={styles.last} />
            <View style={styles.dotsWrapper}>
              <View
                style={[
                  styles.dot,
                  {backgroundColor: Types.COLORS.transparent},
                ]}
              />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View
                style={[
                  styles.dot,
                  {backgroundColor: Types.COLORS.transparent},
                ]}
              />
            </View>
          </LinearGradient>
        </>
      ) : (
        <Slider
          step={step}
          value={value}
          thumbStyle={styles.thumbImage}
          trackStyle={[styles.trackStyle, {borderColor: Types.COLORS.hexWhite}]}
          thumbTouchSize={{width: 40, height: 40}}
          minimumTrackTintColor={Types.COLORS.hexLightGreen}
          // onValueChange={value => setValue(value)}
          onSlidingComplete={value => onValueChange(value[0])}
        />
      )}
    </View>
  );
};
export {CubeSlider};
const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  dot: {
    backgroundColor: Types.COLORS.hexDarkBlue,
    borderRadius: 2,
    height: 2,
    width: 2,
  },
  dotsWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'space-between',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  first: {
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: 10,
    height: 10,
    left: 8,
    position: 'absolute',
    top: 15,
    width: 10,
  },
  last: {
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: 10,
    height: 10,
    position: 'absolute',
    right: 8,
    top: 15,
    width: 10,
  },
  linearGradient: {
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: 100,
    borderWidth: 2,
    height: wp(11),
    width: wp(71),
  },
  sliderContainer: {
    height: wp(10),
    left: wp(1),
    position: 'absolute',
    top: wp(0.5),
    width: wp(69),
    zIndex: 1,
  },
  thumbImage: {
    backgroundColor: Types.COLORS.hexWhite,
    borderColor: Types.COLORS.hexBlack,
    borderRadius: 100,
    borderWidth: 10,
    elevation: 2,
    height: 30,
    width: 30,
    // zIndex: 2,
  },
  trackStyle: {
    backgroundColor: Types.COLORS.transparent,
    height: 60,
    // borderWidth: 12,
    // borderLeftWidth: 7,
    // borderRightWidth: 7,
    // borderColor: Types.COLORS.hexWhite,
    // height: 40,
    // borderRadius: 100,
  },
});
