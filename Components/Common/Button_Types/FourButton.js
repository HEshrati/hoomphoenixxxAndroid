import React, {useState} from 'react';
import {StyleSheet, View, ActivityIndicator} from 'react-native';
import {wp, hp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {NeuMorphButton} from '../Button/NeuMorphButton';

const FourButton = props => {
  const {actions, onPressId, isEnable} = props;
  const [waitingFirstBtn, setWaitingFirstBtn] = useState(false);
  const [waitingSecondBtn, setWaitingSecondBtn] = useState(false);
  const [waitingThirdBtn, setWaitingThirdBtn] = useState(false);
  const [waitingfourthBtn, setWaitingFourthBtn] = useState(false);
  // console.log('actions in four:', actions);
  return (
    <View style={[styles.innerWrapper]}>
      <View style={styles.topBtns}>
        <NeuMorphButton
          gradientArray={
            isEnable
              ? [
                  Types.COLORS.hexLightGreenGradient5,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
              : [
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
          }
          isDisable={!isEnable}
          loading={waitingFirstBtn}
          pressableView={true}
          onPress={() => {
            setWaitingFirstBtn(true);
            onPressId(0, res => {
              setWaitingFirstBtn(!res);
            });
          }}
          imageStyle={{
            x: wp(8.5),
            y: wp(8.5),
            width: wp(8.5),
            height: wp(8.5),
          }}
          imageSource={actions[0].actionImgActive}
          innerStyle={styles.btnStyle}
        />
        {waitingFirstBtn && (
          <ActivityIndicator
            size="small"
            style={styles.indicatorStyle}
            color={Types.COLORS.hexDarkBlue}
          />
        )}
        <NeuMorphButton
          gradientArray={
            isEnable
              ? [
                  Types.COLORS.hexLightGreenGradient5,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
              : [
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
          }
          isDisable={!isEnable}
          loading={waitingSecondBtn}
          pressableView={true}
          onPress={() => {
            setWaitingSecondBtn(true);
            onPressId(1, res => {
              setWaitingSecondBtn(!res);
            });
          }}
          imageStyle={{
            x: wp(8.5),
            y: wp(8.5),
            width: wp(8.5),
            height: wp(8.5),
          }}
          imageSource={actions[1].actionImgActive}
          innerStyle={styles.btnStyle}
        />
        {waitingSecondBtn && (
          <ActivityIndicator
            size="small"
            style={styles.secondIndicatorStyle}
            color={Types.COLORS.hexDarkBlue}
          />
        )}
      </View>
      <View style={styles.bottomBtns}>
        <NeuMorphButton
          gradientArray={
            isEnable
              ? [
                  Types.COLORS.hexLightGreenGradient5,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
              : [
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
          }
          isDisable={!isEnable}
          loading={waitingThirdBtn}
          pressableView={true}
          onPress={() => {
            setWaitingThirdBtn(true);
            onPressId(2, res => {
              setWaitingThirdBtn(!res);
            });
          }}
          imageStyle={{
            x: wp(8.5),
            y: wp(8.5),
            width: wp(8.5),
            height: wp(8.5),
          }}
          imageSource={actions[2].actionImgActive}
          innerStyle={styles.btnStyle}
        />
        {waitingThirdBtn && (
          <ActivityIndicator
            size="small"
            style={styles.thirdIndicatorStyle}
            color={Types.COLORS.hexDarkBlue}
          />
        )}
        <NeuMorphButton
          gradientArray={
            isEnable
              ? [
                  Types.COLORS.hexLightGreenGradient5,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
              : [
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]
          }
          isDisable={!isEnable}
          loading={waitingfourthBtn}
          onPress={() => {
            setWaitingFourthBtn(true);
            onPressId(3, res => {
              setWaitingFourthBtn(!res);
            });
          }}
          pressableView={true}
          imageStyle={{
            x: wp(8.5),
            y: wp(8.5),
            width: wp(8.5),
            height: wp(8.5),
          }}
          imageSource={actions[3].actionImgActive}
          innerStyle={styles.btnStyle}
        />
        {waitingfourthBtn && (
          <ActivityIndicator
            size="small"
            style={styles.fourthIndicatorStyle}
            color={Types.COLORS.hexDarkBlue}
          />
        )}
      </View>
    </View>
  );
};
export {FourButton};

const styles = StyleSheet.create({
  bottomBtns: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-around',
    width: '100%',
    // backgroundColor: 'blue',
  },
  btnStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(26),
    width: wp(25),
  },
  fourthIndicatorStyle: {
    alignSelf: 'center',
    left: wp(36.5),
    position: 'absolute',
  },
  indicatorStyle: {
    alignSelf: 'center',
    left: wp(10.5),
    position: 'absolute',
    top: hp(5),
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(52),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(52),
  },
  secondIndicatorStyle: {
    alignSelf: 'center',
    left: wp(36.5),
    position: 'absolute',
    top: hp(5),
  },
  thirdIndicatorStyle: {
    alignSelf: 'center',
    left: wp(10.5),
    position: 'absolute',
  },
  topBtns: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-around',
    width: '100%',
    // backgroundColor: 'red',
  },
});
