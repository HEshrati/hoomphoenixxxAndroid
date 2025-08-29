import React, {useEffect, useState, useRef} from 'react';
import {Text, View, Image, StyleSheet} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import {CommonActions} from '@react-navigation/native';
import Animated, {
  withSpring,
  withRepeat,
  interpolate,
  useSharedValue,
  useAnimatedStyle,
  cancelAnimation,
  Extrapolation,
} from 'react-native-reanimated';
import IconF from 'react-native-vector-icons/Feather';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import {Blur_Modal_New} from '../Common';
import * as Constants from '../utils/Constants';
import {UpdateWifiStatus, GetTokenAPI} from '../utils/PhoenixServer';
import {Utils} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import Toast from 'react-native-toast-message';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
let bleProtocol = new BleProtocol();
const WifiActivation = props => {
  // console.log('network params:', props.route.params);
  const offset = useSharedValue(0);
  const errorState = useRef(0);
  const [showMsgModal, setShowMsgModal] = useState(false);
  const animatedStyles = useAnimatedStyle(() => {
    return {
      transform: [{translateX: offset.value}],
    };
  });

  useEffect(() => {
    initiateAnimation();
    setPassOnPhoenix();
  }, []);

  const initiateAnimation = () => {
    offset.value = withRepeat(
      withSpring(
        interpolate(offset.value, [wp(0), wp(7)], [wp(7), wp(0)], {
          extrapolateRight: Extrapolation.CLAMP,
        }),
      ),
      -1,
      true,
    );
    return () => {
      cancelAnimation(offset);
    };
  };
  const setPassOnPhoenix = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.device.device_info._id);
    // console.log('props.devicesArray:', props.devicesArray);
    // console.log('device id:', props.route.params.device.device_info._id);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    let authId = props.legacyUserId;
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.SET_AP_PASS,
      2,
    );
    let extraPayload = Utils.stringToByteArray(
      props.route.params.wifiSSID +
        '$' +
        props.route.params.wifiMac +
        '$' +
        props.route.params.wifiPass,
      props.route.params.wifiSSID.length +
        props.route.params.wifiMac.length +
        props.route.params.wifiPass.length +
        2,
    );
    // console.log('peripheral:', peripheral);
    // console.log('sharedKey:', sharedKey);
    // console.log('authId:', authId);
    // console.log('payload:', payload);
    // console.log('extraPayload:', extraPayload);
    let extraPayloadWithLen = new Uint8Array([
      ...extraPayload,
      props.route.params.wifiSSID.length,
      props.route.params.wifiMac.length,
      props.route.params.wifiPass.length,
    ]);
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        extraPayloadWithLen,
        null,
        null,
        null,
      )
      .then(res => {
        // console.log('res blue:', res);
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        if (res.sharedKey) {
          addSSIDOnServer();
        } else {
          errorState.current = 1;
          setShowMsgModal(true);
          setTimeout(() => {
            setShowMsgModal(false);
            errorState.current = 0;
            props.navigation.pop(1);
          }, 3000);
        }
      })
      .catch(error => {
        // console.log('ble main err222222:', error);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        setTimeout(() => {
          props.navigation.pop(1);
        }, 2500);
      });
  };
  const messageModal = () => {
    return (
      <Blur_Modal_New
        visible={showMsgModal}
        onClcoseClick={() => {
          setShowMsgModal(false);
        }}
        iconName={errorState.current ? 'close' : 'check-bold'}
        iconSize={wp(9)}
        iconColor={
          errorState.current
            ? Types.COLORS.hexRedBadge
            : Types.COLORS.hexLightGreen
        }
        content={
          errorState.current == 0 ? (
            <View style={styles.contentWrapper}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].keyAdded}
              </Text>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].wifiActivationMsg}
              </Text>
            </View>
          ) : (
            <View style={[styles.contentWrapper]}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexRedBadge,
                  },
                ]}>
                {Constants.TXTS[props.language].error}
              </Text>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexRedBadge,
                  },
                ]}>
                {Constants.TXTS[props.language].wifiActivationErrMsg}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const addSSIDOnServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('publivk key:', props.publicKey);
    UpdateWifiStatus(
      token,
      props.route.params.device.device_info._id,
      props.route.params.wifiSSID,
      props.route.params.wifiMac,
      null,
    )
      .then(response => {
        // console.log('res:', response);
        if (response.statusCode == '200') {
          setShowMsgModal(true);
          // cancelAnimation(offset);
          setTimeout(() => {
            props.navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{name: 'Main'}],
              }),
            );
            setShowMsgModal(false);
            props.navigation.navigate('Main');
          }, 3000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                addSSIDOnServer(response.data.access_token);
              }
            })
            .catch(error => {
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
          setTimeout(() => {
            props.navigation.pop(1);
          }, 2500);
        }
      })
      .catch(_ => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        setTimeout(() => {
          props.navigation.pop(1);
        }, 2500);
        // console.log('err:', err);
      });
  };
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.headerWrapper,
          {justifyContent: props.language == 0 ? 'flex-end' : 'flex-start'},
        ]}>
        <Text
          style={[styles.headerTxt, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].wifiActivationDes}
        </Text>
      </View>
      <View style={styles.imagesWrapper}>
        <Image
          style={styles.image}
          source={Constants.IMAGES.netActivationProcess[0]}
        />
        <Animated.View style={[styles.arrowWrapper, animatedStyles]}>
          <IconF
            name={'chevrons-right'}
            size={wp(12)}
            color={Types.COLORS.hexDarkGreen}
          />
        </Animated.View>
        <Image
          style={styles.image}
          source={Constants.IMAGES.netActivationProcess[1]}
        />
      </View>
      {messageModal()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, publicKey, legacyUserId} =
    state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;
  return {
    theme,
    language,
    accessToken,
    refreshToken,
    publicKey,
    legacyUserId,
    devicesArray,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};

export default connect(mapStateToProps, mapDispatchToProps)(WifiActivation);
const styles = StyleSheet.create({
  arrowWrapper: {
    alignItems: 'center',
    height: wp(15),
    justifyContent: 'center',
    width: wp(15),
    // backgroundColor: 'gray',
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
  },
  contentWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  headerTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(40),
    marginBottom: wp(10),
    paddingHorizontal: wp(8),
    width: wp(100),
    // backgroundColor: 'red'
  },
  image: {
    height: wp(35),
    resizeMode: 'contain',
    width: wp(35),
    // backgroundColor: 'red',
  },
  imagesWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(80),
    justifyContent: 'space-around',
    width: wp(100),
    // backgroundColor: 'red',
  },
  modalHeaderTxtStyle: {
    color: Types.COLORS.hexLightGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
  },
});
