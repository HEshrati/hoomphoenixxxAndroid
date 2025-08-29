import React from 'react';
import {Text, View, StyleSheet, Image} from 'react-native';
import AppIntroSlider from 'react-native-app-intro-slider';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {NeuMorphButton} from '../Common';
import {connect} from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';
import * as Constants from '../utils/Constants';

const NetActivationTutorial = props => {
  const onSkipBtnHandle = () => {
    props.navigation.navigate('SearchingAccessPoints', {
      device: props.route.params.device,
    });
  };

  const doneBtnHandle = () => {
    props.navigation.navigate('SearchingAccessPoints', {
      device: props.route.params.device,
    });
  };

  const _renderNextButton = () => {
    return (
      <NeuMorphButton
        onPress={() => console.log('dummy touch')}
        gradientArray={[
          Types.COLORS.hexWhiteNeuBgGradient1,
          Types.COLORS.hexWhiteNeuBgGradient2,
        ]}
        pressableView={false}
        isCircle={true}
        circleStyle={styles.circleStyle}
        svg={require('../../assets/images/Icons/feather/chevron-right.svg')}
        iconStyle={{
          x: wp(5.5),
          y: wp(3.2),
          color: Types.COLORS.hexDarkGreen,
        }}
        innerStyle={styles.innerCircleStyle}
      />
    );
  };

  const _renderDoneButton = () => {
    return (
      <NeuMorphButton
        onPress={() => console.log('dummy touch')}
        gradientArray={[
          Types.COLORS.hexWhiteNeuBgGradient1,
          Types.COLORS.hexWhiteNeuBgGradient2,
        ]}
        pressableView={false}
        isCircle={true}
        circleStyle={styles.circleStyle}
        svg={require('../../assets/images/Icons/feather/check.svg')}
        iconStyle={{
          x: wp(5),
          y: wp(3.2),
          color: Types.COLORS.hexDarkGreen,
        }}
        innerStyle={styles.innerCircleStyle}
      />
    );
  };

  const slides = [
    {
      key: '0',
      image: Constants.IMAGES.netActivationRequirement[0],
      text: Constants.TXTS[props.language].netActivationTutorialTxt[0],
    },
    {
      key: '1',
      image: Constants.IMAGES.netActivationRequirement[1],
      text: Constants.TXTS[props.language].netActivationTutorialTxt[1],
    },
    {
      key: '2',
      image: Constants.IMAGES.netActivationRequirement[2],
      text: Constants.TXTS[props.language].netActivationTutorialTxt[2],
    },
  ];
  const renderItem = ({item}) => {
    return (
      <View style={styles.slide}>
        <Image style={styles.image} source={item.image} />
        <Text style={[styles.text, {fontFamily: Types.FONTS[props.language]}]}>
          {item.text}
        </Text>
      </View>
    );
  };
  return (
    <AppIntroSlider
      renderItem={renderItem}
      data={slides}
      renderDoneButton={_renderDoneButton}
      renderNextButton={_renderNextButton}
      onDone={doneBtnHandle}
      onSkip={onSkipBtnHandle}
      activeDotStyle={{backgroundColor: Types.COLORS.hexLightGreen}}
      dotStyle={{backgroundColor: Types.COLORS.hexNeuGray}}
    />
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  return {
    theme,
    language,
  };
};
export default connect(mapStateToProps)(NetActivationTutorial);
const styles = StyleSheet.create({
  circleStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    cx: wp(8),
    cy: wp(6),
    r: wp(11) / 2,
  },
  image: {
    height: wp(60),
    marginBottom: wp(20),
    resizeMode: 'contain',
    width: wp(100),
    // backgroundColor: 'red',
  },
  innerCircleStyle: {
    backgroundColor: Types.COLORS.hexNeuGray,
    height: wp(15),
    width: wp(15),
  },
  slide: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
    padding: wp(10),
  },
  text: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(4.5),
    textAlign: 'center',
  },
});
