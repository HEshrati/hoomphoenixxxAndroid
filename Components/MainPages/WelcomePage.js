import React, {useEffect, useContext} from 'react';
import {Text, View, Image, StyleSheet, BackHandler} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import IconF from 'react-native-vector-icons/Feather';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import AuthContext from './AppContext';
import {CircularWrapper} from '../Common';
import LinearGradient from 'react-native-linear-gradient';
const WelcomePage = props => {
  let font = Types.FONTS[props.language];
  const {Main} = useContext(AuthContext);
  useEffect(() => {
    BackHandler.addEventListener('hardwareBackPress', _handleBackButtonOnClick);
    setTimeout(() => {
      Main();
    }, 3000);
    return () =>
      BackHandler.removeEventListener(
        'hardwareBackPress',
        _handleBackButtonOnClick,
      );
  }, []);

  const _handleBackButtonOnClick = () => true;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          Types.COLORS.hexGradientGreenStart,
          Types.COLORS.hexLightGreenGradient1,
          Types.COLORS.hexLightGreenGradient1,
        ]}
        start={{x: -1, y: 0}}
        end={{x: 1, y: 1}}
        style={[styles.container]}>
        <View style={styles.avatar}>
          <CircularWrapper
            cx={wp(50)}
            cy={wp(50)}
            r={wp(55) / 2}
            circleColor={Types.COLORS.hexLightGreenGradient1}
            gradientArray={[
              Types.COLORS.welcomeGradient1,
              Types.COLORS.welcomeGradient2,
            ]}
          />
          {props.picture == '' ? (
            <IconF
              name="user"
              size={wp(25)}
              color={Types.COLORS.hexWhite2}
              style={{position: 'absolute', top: wp(35)}}
            />
          ) : (
            <Image style={styles.img} source={{uri: props.picture}} />
          )}
        </View>
        <View style={styles.txtContainer}>
          <Text
            style={[
              styles.firstTxt,
              {
                fontFamily: font,
              },
            ]}>
            {Constants.TXTS[props.language].hello + props.displayName}
          </Text>
          <Text
            style={[
              styles.secondTxt,
              {
                fontFamily: font,
              },
            ]}>
            {Constants.TXTS[props.language].confirmCodeWelcome}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {picture, displayName} = state.ProfileReducer;

  return {theme, language, picture, displayName};
};
export default connect(mapStateToProps)(WelcomePage);
const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    // margin: wp(10),
    // borderWidth: 3,
    // width: wp(55),
    // height: wp(55),
    // borderRadius: wp(55) / 2,
    // borderColor: Types.COLORS.hexLightGreen,
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  firstTxt: {
    color: Types.COLORS.hexWhite2,
    fontSize: wp(5),
    marginBottom: wp(5),
  },
  img: {
    borderColor: Types.COLORS.hexLightGreenGradient1,
    borderRadius: wp(50) / 2,
    borderWidth: 1,
    height: wp(50),
    left: wp(25),
    position: 'absolute',
    top: wp(25),
    width: wp(50),
    // resizeMode:'contain'
  },
  secondTxt: {
    color: Types.COLORS.hexWhite2,
    fontSize: wp(5),
  },
  txtContainer: {
    alignItems: 'center',
    height: wp(40),
    justifyContent: 'center',
    width: wp(70),
  },
});
