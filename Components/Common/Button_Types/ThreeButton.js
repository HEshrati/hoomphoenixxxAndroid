import React, {useState} from 'react';
import {StyleSheet, View, ActivityIndicator} from 'react-native';
import {wp, hp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {NeuMorphButton} from '../Button/NeuMorphButton';

const ThreeButton = props => {
  const {actions, onPressId, isEnable} = props;
  const [waitingFirstBtn, setWaitingFirstBtn] = useState(false);
  const [waitingSecondBtn, setWaitingSecondBtn] = useState(false);
  const [waitingThirdBtn, setWaitingThirdBtn] = useState(false);
  return (
    <View style={[styles.innerWrapper]}>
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
          x: wp(19),
          y: wp(5),
          width: wp(6.5),
          height: wp(6.5),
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
          x: wp(19),
          y: wp(5),
          width: wp(6.5),
          height: wp(6.5),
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
          x: wp(19),
          y: wp(5),
          width: wp(6.5),
          height: wp(6.5),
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
    </View>
  );
};
export {ThreeButton};

const styles = StyleSheet.create({
  btnStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(45),
  },
  indicatorStyle: {
    alignSelf: 'center',
    position: 'absolute',
    top: hp(3),
    // zIndex: 1,
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(54),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(45),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  secondIndicatorStyle: {
    alignSelf: 'center',
    position: 'absolute',
    top: hp(11.5),
  },
  thirdIndicatorStyle: {
    alignSelf: 'center',
    position: 'absolute',
    top: hp(20.5),
  },
});
