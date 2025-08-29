import React, {useRef, useEffect, useState} from 'react';
import {StyleSheet, View, Text, FlatList, TouchableOpacity} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {LogList, NeuMorphButton, Filter_Modal} from '../Common';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/Feather';
import {PhoenixMessageHandler} from '../utils/tools';
import {
  GetTokenAPI,
  GetLegacyDeviceLogs,
  GetPhoenixDeviceLogs,
  GetSavedDeviceLogs,
  PingAPI,
  UpdateFirmwareVersion,
} from '../utils/PhoenixServer';
import moment from 'jalali-moment';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import BleProtocol from '../utils/BleProtocol3.js';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
const Logs = props => {
  // console.log('item in Log page:', props.route.params);
  const [lastUpdate, setLastUpdate] = useState('');
  const [isfetching, setIsfetching] = useState(true);
  const [infoModal, setInfoModal] = useState(false);
  const [finalLogsArray, setFinalLogsArray] = useState([]);
  // const [sizeOfLogs, setSizeOfLogs] = useState(null);
  // const [deviceLogs, setDeviceLogs] = useState([]);
  const sizeOfLogs = useRef();
  useEffect(() => {
    PingAPI()
      .then(res => {
        getDeviceLogsFromServer();
      })
      .catch(_ => {
        // console.log('err in ping:', err);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  }, []);
  const getDeviceLogsFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetSavedDeviceLogs(token, props.route.params.deviceId)
      .then(response => {
        // console.log('logs from server:', JSON.stringify(response.data));
        // console.log('logs from server len:', response.data.logs_info.length);
        if (response.statusCode == '200') {
          setIsfetching(false);
          // console.log(
          //   'jalaaaaaa+++++++++++',
          //   moment(response.data.updated_at)
          //     .locale(props.language == 0 ? 'fa' : 'en')
          //     .format(
          //       props.language == 0
          //         ? 'dddd D MMMM YYYY ساعت HH:mm'
          //         : 'dddd D MMMM YYYY HH:mm',
          //     ),
          // );
          setLastUpdate(
            moment(response.data.updated_at)
              .locale(props.language == 0 ? 'fa' : 'en')
              .format(
                props.language == 0
                  ? 'dddd D MMMM YYYY ساعت HH:mm'
                  : 'dddd D MMMM YYYY HH:mm',
              ),
          );
          // console.log('response.data.logs_info', response.data.logs_info);
          setFinalLogsArray(response.data.logs_info);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getDeviceLogsFromServer(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setIsfetching(false);
            });
        } else {
          setIsfetching(false);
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
      .catch(error => {
        // console.log('get logs error in fetch:', err);
        setIsfetching(false);
      });
  };

  // useEffect(() => {
  const parseLogs = deviceLogs => {
    if (deviceLogs.length == sizeOfLogs.current * 2 + 1) {
      // console.log('device logs  ++++++++++:', JSON.stringify(deviceLogs));
      let arr = [];
      let logsArray = [];
      let logNum = sizeOfLogs.current * 2 + 1;
      let commandType;
      let modeType;
      let logTime;
      let userId;
      let maxTime =
        deviceLogs[0].substr(8, 2) +
        deviceLogs[0].substr(6, 2) +
        deviceLogs[0].substr(4, 2);
      let logTimeMax = parseInt('0x' + maxTime);
      let now = new Date();
      for (let i = 0; i < logNum - 1; i++) {
        if (i % 2 == 0) {
          arr.unshift(deviceLogs[i]);
        } else {
          arr.push(arr[0] + deviceLogs[i]);
          arr.shift();
        }
      }
      for (let i in arr) {
        let makeTime;
        commandType = arr[i].substr(18, 2);
        modeType = arr[i].substr(2, 2);
        makeTime =
          arr[i].substr(8, 2) + arr[i].substr(6, 2) + arr[i].substr(4, 2);
        logTime = moment(now)
          .subtract(logTimeMax - parseInt('0x' + makeTime), 'minutes')
          .toDate()
          .getTime();
        userId = parseInt('0x' + arr[i].substr(12, 6));
        logsArray.push({
          cmd_type: parseInt(commandType, 16),
          mode_type: parseInt(modeType, 16),
          log_time: logTime,
          user_id: userId,
        });
        commandType = null;
        modeType = null;
        logTime = null;
        userId = null;
        // }
      }
      sendLegacyLogsToServer(null, logsArray);
    }
  };
  // }, [f]);
  const sendLegacyLogsToServer = (newAccessToken, logArray) => {
    // console.log('inside send legacy logs', logArray);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetLegacyDeviceLogs(token, props.route.params.deviceId, logArray)
      .then(response => {
        // console.log(
        //   'logs from server:',
        //   JSON.stringify(response.data.logs_info),
        // );
        if (response.statusCode == '200') {
          setIsfetching(false);
          setFinalLogsArray(response.data.logs_info);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                sendLegacyLogsToServer(response.data.access_token, logArray);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setIsfetching(false);
            });
        } else {
          setIsfetching(false);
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
      .catch(error => {
        // console.log('get logs error in send:', err);
        setIsfetching(false);
      });
  };
  // useEffect(() => {
  const getLogs = sizeOfLogs => {
    // console.log('size of logs:', sizeOfLogs);
    if (sizeOfLogs != 0) {
      let logs = [];
      bleProtocol.bleSendCommand
        .listen({
          callback: res => {
            if (!res || res.length < 2) {
              return false;
            }
            if (res[0]) {
              return false;
            }
            if (!res[1].hasOwnProperty('value')) {
              return false;
            }
            let value = res[1].value;
            let byteArray = new B64().base64ToByteArray(value);
            // console.log(
            //   '[-] recieved value: %',
            //   Utils.byteArrayToHexString(byteArray),
            // );
            logs.push(Utils.byteArrayToHexString(byteArray));
          },
          timeout: 5 * 1000,
          resolver: () => {
            // console.log('resolver');
          },
          listenerCnt: sizeOfLogs * 2 + 1,
        })
        .then(res => {
          // console.log('logs=============: %', JSON.stringify(logs));
          // setDeviceLogs(logs);
          parseLogs(logs);
          // setSizeOfLogs(null);
          bleProtocol.disconnect(_ => {});
        })
        .catch(_ => {
          // console.log('yolo, %', err);
          setIsfetching(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].errorInCommunication,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        });
    } else if (sizeOfLogs == 0) {
      setIsfetching(false);
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[props.language].emptyLog,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  // }, [sizeOfLogs]);
  const onRefreshList = () => {
    setIsfetching(true);
    PingAPI()
      .then(res => {
        if (props.route.params.modelId != 0) {
          // console.log('modelId:', props.route.params.modelId);
          if (props.route.params.protocolType == 3) {
            phoenixGetLogs();
          } else {
            if (props.route.params.firmwareVersion > 18) {
              getSizeofLogs();
            } else {
              checkAndUpdateFirmwareVersion();
            }
          }
        } else {
          getDeviceLogsFromServer();
        }
      })
      .catch(_ => {
        setIsfetching(false);
        // console.log('err in ping:', err);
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
  const phoenixGetLogs = () => {
    let authId = props.legacyUserId;
    // console.log('auth id:', authId);
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.GET_LOGS,
      2,
    );
    // console.log('payload:', payload);
    // console.log('props.devicesArray:', props.devicesArray);
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    // console.log('index', idx);
    // console.log('redux item', props.devicesArray[idx]);
    // console.log('devices array:', props.devicesArray);
    // console.log('shared key:', props.devicesArray[idx].sharedKey);
    bleProtocol
      .phoenixDoTheJob(
        props.devicesArray[idx].peripheral,
        props.devicesArray[idx].sharedKey,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        authId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        [],
        null,
        null,
        null,
      )
      .then(res => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        // console.log('log response:', res.logs);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              sendPhoenixLogsToServer(null, res.logs);
            } else {
              setIsfetching(false);
              Toast.show({
                type: messageObj.type,
                text1: messageObj.message,
                props: {
                  rtl: !props.language ? true : false,
                  font: props.language,
                },
              });
            }
          })
          .catch(error => {
            setIsfetching(false);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
        // if (PhoenixBleTypes.STATUS_CODE.CONFIRM_LOG == res.status) {
        //   sendPhoenixLogsToServer(null, res.logs);
        // } else if (
        //   PhoenixBleTypes.STATUS_CODE.INVALID_SHARED_KEY == res.status
        // ) {
        //   phoenixMsgHandler(
        //     Constants.ERRORS[props.language].invalidSharedKeyAfterAddDevice,
        //   );
        // } else {
        //   phoenixMsgHandler(Constants.ERRORS[props.language].somethingWrong);
        // }
        // addActionGroupOnServer(null, 0);
      })
      .catch(error => {
        bleProtocol.disconnect(() => {
          // console.log('disconnected!');
        });
        phoenixMsgHandler(Constants.ERRORS[props.language].resetFactoryTimeout);
        // console.log('add action group failed:', err);
      });
  };
  const phoenixMsgHandler = txt => {
    setIsfetching(false);
    Toast.show({
      type: 'HoomError',
      text1: txt,
      props: {
        rtl: props.language == 0 ? true : false,
        font: props.language,
      },
    });
  };
  const sendPhoenixLogsToServer = (newAccessToken, logArray) => {
    // console.log('inside send phoenix logs', logArray);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetPhoenixDeviceLogs(token, props.route.params.deviceId, logArray)
      .then(response => {
        // console.log(
        //   'logs from server:',
        //   JSON.stringify(response.data.logs_info),
        // );
        if (response.statusCode == '200') {
          setIsfetching(false);
          setFinalLogsArray(response.data.logs_info);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                sendPhoenixLogsToServer(response.data.access_token, logArray);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setIsfetching(false);
            });
        } else {
          setIsfetching(false);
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
      .catch(error => {
        // console.log('get logs error in send:', error);
        setIsfetching(false);
      });
  };
  const checkAndUpdateFirmwareVersion = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    let byteArrayPassword = new B64().base64ToByteArray(sharedKey);
    // console.log('props.legacyUserId', props.legacyUserId);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);
    bleProtocol
      .doTheJobPro(
        null,
        null,
        {},
        peripheral,
        byteArrayPassword,
        byteArrayUId,
        LegacyBleTypes.BLE_COMMANDS.GetVersion,
      )
      .then(res => {
        if (res !== LegacyBleTypes.DEVICE_RESPS.Version)
          throw LegacyBleTypes.DEVICE_RESPS_STRING[res];

        res = bleProtocol.responseByteArray;
        let firmwareVersion = res[2];
        // console.log('firmware version: ', firmwareVersion);
        bleProtocol.disconnect(_ => {});
        if (parseInt(firmwareVersion, 10) > 18) {
          updateFirmwareOnServer(null, parseInt(firmwareVersion, 10));
        } else {
          setIsfetching(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].updateDFUFirst,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(_ => {
        bleProtocol.disconnect(_ => {});
        // console.log('err in get version:', err);
        setIsfetching(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].updateDFUFirst,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const updateFirmwareOnServer = (newAccessToken, FV) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    UpdateFirmwareVersion(token, FV, props.route.params.deviceId)
      .then(response => {
        // console.log(
        //   'response update firmware version:',
        //   JSON.stringify(response),
        // );
        if (response.statusCode == '200') {
          getSizeofLogs();
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                updateFirmwareOnServer(response.data.access_token, FV);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setIsfetching(false);
            });
        } else {
          setIsfetching(false);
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
      .catch(error => {
        // console.log('get logs error in send:', err);
        setIsfetching(false);
      });
  };
  const getSizeofLogs = () => {
    // if (usersName) {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let sharedKey = props.devicesArray[idx].sharedKey;
    let peripheral = props.devicesArray[idx].peripheral;
    let byteArrayPassword = new B64().base64ToByteArray(sharedKey);
    // console.log('props.legacyUserId', props.legacyUserId);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);
    // console.log('byteArrayUId:', byteArrayUId);
    bleProtocol
      .doTheJobPro(
        null,
        null,
        {
          timeout: 20 * 1000,
        },
        peripheral,
        byteArrayPassword,
        byteArrayUId,
        LegacyBleTypes.BLE_COMMANDS.GetLogs,
      )
      .then(res => {
        let limit = 1;
        return bleProtocol.bleSendCommand.listen({
          callback: res => {
            if (!res || res.length < 2) {
              return false;
            }
            if (res[0]) {
              return false;
            }
            if (!res[1].hasOwnProperty('value')) {
              return false;
            }
            let value = res[1].value;
            let byteArray = new B64().base64ToByteArray(value);
            // debug_text(
            //   '[-] recieved value: %',
            //   Utils.byteArrayToHexString(byteArray),
            // );
            // console.log(byteArray[0], 'size');
            sizeOfLogs.current = byteArray[0];
            getLogs(byteArray[0]);
            // setSizeOfLogs(byteArray[0]);
            //console.log(usersName);
          },
          timeout: 30 * 1000,
          resolver: () => {
            // getLastUpdate();
            //onsole.log('resolver');
          },
          listenerCnt: limit,
        });
      })
      .catch(_ => {
        setIsfetching(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].errorInCommunication,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        // debug_text('err %', err);
      });
    // }
  };
  const logInfo = () => {
    return (
      <Filter_Modal
        visible={infoModal}
        onClcoseClick={() => {
          setInfoModal(false);
        }}
        onOutsideClickHandler={() => {
          setInfoModal(false);
        }}
        content={
          <View style={styles.logInfoModalWrapper}>
            <View style={styles.closeWrapper}>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setInfoModal(false)}>
                <Icon
                  name={'x-circle'}
                  size={wp(7)}
                  color={Types.COLORS.hexRedBadge}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.logInfoHeaderWrapper}>
              <Text
                style={[
                  styles.infoHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].logInfoHeader}
              </Text>
            </View>
            <View
              style={[
                styles.logInfoDescModal,
                {flexDirection: !props.language ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.infoDescModalTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].logInfoDesc1}
              </Text>
              <View style={styles.squareWithColorG} />
            </View>
            <View
              style={[
                styles.logInfoDescBodyModal1,
                {alignItems: props.language ? 'flex-start' : 'flex-end'},
              ]}>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {Constants.TXTS[props.language].logInfoModalDesc1}
              </Text>
            </View>
            <View
              style={[
                styles.logInfoDescModal,
                {flexDirection: !props.language ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.infoDescModalTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].logInfoDesc2}
              </Text>
              <View style={styles.squareWithColorY} />
            </View>
            <View
              style={[
                styles.logInfoDescBodyModal1,
                {alignItems: props.language ? 'flex-start' : 'flex-end'},
              ]}>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {Constants.TXTS[props.language].logInfoModalDesc2}
              </Text>
            </View>
            <View
              style={[
                styles.logInfoDescBodyModal1,
                {alignItems: props.language ? 'flex-start' : 'flex-end'},
              ]}>
              <Text
                style={[
                  styles.infoDescAttentionTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {Constants.TXTS[props.language].logInfoModalAttention}
              </Text>
            </View>
          </View>
        }
      />
    );
  };
  const listEmptyComponent = () => {
    return (
      <View style={styles.emptyListContainer}>
        <Text
          style={[
            styles.emptyListTxt,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].lastUpdate}
        </Text>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.topContainer,
          {flexDirection: props.language == 0 ? 'row-reverse' : 'row'},
        ]}>
        <Text
          style={[
            styles.timeInfoTxtStyle,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].lastUpdate}
        </Text>
        <View style={styles.timeContainer}>
          <Text
            style={[
              styles.timeInfoTxtStyle,
              {fontFamily: Types.FONTS[props.language], fontSize: wp(3.5)},
            ]}>
            {lastUpdate}
          </Text>
        </View>
      </View>
      <View style={styles.logInfo}>
        <View style={styles.infoHeader}>
          <Text
            style={[
              styles.infoHeaderTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].logInfoHeader}
          </Text>
          <TouchableOpacity
            style={styles.infoBtnStyle}
            onPress={() => setInfoModal(true)}>
            <Icon name={'info'} size={wp(5)} color={Types.COLORS.hexDarkBlue} />
          </TouchableOpacity>
        </View>
        <View
          style={[
            styles.infoDesc,
            {flexDirection: !props.language ? 'row' : 'row-reverse'},
          ]}>
          <Text
            style={[
              styles.infoDescTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].logInfoDesc1}
          </Text>
          <View style={styles.squareWithColorG} />
        </View>
        <View
          style={[
            styles.infoDesc,
            {
              flexDirection: !props.language ? 'row' : 'row-reverse',
            },
          ]}>
          <Text
            style={[
              styles.infoDescTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].logInfoDesc2}
          </Text>
          <View style={styles.squareWithColorY} />
        </View>
      </View>
      <NeuMorphButton
        innerStyle={{
          width: wp(85),
          height: wp(18),
          // alignSelf: 'center',
          backgroundColor: Types.COLORS.hexWhiteNeuBg,
        }}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={onRefreshList}
        text={Constants.TXTS[props.language].checkLogsUpdate}
        text2={''}
        customTxtStyle={{
          // color: Types.COLORS.black,
          width: wp(50),
          size: wp(3.8),
          x: wp(18),
          y: wp(7),
        }}
        loadingStyle={styles.loadingStyle}
        itemSelected={true}
        // textstyle={{
        //   fontSize: wp(3.5),
        //   Color: Types.COLORS.hexWhite2,
        //   fontFamily: Types.FONTS[props.language],
        // }}
        // buttonText={Constants.TXTS[props.language].checkLogsUpdate}
        loading={isfetching}
      />
      {/* <View style={styles.listContainer}> */}
      <FlatList
        style={styles.listContainer}
        listEmptyComponent={listEmptyComponent}
        showsVerticalScrollIndicator={false}
        data={finalLogsArray}
        renderItem={({item, index}) => (
          <LogList
            userName={item.user_name}
            location={item.zone_name}
            name={item.action_group_name}
            userPhone={
              item.phone_number !== '' ? item.phone_number : item.email_address
            }
            command={item.cmd_type}
            mode={props.language == 0 ? item.txt.fa : item.txt.en}
            logTime={
              item.time
                ? moment(new Date(item.time).toString())
                    .locale(props.language == 0 ? 'fa' : 'en')
                    .format(
                      props.language == 0
                        ? 'dddd D MMMM YYYY ساعت HH:mm'
                        : 'dddd D MMMM YYYY HH:mm',
                    )
                : ''
            }
            userImage={item.image}
            isRemote={item.is_remote}
            isOnline={item.is_online}
            isValid={item.is_valid}
            font={Types.FONTS[props.language]}
            rtl={props.language == 0 ? true : false}
          />
        )}
        keyExtractor={index => index + String(Math.random())}
      />
      {logInfo()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, publicKey, picture, legacyUserId} =
    state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;
  return {
    legacyUserId,
    theme,
    language,
    accessToken,
    refreshToken,
    publicKey,
    picture,
    devicesArray,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(Logs);
const styles = StyleSheet.create({
  closeBtn: {
    alignItems: 'center',
    height: wp(7),
    justifyContent: 'center',
    width: wp(7),
  },
  closeWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '6%',
    justifyContent: 'flex-start',
    width: '95%',
    // backgroundColor: 'red'
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
    // paddingHorizontal: wp(10),
  },
  emptyListContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    height: wp(100),
    justifyContent: 'center',
    width: wp(90),
  },
  emptyListTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
  },
  infoBtnStyle: {
    alignItems: 'center',
    height: wp(7),
    justifyContent: 'center',
    marginHorizontal: wp(2),
    width: wp(7),
    // backgroundColor: 'red',
  },
  infoDesc: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '30%',
    justifyContent: 'flex-end',
    width: '90%',
  },
  infoDescAttentionTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
  },
  infoDescModalTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.6),
  },
  infoDescTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
  },
  infoHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '30%',
    justifyContent: 'center',
    width: '90%',
  },
  infoHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
  },
  listContainer: {
    height: wp(160),
    width: wp(90),
    // backgroundColor: 'red'
  },
  loadingStyle: {
    color: Types.COLORS.hexWhite2,
    mx: wp(38),
    ox: wp(42),
    r1: 30,
    r2: 80,
    x: wp(46),
    y: wp(9),
  },
  logInfo: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexDarkBlue,
    borderRadius: wp(3),
    borderStyle: 'dashed',
    borderWidth: 2,
    height: wp(30),
    justifyContent: 'center',
    marginHorizontal: wp(2),
    width: wp(80),
  },
  logInfoDescBodyModal1: {
    alignItems: 'center',
    height: '23%',
    justifyContent: 'flex-start',
    width: '73%',
    // backgroundColor: 'red',
  },
  logInfoDescModal: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '10%',
    justifyContent: 'flex-end',
    width: '90%',
    // backgroundColor: 'red',
  },
  logInfoHeaderWrapper: {
    alignItems: 'center',
    height: '6%',
    justifyContent: 'center',
    width: '95%',
    // backgroundColor: 'red'
  },
  logInfoModalWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: wp(3),
  },
  squareWithColorG: {
    backgroundColor: Types.COLORS.hexLightGreen,
    borderRadius: wp(1),
    height: wp(5),
    marginHorizontal: wp(2),
    width: wp(5),
  },
  squareWithColorY: {
    backgroundColor: Types.COLORS.hexYellow,
    borderRadius: wp(1),
    height: wp(5),
    marginHorizontal: wp(2),
    width: wp(5),
  },
  timeContainer: {
    alignItems: 'center',
    height: wp(15),
    justifyContent: 'center',
    width: wp(40),
  },
  timeInfoTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
  },
  topContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(15),
    justifyContent: 'space-around',
    width: wp(80),
  },
});
