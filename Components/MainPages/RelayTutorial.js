import React from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {NeuMorphButton, Settings_List} from '../Common';

const RelayTutorial = props => {
  // console.log('relay tutorial props:', props.route.params);
  // console.log('zone redux:', props.zoneArray);
  const handleRelayTutorial = id => {
    props.navigation.navigate('RelayConnectionTutorials', {
      ...props.route.params,
      tutorialId: id,
    });
  };
  const handleSkip = () => {
    props.navigation.navigate('SetRelayMode', props.route.params);
  };
  return (
    <View style={styles.container}>
      <Text
        style={[styles.txtStyle, {fontFamily: Types.FONTS[props.language]}]}>
        {Constants.TXTS[props.language].relayTutorialDesc}
      </Text>
      <Settings_List
        // gradientArray={[
        //   Types.COLORS.hexWhiteNeuBgGradient2,
        //   Types.COLORS.hexWhiteNeuBgGradient1,
        // ]}
        rtl={false}
        style={styles.deviceTypeWrapper}
        titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
        descStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
        font={Types.FONTS[props.language]}
        title={Constants.TXTS[props.language].garageDoorType}
        desc={Constants.TXTS[props.language].garageDoorDesc}
        fromServer={false}
        img={Constants.IMAGES.relayTutorial[0]}
        onListClick={() => handleRelayTutorial(0)}
      />
      <Settings_List
        // gradientArray={[
        //   Types.COLORS.hexWhiteNeuBgGradient2,
        //   Types.COLORS.hexWhiteNeuBgGradient1,
        // ]}
        rtl={false}
        style={styles.deviceTypeWrapper}
        titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
        descStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
        font={Types.FONTS[props.language]}
        title={Constants.TXTS[props.language].rollingShutterType}
        desc={Constants.TXTS[props.language].rollingShutterDesc}
        fromServer={false}
        img={Constants.IMAGES.relayTutorial[1]}
        onListClick={() => handleRelayTutorial(1)}
      />
      <Settings_List
        // gradientArray={[
        //   Types.COLORS.hexWhiteNeuBgGradient2,
        //   Types.COLORS.hexWhiteNeuBgGradient1,
        // ]}
        rtl={false}
        style={styles.deviceTypeWrapper}
        titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
        descStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
        font={Types.FONTS[props.language]}
        title={Constants.TXTS[props.language].lockType}
        desc={Constants.TXTS[props.language].lockDesc}
        fromServer={false}
        img={Constants.IMAGES.relayTutorial[2]}
        onListClick={() => handleRelayTutorial(2)}
      />
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={handleSkip}
        text={Constants.TXTS[props.language].skipBtn}
        text2={''}
        customTxtStyle={{
          // color: Types.COLORS.black,
          size: wp(4),
          x: wp(30),
          y: wp(6),
        }}
        itemSelected={true}
        // textstyle={{
        //   fontSize: wp(4),
        //   color: Types.COLORS.hexWhite2,
        //   fontFamily: Types.FONTS[props.language],
        // }}
        // buttonText={Constants.TXTS[props.language].skipBtn}
      />
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  return {theme, language};
};
export default connect(mapStateToProps)(RelayTutorial);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
    // padding: wp(5),
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(35),
    marginTop: wp(2),
    width: wp(85),
  },
  txtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginVertical: wp(3),
    maxWidth: wp(80),
  },
});
