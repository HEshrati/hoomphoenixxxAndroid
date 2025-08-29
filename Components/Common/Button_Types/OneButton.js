import React, {useState} from 'react';
import {StyleSheet, ActivityIndicator, Image} from 'react-native';
import {wp, hp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {NeuMorphButton} from '../Button/NeuMorphButton';
const OneButton = props => {
  const {actions, onPressId, isEnable} = props;
  const [waiting, setWaiting] = useState(false);
  return (
    <>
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
        loading={waiting}
        pressableView={true}
        onPress={() => {
          setWaiting(true);
          onPressId(0, res => {
            setWaiting(!res);
          });
        }}
        imageStyle={{
          x: wp(15),
          y: wp(15),
          width: wp(15),
          height: wp(15),
        }}
        imageSource={actions[0].actionImgActive}
        innerStyle={styles.btnStyle}
      />
      {waiting && (
        <ActivityIndicator
          size="large"
          style={styles.indicatorStyle}
          color={Types.COLORS.hexDarkBlue}
        />
      )}
    </>
  );
};
export {OneButton};
const styles = StyleSheet.create({
  btnStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(48),
    width: wp(45),
  },
  indicatorStyle: {alignSelf: 'center', position: 'absolute', top: hp(24)},
});
