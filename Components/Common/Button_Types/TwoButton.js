import React, {useState} from 'react';
import {StyleSheet, View, ActivityIndicator} from 'react-native';
import {wp, hp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {NeuMorphButton} from '../Button/NeuMorphButton';

const TwoButton = props => {
  const {actions, onPressId, isEnable} = props;
  const [waitingFirstBtn, setWaitingFirstBtn] = useState(false);
  const [waitingSecondBtn, setWaitingSecondBtn] = useState(false);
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
        pressableView={true}
        loading={waitingFirstBtn}
        onPress={() => {
          setWaitingFirstBtn(true);
          onPressId(0, res => {
            setWaitingFirstBtn(!res);
          });
        }}
        imageStyle={{
          x: wp(18),
          y: wp(8),
          width: wp(10),
          height: wp(10),
        }}
        imageSource={actions[0].actionImgActive}
        innerStyle={styles.btnStyle}
      />
      {waitingFirstBtn && (
        <ActivityIndicator
          size="large"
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
        pressableView={true}
        loading={waitingSecondBtn}
        onPress={() => {
          setWaitingSecondBtn(true);
          onPressId(1, res => {
            setWaitingSecondBtn(!res);
          });
        }}
        imageStyle={{
          x: wp(18),
          y: wp(8),
          width: wp(10),
          height: wp(10),
        }}
        imageSource={actions[1].actionImgActive}
        innerStyle={styles.btnStyle}
      />
      {waitingSecondBtn && (
        <ActivityIndicator
          size="large"
          style={styles.secondIndicatorStyle}
          color={Types.COLORS.hexDarkBlue}
        />
      )}
    </View>
  );
};
export {TwoButton};

const styles = StyleSheet.create({
  btnStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(26),
    width: wp(45),
  },
  indicatorStyle: {
    alignSelf: 'center',
    position: 'absolute',
    top: hp(4),
    // zIndex: 1,
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(52),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(45),
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
  },
  secondIndicatorStyle: {
    alignSelf: 'center',
    position: 'absolute',
    top: hp(17),
  },
});
