import React, {useRef, useState, useEffect} from 'react';
import {Text, View, StyleSheet, Image, ActivityIndicator} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import {
  ListButtons,
  AnimatedButton,
  SwitchButton,
  Blur_Modal_New,
} from '../Common';
import * as Constants from '../utils/Constants';
import {
  PingAPI,
  UpdateWifiMAC,
  GetTokenAPI,
  UpdateWifiStatus,
} from '../utils/PhoenixServer';
import Toast from 'react-native-toast-message';
import * as BlueTypes from '../utils/PhoenixTypes';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {Utils} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import {MacIdFormatter} from '../utils/tools';
let bleProtocol = new BleProtocol();
let hasUnsavedChanges = false;
const WifiStatus = props => {
  // console.log(
  //   'pass:',
  //   props.route.params.device.device_info.model_info.model_id,
  // );
  const enableDisable = useRef(
    props.route.params.device.device_info.wifi_info.status.is_active,
  );
  const [createLoading, setCreateLoading] = useState(false);
  const hoomMac = useRef('');
  const [loading, setLoading] = useState(true);
  useEffect(
    () => props.navigation.addListener('beforeRemove', handleBackBtn),
    [props.navigation, hasUnsavedChanges],
  );
  const handleBackBtn = e => {
    if (!hasUnsavedChanges) {
      return;
    }
    e.preventDefault();
    setCreateLoading(true);
    updateWifiStatusOnServer();
  };
  const successModal = () => {
    return (
      <Blur_Modal_New
        visible={createLoading}
        onClcoseClick={() => {
          setCreateLoading(false);
        }}
        iconName={'check-bold'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexLightGreen}
        content={
          <View style={styles.contentWrapper}>
            <Text
              style={[
                styles.modalSuccessHeaderTxtStyle,
                {color: Types.COLORS.hexLightGreen},
              ]}>
              {Constants.TXTS[props.language].userUpdated}
            </Text>
          </View>
        }
      />
    );
  };
  useEffect(() => {
    if (props.route.params.device.device_info.wifi_info.wifi_mac != '') {
      setLoading(false);
      hoomMac.current =
        props.route.params.device.device_info.wifi_info.wifi_mac;
    } else {
      getWifiMacByBluetooth();
    }
  }, []);
  const getWifiMacByBluetooth = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.device.device_info._id);
    let peripheral = props.devicesArray[idx].peripheral;
    let sharedKey = props.devicesArray[idx].sharedKey;
    let authId = props.legacyUserId;
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        BlueTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        BlueTypes.COMMAND_ID.GET_VERSION,
        [],
        null,
        null,
        null,
        null,
      )
      .then(result => {
        // console.log('SUCCESSFULLY SENT! --> %', result);
        if (result.mac) {
          let hexMAC = Utils.byteArrayToHexString(result.mac);
          hoomMac.current = MacIdFormatter.returnMacFormat(hexMAC);
          // console.log('hoom mac:', hoomMac.current);
          setLoading(false);
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
        } else {
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].somethingWrong,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].notInRange,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const netFeatureActivation = () => {
    PingAPI()
      .then(() => {
        getWifiMacFromServer(null);
      })
      .catch(() => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const getWifiMacFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    UpdateWifiMAC(
      token,
      hoomMac.current,
      props.route.params.device.device_info._id,
    )
      .then(response => {
        // console.log('res update mac:', response);
        if (response.statusCode == '200') {
          props.navigation.navigate('NetActivationTutorial', {
            device: props.route.params.device,
          });
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getWifiMacFromServer(response.data.access_token);
              }
            })
            .catch(_ => {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              // console.log('err in get token', err);
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(_ => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const updateWifiStatusOnServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    UpdateWifiStatus(
      token,
      props.route.params.device.device_info._id,
      null,
      null,
      enableDisable.current,
    )
      .then(response => {
        // console.log('res update wifi status:', response);
        if (response.statusCode == '200') {
          setCreateLoading(false);
          hasUnsavedChanges = false;
          props.navigation.pop(3);
          // props.navigation.dispatch(backData.action);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                updateWifiStatusOnServer(response.data.access_token);
              }
            })
            .catch(_ => {
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              // console.log('err in get token', err);
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(_ => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  if (loading) {
    return (
      <View style={styles.container}>
        <Text
          style={[
            styles.modalHeaderTxtStyle,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].fetching}
        </Text>
        <ActivityIndicator
          size="large"
          style={{alignSelf: 'center', paddingTop: wp(4)}}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  } else {
    return (
      <View style={styles.container}>
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'wifi-plus'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].setup}
          onbuttonclick={netFeatureActivation}
        />
        {props.route.params.device.device_info.wifi_info.status.ap_connected ? (
          <SwitchButton
            viewWrapper={styles.btnStyle}
            textstyle={{
              fontSize: wp(4),
              padding: wp(0.5),
              color: Types.COLORS.hexDarkBlue,
              fontFamily: Types.FONTS[props.language],
            }}
            packageName={'Material'}
            iconname={'wifi-check'}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexDarkGreen}
            rtl={props.language == 0 ? true : false}
            buttonText={Constants.TXTS[props.language].enableDisable}
            switchValue={
              props.route.params.device.device_info.wifi_info.status.is_active
            }
            switchState={switchState => {
              enableDisable.current = switchState;
              hasUnsavedChanges = true;
            }}
          />
        ) : null}
        <AnimatedButton
          canvaStyle={styles.btnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={4}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'wifi-settings'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].wifiStatusHeader}>
          <View style={styles.wifiStatusImgWrapper}>
            {props.route.params.device.device_info.wifi_info.status
              .ap_connected &&
            !props.route.params.device.device_info.wifi_info.status
              .is_online ? (
              <Image
                style={styles.wifiStatusImg}
                source={Constants.IMAGES.wifiStates[1]}
                resizeMode={'contain'}
              />
            ) : props.route.params.device.device_info.wifi_info.status
                .is_online &&
              props.route.params.device.device_info.wifi_info.status
                .ap_connected ? (
              <Image
                style={styles.wifiStatusImg}
                source={Constants.IMAGES.wifiStates[0]}
                resizeMode={'contain'}
              />
            ) : (
              !props.route.params.device.device_info.wifi_info.status
                .is_online &&
              !props.route.params.device.device_info.wifi_info.status
                .ap_connected && (
                <Image
                  style={styles.wifiStatusImg}
                  source={Constants.IMAGES.wifiStates[2]}
                  resizeMode={'contain'}
                />
              )
            )}
          </View>
        </AnimatedButton>
        <AnimatedButton
          canvaStyle={styles.btnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={3}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'wifi-cog'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].wifiInfo}>
          <View style={styles.wifiStatusWrapper}>
            <View
              style={[
                styles.innerWrapper,
                {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
              ]}>
              <Text
                style={[
                  styles.txtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].ssid}
              </Text>
              <Text
                style={[
                  styles.txtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {
                  props.route.params.device.device_info.wifi_info.status.ap_info
                    .ssid
                }
              </Text>
            </View>
            <View
              style={[
                styles.innerWrapper,
                {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
              ]}>
              <Text
                style={[
                  styles.txtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].devicesMac}
              </Text>
              <Text
                style={[
                  styles.txtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {
                  props.route.params.device.device_info.wifi_info.status.ap_info
                    .mac
                }
              </Text>
            </View>
          </View>
        </AnimatedButton>
        <AnimatedButton
          canvaStyle={styles.btnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          dataLen={2}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'wifi-cog'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].hoomMac}>
          <View style={styles.hoomMacWrapper}>
            <Text
              style={[
                styles.hoomMaxTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {hoomMac.current}
            </Text>
          </View>
        </AnimatedButton>
        {successModal()}
      </View>
    );
  }
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {devicesArray} = state.DeviceReducer;
  const {accessToken, refreshToken} = state.ProfileReducer;
  return {
    devicesArray,
    theme,
    language,
    accessToken,
    refreshToken,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(WifiStatus);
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
  },
  contentWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  hoomMacWrapper: {
    alignItems: 'center',
    height: wp(20),
    justifyContent: 'center',
    width: wp(78),
    // backgroundColor: 'red',
  },
  hoomMaxTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(4),
    textAlign: 'center',
  },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-between',
    width: '90%',
    // backgroundColor: 'red'
  },
  modalHeaderTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
    marginTop: wp(10),
  },
  modalSuccessHeaderTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
  },
  txtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  wifiStatusImg: {
    height: '90%',
    width: '90%',
  },
  wifiStatusImgWrapper: {
    alignItems: 'center',
    height: wp(28),
    justifyContent: 'center',
    width: wp(78),
  },
  wifiStatusWrapper: {
    alignItems: 'center',
    height: wp(24),
    justifyContent: 'flex-start',
    width: wp(78),
  },
});
