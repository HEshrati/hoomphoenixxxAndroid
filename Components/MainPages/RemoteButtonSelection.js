import React, {useState, useEffect} from 'react';
import {Text, View, StyleSheet, Image, ScrollView} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import IconI from 'react-native-vector-icons/Ionicons';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {NeuMorphButton} from '../Common';
// import IconF from 'react-native-vector-icons/Feather';
let totalButtonArray = [];

const RemoteButtonSelection = props => {
  const [selectedRemoteType, setSelectedRemoteType] = useState(1);
  // console.log('RemoteButtonSelection props:', props.route.params);
  useEffect(() => {
    buttonSelected(1);
  }, []);
  const buttonSelected = idx => {
    setSelectedRemoteType(idx);
    totalButtonArray = [];
    for (let i = 1; i <= idx; i++) {
      totalButtonArray.push(i);
    }
  };
  const goForSetup = () => {
    // console.log('total: ', totalButtonArray);
    props.navigation.navigate('SetupRemoteActionGroup', {
      deviceId: props.route.params.deviceId,
      zoneId: props.route.params.zoneId,
      protocolType: props.route.params.protocolType,
      remoteType: selectedRemoteType,
      totalButtonArray: totalButtonArray,
    });
  };
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={styles.scrollContainer}
      contentContainerStyle={styles.container}>
      <View
        style={[
          styles.headerTextWrapper,
          {alignItems: props.language ? 'flex-start' : 'flex-end'},
        ]}>
        <Text
          style={[
            styles.headerText,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].remoteSelecting}
        </Text>
      </View>
      <View style={styles.touchableWrapper}>
        <NeuMorphButton
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          isDisable={false}
          text={Constants.TXTS[props.language].twoButton}
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(4),
            x: wp(13),
            y: wp(4),
          }}
          itemSelected={false}
          svg={
            selectedRemoteType == 2
              ? require('../../assets/images/Icons/Material/radiobox-marked.svg')
              : require('../../assets/images/Icons/Material/radiobox-blank.svg')
          }
          iconStyle={{
            width: wp(8),
            height: wp(8),
            x: wp(3),
            y: wp(41),
            // color: Types.COLORS.hexDarkGreen,
          }}
          imageSource={Constants.IMAGES.remoteImages[1]}
          imageStyle={{
            width: wp(30),
            height: wp(30),
            x: wp(8),
            y: wp(12),
            color: Types.COLORS.hexDarkGreen,
          }}
          pressableView={true}
          onPress={() => buttonSelected(2)}
          innerStyle={{
            width: wp(45),
            height: wp(52),
            backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
        />
        <NeuMorphButton
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          isDisable={false}
          text={Constants.TXTS[props.language].oneButton}
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(4),
            x: wp(13),
            y: wp(4),
          }}
          itemSelected={false}
          svg={
            selectedRemoteType == 1
              ? require('../../assets/images/Icons/Material/radiobox-marked.svg')
              : require('../../assets/images/Icons/Material/radiobox-blank.svg')
          }
          iconStyle={{
            width: wp(8),
            height: wp(8),
            x: wp(3),
            y: wp(41),
            // color: Types.COLORS.hexDarkGreen,
          }}
          imageSource={Constants.IMAGES.remoteImages[0]}
          imageStyle={{
            width: wp(30),
            height: wp(30),
            x: wp(8),
            y: wp(12),
            color: Types.COLORS.hexDarkGreen,
          }}
          pressableView={true}
          onPress={() => buttonSelected(1)}
          innerStyle={{
            width: wp(45),
            height: wp(52),
            backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
        />
      </View>
      <View style={styles.touchableWrapper2}>
        <NeuMorphButton
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          isDisable={false}
          text={Constants.TXTS[props.language].fourButton}
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(4),
            x: wp(13),
            y: wp(4),
          }}
          itemSelected={false}
          svg={
            selectedRemoteType == 4
              ? require('../../assets/images/Icons/Material/radiobox-marked.svg')
              : require('../../assets/images/Icons/Material/radiobox-blank.svg')
          }
          iconStyle={{
            width: wp(8),
            height: wp(8),
            x: wp(3),
            y: wp(41),
            // color: Types.COLORS.hexDarkGreen,
          }}
          imageSource={Constants.IMAGES.remoteImages[3]}
          imageStyle={{
            width: wp(30),
            height: wp(30),
            x: wp(8),
            y: wp(12),
            color: Types.COLORS.hexDarkGreen,
          }}
          pressableView={true}
          onPress={() => buttonSelected(4)}
          innerStyle={{
            width: wp(45),
            height: wp(52),
            backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
        />
        <NeuMorphButton
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          isDisable={false}
          text={Constants.TXTS[props.language].threeButton}
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(4),
            x: wp(13),
            y: wp(4),
          }}
          itemSelected={false}
          svg={
            selectedRemoteType == 3
              ? require('../../assets/images/Icons/Material/radiobox-marked.svg')
              : require('../../assets/images/Icons/Material/radiobox-blank.svg')
          }
          iconStyle={{
            width: wp(8),
            height: wp(8),
            x: wp(3),
            y: wp(41),
            // color: Types.COLORS.hexDarkGreen,
          }}
          imageSource={Constants.IMAGES.remoteImages[2]}
          imageStyle={{
            width: wp(30),
            height: wp(30),
            x: wp(8),
            y: wp(12),
            color: Types.COLORS.hexDarkGreen,
          }}
          pressableView={true}
          onPress={() => buttonSelected(3)}
          innerStyle={{
            width: wp(45),
            height: wp(52),
            backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
        />
      </View>
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={goForSetup}
        text={Constants.TXTS[props.language].confirm}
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
        // buttonText={Constants.TXTS[props.language].confirm}
      />
    </ScrollView>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken} = state.ProfileReducer;
  return {theme, language, accessToken, refreshToken};
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(RemoteButtonSelection);
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    alignItems: 'center',
  },
  headerText: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4),
    textAlign: 'center',
  },
  headerTextWrapper: {
    alignItems: 'flex-end',
    height: wp(15),
    justifyContent: 'center',
    marginVertical: wp(5),
    width: wp(90),
  },
  imgStyle: {
    alignItems: 'center',
    height: wp(26),
    justifyContent: 'center',
    width: wp(48),
  },
  itemSelectedWrapper: {left: wp(33), position: 'absolute', top: wp(40)},
  scrollContainer: {backgroundColor: Types.COLORS.hexWhiteNeuBg, flex: 1},
  textStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.7),
    paddingBottom: wp(2),
    textAlign: 'center',
  },
  touchableWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(55),
    justifyContent: 'space-between',
    width: wp(90),
    // marginVertical: wp(4),
    // backgroundColor: 'red'
  },
  touchableWrapper2: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(55),
    justifyContent: 'space-between',
    width: wp(90),
  },
});
