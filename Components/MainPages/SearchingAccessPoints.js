import React, {useEffect, useRef, useState} from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {wp, hp} from '../Common/styles/CustomStyle';
import IconF from 'react-native-vector-icons/Feather';
// import Svg, {Circle} from 'react-native-svg';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {usefulStuffChecker} from '../utils/tools';
import Toast from 'react-native-toast-message';
import WifiManager from 'react-native-wifi-reborn';
import {PingAPI} from '../utils/PhoenixServer';
import LinearGradient from 'react-native-linear-gradient';
import {CircularWrapper} from '../Common';
import {
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
const SearchingAccessPoints = props => {
  const r = useSharedValue(wp(75) / 2);
  // const initialStroke = useRef(new Animated.Value(0)).current;
  const [state, setState] = useState(0);
  let checkBluetoothState = new usefulStuffChecker();
  useEffect(() => {
    findDevices();

    // return () => {
    //   cancelAnimation(r);
    // };
  }, []);
  useEffect(() => {
    r.value = withRepeat(
      withTiming((wp(75) / 2) * 1.2, {duration: 1500}),
      -1,
      true,
    );
    return () => {
      cancelAnimation(r);
    };
  }, []);
  const findDevices = () => {
    checkBluetoothState.checkBluetoothState(res => {
      if (res) {
        //TODO: check net then scan for AP's
        PingAPI()
          .then(_ => {
            // console.log('we have ping and blue is enabled');
            WifiManager.isEnabled()
              .then(res => {
                // console.log('wifi is enable:', res);
                if (res) {
                  WifiManager.loadWifiList()
                    .then(res => {
                      //   console.log('wifi list:', res);
                      // pass array of wifi's to the next page
                      goToTheSelectionPage(true, false, res);
                    })
                    .catch(err => {
                      // console.log('wifi list err:', err);
                      if (err.toString().includes('ACCESS_FINE_LOCATION')) {
                        Toast.show({
                          type: 'HoomError',
                          text1:
                            Constants.ERRORS[props.language]
                              .grantLocationAccess,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                      } else if (
                        err
                          .toString()
                          .includes('Location service is turned off')
                      ) {
                        Toast.show({
                          type: 'HoomError',
                          text1:
                            Constants.ERRORS[props.language].turnOnLocation,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                      } else {
                        Toast.show({
                          type: 'HoomError',
                          text1:
                            Constants.ERRORS[props.language].somethingWrong,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                      }
                      goToTheSelectionPage(false, false, []);
                    });
                } else {
                  //show please turn on wifi and get back
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].turnOnWifi,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                  goToTheSelectionPage(false, false, []);
                }
              })
              .catch(error => {
                // console.log('wifi is enabled err:', err);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].somethingWrong,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
                goToTheSelectionPage(false, false, []);
                // show error and get back
              });
          })
          .catch(_ => {
            goToTheSelectionPage(false, false, []);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].networkError,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
      } else {
        goToTheSelectionPage(false, false, []);
      }
    });
  };
  const goToTheSelectionPage = (foundDevice, id, array) => {
    if (foundDevice) {
      setState(1);
      let tmpArray = [...array];
      tmpArray.push({
        BSSID: '',
        SSID: Constants.TXTS[props.language].addNetHeader,
      });
      let nextPageTimer = setTimeout(() => {
        cancelAnimation(r);
        // removeAnimation(animationInterval);
        clearTimeout(nextPageTimer);
        props.navigation.navigate('SelectAccessPoint', {
          wifiListArray: tmpArray,
          device: props.route.params.device,
        });
      }, 2500);
    } else {
      setState(2);
      let nextPageTimer = setTimeout(() => {
        clearTimeout(nextPageTimer);
        props.navigation.pop(1);
      }, 2500);
    }
  };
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
        <View style={styles.txtWrapper}>
          {state != 2 ? (
            <Text
              style={[
                styles.txtStyle,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].wifiListSearching}
            </Text>
          ) : (
            <Text
              style={[
                styles.txtStyle,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].noDevicesFound}
            </Text>
          )}
        </View>
        <CircularWrapper
          hasGroup={true}
          canvasStyle={styles.inner}
          cx={wp(50)}
          cy={wp(50)}
          r={r}
          circleColor={Types.COLORS.hexLightGreenGradient1}
          gradientArray={[
            Types.COLORS.welcomeGradient1,
            Types.COLORS.welcomeGradient2,
          ]}
          cx2={wp(50)}
          cy2={wp(50)}
          r2={wp(60) / 2}
          gradientArray2={[
            Types.COLORS.welcomeGradient1,
            Types.COLORS.welcomeGradient2,
          ]}
          cx3={wp(50)}
          cy3={wp(50)}
          r3={wp(45) / 2}
          gradientArray3={[
            Types.COLORS.welcomeGradient1,
            Types.COLORS.welcomeGradient2,
          ]}
        />
        {state == 0 ? (
          <IconF
            name={'search'}
            size={wp(16)}
            color={Types.COLORS.hexWhite2}
            style={{position: 'absolute', top: hp(47)}}
          />
        ) : state == 1 ? (
          <IconF
            name={'check-circle'}
            size={wp(16)}
            color={Types.COLORS.hexWhite2}
            style={{position: 'absolute', top: hp(47)}}
          />
        ) : (
          state == 2 && (
            <IconF
              name={'alert-circle'}
              size={wp(16)}
              color={Types.COLORS.hexRedBadge}
              style={{position: 'absolute', top: hp(47)}}
            />
          )
        )}
      </LinearGradient>
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  return {theme, language};
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(SearchingAccessPoints);
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(100),
    justifyContent: 'center',
    overflow: 'hidden',
    width: wp(100),
  },
  txtStyle: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  txtWrapper: {
    alignItems: 'center',
    height: wp(20),
    justifyContent: 'center',
    width: wp(100),
    // backgroundColor: 'yellow'
  },
});
