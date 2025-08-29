import React, {useEffect} from 'react';
import {Text, View, Image, StyleSheet, BackHandler} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {CircularWrapper} from '../Common';

const SuspiciousDevice = props => {
  useEffect(() => {
    BackHandler.addEventListener('hardwareBackPress', _handleBackButtonOnClick);
    return () =>
      BackHandler.removeEventListener(
        'hardwareBackPress',
        _handleBackButtonOnClick,
      );
  }, []);

  const _handleBackButtonOnClick = () => true;

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <CircularWrapper
          cx={wp(50)}
          cy={wp(50)}
          r={wp(55) / 2}
          circleColor={Types.COLORS.hexWhiteNeuBg}
          gradientArray={[Types.COLORS.hexLightGrey2, Types.COLORS.hexWhite2]}
        />
        <Image
          style={styles.img}
          source={Constants.IMAGES.backgrounds.suspiciousDevice}
        />
      </View>
      {/* <View style={styles.suspiciousImgWrapper}>
          <Image
            style={styles.suspiciousImg}
            source={Constants.IMAGES.backgrounds.suspiciousDevice}
          />
        </View> */}
      <View
        style={[
          styles.txtWrapper,
          {
            alignItems: props.language == 0 ? 'flex-end' : 'flex-start',
          },
        ]}>
        <Text
          style={[styles.txtStyle, {fontFamily: Types.FONTS[props.language]}]}>
          {`${Constants.ERRORS[props.language].suspiciousTxt1} ${
            props.route.params.guiltyEvidence
          }`}
        </Text>
        {/* <View style={styles.divider} /> */}
        <Text
          style={[styles.txtStyle, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.ERRORS[props.language].suspiciousTxt2}
        </Text>
        <View style={styles.divider} />
        <Text
          dataDetectorType={'link'}
          style={[
            styles.txtStyle,
            {
              fontFamily: Types.FONTS[props.language],
              textDecorationLine: 'underline',
              fontSize: wp(3.5),
            },
          ]}>
          {Constants.SHORT_LINKS.suspiciusLinkInfo}
        </Text>
      </View>
    </View>
  );
};
const mapStateToProps = state => {
  const {language} = state.UserSettingsReducer;
  return {
    language,
  };
};
export default connect(mapStateToProps)(SuspiciousDevice);
const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
    // flex: 1,
    // alignItems: 'center',
    // justifyContent: 'center',
    // backgroundColor: '#fff',
    // padding: wp(8),
  },
  divider: {
    flex: 0.07,
    // backgroundColor: 'red',
  },
  img: {
    height: wp(25),
    left: wp(40),
    position: 'absolute',
    tintColor: Types.COLORS.hexRedBadge,
    top: wp(38),
    width: wp(25),
    // borderRadius: wp(30) / 2,
    // borderWidth: 1,
    // borderColor: Types.COLORS.hexLightGreenGradient1,
    // resizeMode:'contain'
  },
  txtStyle: {
    color: Types.COLORS.hexDarkGreen,
    fontSize: wp(4),
  },
  txtWrapper: {
    alignItems: 'center',
    flex: 0.5,
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    // backgroundColor: 'red',
  },
});
