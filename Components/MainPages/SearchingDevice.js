import React, {useEffect, useState, useRef} from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {wp, hp} from '../Common/styles/CustomStyle';
import {Blur_Modal_New, NeuMorphButton, CircularWrapper} from '../Common';
import IconF from 'react-native-vector-icons/Feather';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
// import Svg, {Circle} from 'react-native-svg';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {usefulStuffChecker} from '../utils/tools';
import SharedStuffs from '../utils/SharedStuffs';
import * as BleTypes from '../utils/BleLayers/BleTypes.js';
import LinearGradient from 'react-native-linear-gradient';
import {
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
const SearchingDevice = props => {
  const r = useSharedValue(wp(75) / 2);
  const [state, setState] = useState(0);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const errorMessage = useRef('');
  let deviceType = props.route.params.deviceType;
  let checkBluetoothState = new usefulStuffChecker();
  let bleLayers = new SharedStuffs().getBluetooth();
  useEffect(() => {
    findDevices();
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
      // console.log('check ble state:', res);
      if (res) {
        let bleScanner = bleLayers.getBleScanner();
        // console.log('INJOYI BABY 2 ?!');
        let condition = obj => {
          if (
            obj
              .toString()
              .includes('Device is not authorized to use BluetoothLE') ||
            obj.toString().includes('Cannot start scanning operation')
          ) {
            errorMessage.current = 'Permission denied!';
            return false;
          }
          if (!obj || obj.length < 2) return false;
          if (obj[0]) return false;

          let device = obj[1];
          if (device && 'name' in device && typeof device.name === 'string') {
            let name = '';
            if (deviceType == 'All') {
              let hoomTypes = ['hoom', '3Rel', 'roma', '1Rel', 'lock', 'chod'];
              return hoomTypes.some(types => device.name.includes(types));
            } else {
              name = deviceType;
              return device.name.includes(name);
            }
          }
          return false;
        };

        bleScanner
          .startScan({
            checkBleState: true,
            timeout: 5.5 * 1000,
            mode: BleTypes.LISTENER_TYPES.FindAll,
            condition: condition,
          })
          .then(res => {
            // console.log('res scan: %', res);
            let devices = [];
            for (let device of res) {
              let item = {
                id: device.id,
                name: device.name,
                rssi: device.rssi,
                lock: device.name.includes('+'),
              };
              devices.push(item);
            }
            let success = devices.length > 0;
            let randomId = null;
            if (success) randomId = devices[0].id;
            goToTheSelectionPage(success, randomId, devices);
          })
          .catch(error => {
            //TODO: show the error response?
            // console.log('encountered an error: %', error);
            goToTheSelectionPage(false, false, []);
          });
      } else {
        errorMessage.current = 'BLE is Off!';
        goToTheSelectionPage(false, false, []);
      }
    });
  };
  const goToTheSelectionPage = (foundDevice, id, array) => {
    if (foundDevice) {
      setState(1);
      let nextPageTimer = setTimeout(() => {
        cancelAnimation(r);
        // removeAnimation(animationInterval);
        clearTimeout(nextPageTimer);
        props.navigation.navigate('BluetoothFoundDevices', {
          foundedDevicesList: array,
        });
      }, 2000);
    } else {
      if (errorMessage.current === 'Permission denied!') {
        cancelAnimation(r);
        setPermissionDenied(true);
      } else if (errorMessage.current === 'BLE is Off!') {
        setState(3);
        let nextPageTimer = setTimeout(() => {
          clearTimeout(nextPageTimer);
          props.navigation.pop(1);
        }, 3000);
      } else {
        setState(2);
        let nextPageTimer = setTimeout(() => {
          clearTimeout(nextPageTimer);
          props.navigation.pop(1);
        }, 3000);
      }
    }
  };
  const locationPermissionDeniedModal = () => {
    const {language} = props;
    const ticketStyles = {
      viewWrapper: {
        borderBottomWidth: 1,
        flexDirection: language ? 'row' : 'row-reverse',
      },
    };
    return (
      <Blur_Modal_New
        visible={permissionDenied}
        onClcoseClick={() => {
          setPermissionDenied(false);
        }}
        iconName={'tooltip-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={{paddingVertical: wp(20)}}>
            <View style={styles.descWrapper}>
              <Text
                style={[
                  styles.desc,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].notInRangeReasonTxt}
              </Text>
            </View>
            <View style={styles.guideLineLists}>
              <View style={[styles.glistWrapper, ticketStyles.viewWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].blueErrorTxt[2]}
                </Text>
              </View>
            </View>
            <View style={styles.guideLineLists}>
              <View style={[styles.glistWrapper, ticketStyles.viewWrapper]}>
                <Text
                  style={[
                    styles.glistText,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].blueErrorTxt[3]}
                </Text>
              </View>
            </View>
            <View style={{padding: wp(5)}}>
              <NeuMorphButton
                innerStyle={styles.getAccessBtnStyle}
                gradientArray={[
                  Types.COLORS.hexLightGreenGradient3,
                  Types.COLORS.hexLightGreenGradient4,
                ]}
                text={Constants.TXTS[props.language].gotIt}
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
                //   fontFamily: Types.FONTS[props.language],
                //   color: Types.COLORS.hexWhite2,
                // }}
                // buttonText={Constants.TXTS[props.language].gotIt}
                onPress={handleGotIt}
              />
            </View>
          </View>
        }
      />
    );
  };
  const handleGotIt = () => {
    setPermissionDenied(false);
    errorMessage.current = '';
    props.navigation.pop(1);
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
          {state === 0 || state === 1 ? (
            <Text
              style={[
                styles.txtStyle,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].searching}
            </Text>
          ) : state === 2 ? (
            <Text
              style={[
                styles.txtStyle,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].noDevicesFound}
            </Text>
          ) : (
            state === 3 && (
              <Text
                style={[
                  styles.txtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.ERRORS[props.language].blueError}
              </Text>
            )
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
        {/* <Canvas style={styles.inner}>
          <Circle
            cx={wp(50)}
            cy={wp(50)}
            r={r}
            color={Types.COLORS.hexLightGreenGradient1}>
            <Blur blur={1} />
            <Shadow dx={4} dy={4} blur={3} color={'#106f5e'} />
            <Shadow dx={-4} dy={-4} blur={3} color={'#169680'} />
          </Circle>
          <Group>
            <Circle
              cx={wp(50)}
              cy={wp(50)}
              r={wp(60) / 2}
              color={Types.COLORS.hexLightGreenGradient1}>
              <Blur blur={1} />
              <Shadow dx={4} dy={4} blur={3} color={'#106f5e'} />
              <Shadow dx={-4} dy={-4} blur={3} color={'#169680'} />
            </Circle>
            <Circle
              cx={wp(50)}
              cy={wp(50)}
              r={wp(45) / 2}
              color={Types.COLORS.hexLightGreenGradient1}>
              <Blur blur={1} />
              <Shadow dx={4} dy={4} blur={3} color={'#106f5e'} />
              <Shadow dx={-4} dy={-4} blur={3} color={'#169680'} />
            </Circle>
          </Group>
        </Canvas> */}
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
        ) : state == 2 ? (
          <IconF
            name={'alert-circle'}
            size={wp(16)}
            color={Types.COLORS.hexWhite2}
            style={{position: 'absolute', top: hp(47)}}
          />
        ) : (
          <IconM
            name={'bluetooth-off'}
            size={wp(16)}
            color={Types.COLORS.hexWhite2}
            style={{position: 'absolute', top: hp(47)}}
          />
        )}
      </LinearGradient>
      {locationPermissionDeniedModal()}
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
export default connect(mapStateToProps, mapDispatchToProps)(SearchingDevice);
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  desc: {
    color: Types.COLORS.hexLightGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    lineHeight: wp(6),
    textAlign: 'center',
  },
  descWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: wp(5),
    paddingHorizontal: wp(10),
  },
  getAccessBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(80),
  },
  glistText: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
    marginHorizontal: wp(2),
  },
  glistWrapper: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexSuperLightGray,
    flexDirection: 'row',
    paddingVertical: wp(4),
  },
  guideLineLists: {
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(3),
    borderWidth: 1,
    marginHorizontal: wp(4),
    marginVertical: wp(1),
    paddingHorizontal: wp(3),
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
    fontSize: wp(5),
  },
  txtWrapper: {
    alignItems: 'center',
    height: wp(20),
    justifyContent: 'center',
    width: wp(100),
    // backgroundColor: 'yellow'
  },
});
