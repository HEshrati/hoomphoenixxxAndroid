import React, {useEffect, useRef, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Image,
  ActivityIndicator,
  DeviceEventEmitter,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import Toast from 'react-native-toast-message';
import {connect} from 'react-redux';
import {PhoenixMessageHandler} from '../utils/tools';
import * as Constants from '../utils/Constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Spinner from 'react-native-spinkit';
import {Blur_Modal_New} from '../Common';
import {
  AddRFUser,
  GetTokenAPI,
  GetNewPackerId,
  PingAPI,
} from '../utils/PhoenixServer';
import {addActionGroup} from '../Redux/Actions/ActionGroupActions';
import BleProtocol from '../utils/BleProtocol3.js';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
import * as BlueTypes from '../utils/PhoenixTypes';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
let AuthData = [];
const AddPhysicalRemote = props => {
  // console.log('AddPhysicalRemote grp props:', props.route.params);
  const [waitingButton, setWaitingButton] = useState(0);
  const [doneMessageModal, setDoneMessageModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const offset = useRef(0.5);
  const packerId = useRef(0);
  const indexArray = useRef([]);
  const currentButton = useRef(1);
  const currentLegacyState = useRef(0);

  useEffect(() => {
    PingAPI()
      .then(res => {
        addActionGroupOnDevice();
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
        setTimeout(() => {
          props.navigation.pop(1);
        }, 2000);
      });
  }, []);
  const addActionGroupOnDevice = () => {
    if (props.route.params.protocolType == 3) {
      let status = props.route.params.accessTimeObj.is_limited == 0 ? 254 : 255;
      let initialStartDate = new Date(
        props.route.params.accessTimeObj.from_date,
      );

      let fromMinutes = initialStartDate.getMinutes();
      let fromHours = initialStartDate.getHours();
      let fromDay = initialStartDate.getDate();
      let fromMonth = initialStartDate.getMonth() + 1;
      let fromYear = initialStartDate.getFullYear();

      let startYear = Utils.unsignedIntegerToByteArrayWithoutReverse(
        fromYear,
        2,
      );
      let fromDatePacket = new Uint8Array([
        0,
        fromMinutes,
        fromHours,
        fromDay,
        fromMonth,
        ...startYear,
      ]);
      // console.log('fromDatePacket:', fromDatePacket);
      let initialEndDate = new Date(props.route.params.accessTimeObj.to_date);
      let toMinutes = initialEndDate.getMinutes();
      let toHours = initialEndDate.getHours();
      let toDay = initialEndDate.getDate();
      let toMonth = initialEndDate.getMonth() + 1;
      let toYear = initialEndDate.getFullYear();

      let endYear = Utils.unsignedIntegerToByteArrayWithoutReverse(toYear, 2);
      let toDatePacket = new Uint8Array([
        0,
        toMinutes,
        toHours,
        toDay,
        toMonth,
        ...endYear,
      ]);
      // console.log('toDatePacket:', toDatePacket);
      let initialFromTime = props.route.params.accessTimeObj.from_day_time;
      let startMinutes = initialFromTime % 60;
      let startHours = Math.floor(initialFromTime / 60);
      let fromTime = new Uint8Array([startMinutes, startHours]);
      // console.log('fromTime:', fromTime);
      let initialToTime = props.route.params.accessTimeObj.to_day_time;
      let endMinutes = initialToTime % 60;
      let endHours = Math.floor(initialToTime / 60);
      let toTime = new Uint8Array([endMinutes, endHours]);
      // console.log('toTime:', toTime);
      let weekDays = 0;
      for (let i of props.route.params.accessTimeObj.week_days) {
        // console.log('selected day:', i);
        weekDays = weekDays | (1 << (i - 1));
      }
      let userId = Utils.unsignedIntegerToByteArrayWithoutReverse(1, 3);
      let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        props.route.params.localId,
        2,
      );
      AuthData = [];
      AuthData = [
        1, //client type
        ...userId, //user id (dont care)
        2, //access role
        ...localId, // localId
        status, // status(isEnable, isConfirm)
        props.route.params.remoteAccess,
        ...fromDatePacket,
        ...toDatePacket,
        ...fromTime,
        ...toTime,
        weekDays,
      ];
      // console.log('auth data:', AuthData);
      let authId = props.legacyUserId;
      // console.log('auth id:', authId);
      let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
        BlueTypes.COMMAND_ID.ADD_PERIPH_USER,
        2,
      );
      // console.log('payload:', payload);
      // console.log('props.devicesArray:', props.devicesArray);
      const idx = props.devicesArray
        .map(item => item.deviceId)
        .indexOf(props.route.params.deviceId);
      // console.log('index', idx);
      // console.log('redux item', props.devicesArray[idx]);
      // console.log('actionGrpForDevice:', AuthData);
      // console.log('total btn:', props.route.params.totalButtonArray.length);
      let extraPayload = new Uint8Array([
        props.route.params.totalButtonArray.length, //1,2,3,4 steps(total buttons)
        ...AuthData,
      ]);
      // console.log('extraPayload:', extraPayload);
      let goForward = DeviceEventEmitter.addListener('goForward', updateUI);
      bleProtocol
        .phoenixDoTheJob(
          props.devicesArray[idx].peripheral,
          props.devicesArray[idx].sharedKey,
          BlueTypes.MESSAGE_TYPE.PLAINDATA,
          authId,
          BlueTypes.COMMAND_ID.REQUESTDATA,
          payload,
          extraPayload,
          BlueTypes.PROCEDURE_ID.NONE,
          null,
          null,
        )
        .then(res => {
          goForward.remove();
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          // console.log('ble main res:', res.localId, res.indexArray);
          MessageHandler.MessageCreator(res.status, props.language)
            .then(messageObj => {
              if (messageObj.status) {
                packerId.current = res.packerId;
                indexArray.current = res.indexArray;
                createServerPacket();
              } else {
                Toast.show({
                  type: messageObj.type,
                  text1: messageObj.message,
                  props: {
                    rtl: !props.language ? true : false,
                    font: props.language,
                  },
                });
                setTimeout(() => {
                  props.navigation.pop(1);
                }, 3000);
              }
            })
            .catch(error => {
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
              }, 3000);
            });
          // if (res.status == BlueTypes.STATUS_CODE.CONFIRMRFUSER) {
          //   packerId.current = res.packerId;
          //   indexArray.current = res.indexArray;
          //   createServerPacket();
          // } else if (res.status == BlueTypes.STATUS_CODE.ADDED_BEFORE) {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].addedBefore);
          // } else if (res.status == BlueTypes.STATUS_CODE.NO_SPACE) {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].noSpace);
          // } else if (res.status == BlueTypes.STATUS_CODE.TIMEOUT) {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].timeoutError);
          // } else {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].somethingWrong);
          // }
        })
        .catch(error => {
          goForward.remove();
          // console.log('ble main err222222:', err);
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          phoenixMsgHandler(Constants.ERRORS[props.language].somethingWrong);
        });
    } else {
      // console.log('oomadi baraye legacy');
      getRemoteIds();
    }
  };
  const phoenixMsgHandler = txt => {
    Toast.show({
      type: 'HoomError',
      text1: txt,
      props: {
        rtl: props.language == 0 ? true : false,
        font: props.language,
      },
    });
    setTimeout(() => {
      props.navigation.pop(1);
    }, 3000);
  };
  const getRemoteIds = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetNewPackerId(token, props.route.params.actionGrpId)
      .then(response => {
        // console.log(
        //   'response add action group:',
        //   response.data.available_remote_ids,
        // );
        if (response.statusCode == '200') {
          addRemoteKeysOnLegacyDevices(response.data.available_remote_ids)
            .then(resp => {
              // console.log('resp in return:', resp);
              createServerPacket();
            })
            .catch(err => {
              // console.log('err in rejected err:', err);
              if (
                err == LegacyBleTypes.DEVICE_RESPS.Timeout ||
                err == LegacyBleTypes.RESP_TYPES.Timeout
              ) {
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].timeoutError,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              } else {
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].errorInCommunication,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }
              setTimeout(() => {
                props.navigation.pop(1);
              }, 2000);
            });
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getRemoteIds(response.data.access_token);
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
        }
      })
      .catch(error => {
        // console.log('err in qr match:', error);
      });
  };
  const updateUI = event => {
    // console.log('go forward:', event);
    if (event) {
      // console.log('event recieved:', event);
      setWaitingButton(event);
    }
  };
  const addRemoteKeysOnLegacyDevices = arrayRemoteIds => {
    let phAddresses = [];
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    const idx1 = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(props.route.params.actionGrpId);
    let byteArrayPassword = new B64().base64ToByteArray(
      props.devicesArray[idx].sharedKey,
    );
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);
    // this.remoteManager
    //   .getNewIds(this.totalButton)
    //   .then(remoteIds => {
    let remoteIds = arrayRemoteIds;
    // console.log('generated remote id: %', remoteIds);
    let timeout = false;
    let recursiveAddRemote = (current, ...args) => {
      return new Promise((resolve, reject) => {
        if (args.length > 0) {
          resolve = args[0];
          reject = args[1];
        }
        let virtualCommand =
          props.actionGroupArray[idx1].actions[current].actionType == 8
            ? LegacyBleTypes.BLE_COMMANDS.RelayFunction
            : LegacyBleTypes.BLE_COMMANDS.RemoteSend;
        let option =
          props.actionGroupArray[idx1].actions[current].actionCommandIdx;
        bleProtocol
          .doTheJobPro(
            null,
            null,
            {
              timeout: 11 * 1000,
            },
            props.devicesArray[idx].peripheral,
            byteArrayPassword,
            byteArrayUId,
            LegacyBleTypes.BLE_COMMANDS.VirtualKeyCopy,
            [0x00],
            Utils.unsignedIntegerToByteArray(remoteIds[current], 3),
            virtualCommand,
            [option],
          )
          .then(res => {
            // pressKeyNumber = 0.5 + current;
            return bleProtocol.bleSendCommand.listen({
              callback: res => {
                // debug_text("just listen for fuck's sakes!");
                if (
                  !res ||
                  res.length < 2 ||
                  !res[1] ||
                  typeof res[1] != 'object' ||
                  !res[1].hasOwnProperty('value')
                ) {
                  return 'BAD INPUT';
                }
                let value = res[1].value;
                let byteArray = new B64().base64ToByteArray(value);
                // console.log('byteArray[0]:', byteArray[0]);
                if (byteArray[0] < 0xe9) {
                  // console.log('byteArray[0]', byteArray[0]);
                  phAddresses.push(byteArray[0]);
                  currentLegacyState.current += 1;
                  currentButton.current += 1;
                  setWaitingButton(prevValue => prevValue + 0.5);
                } else if (
                  byteArray[0] == LegacyBleTypes.DEVICE_RESPS.Timeout
                ) {
                  // console.log('timeout shod!');
                  timeout = true;
                } else if (
                  byteArray[0] == LegacyBleTypes.DEVICE_RESPS.AddedBefore
                ) {
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].addedBefore,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                } else {
                  Toast.show({
                    type: 'HoomError',
                    text1:
                      Constants.ERRORS[props.language].errorInCommunication,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                }
              },
              timeout: 20 * 1000,
              resolver: () => {
                // debug_text('monitor was set!!');
                let pressedKey = 0.5 + currentButton.current - 1;
                setWaitingButton(pressedKey);
              },
              listenerCnt: 1,
            });
          })
          .then(res => {
            // console.log('state(%), response(%)', res);
            // console.log('timeout in res:', timeout);
            // debug_text(
            //   'totalButton:%, curButton:%',
            //   this.curButton,
            //   this.totalButton,
            // );
            if (timeout) {
              return reject(LegacyBleTypes.DEVICE_RESPS.Timeout);
            }
            if (
              currentButton.current > props.route.params.totalButtonArray.length
            ) {
              bleProtocol
                .doTheJobPro(
                  null,
                  null,
                  {
                    timeout: 9 * 1000,
                  },
                  props.devicesArray[idx].peripheral,
                  byteArrayPassword,
                  byteArrayUId,
                  LegacyBleTypes.BLE_COMMANDS.VirtualKeyDone,
                )
                .then(res => {
                  // console.log('res:', res);
                  if (res == LegacyBleTypes.DEVICE_RESPS.RemoteCopied) {
                    bleProtocol.disconnect();
                    packerId.current = remoteIds;
                    indexArray.current = phAddresses;
                    return resolve(res);
                  }
                })
                .catch(err => {
                  // console.log('err:', err);
                  // this.moduleManager.hide('waiting');
                  bleProtocol.disconnect();
                  if (
                    err == LegacyBleTypes.DEVICE_RESPS.Timeout ||
                    err == LegacyBleTypes.RESP_TYPES.Timeout
                  ) {
                    Toast.show({
                      type: 'HoomError',
                      text1: Constants.ERRORS[props.language].timeoutError,
                      props: {
                        rtl: props.language == 0 ? true : false,
                        font: props.language,
                      },
                    });
                  } else {
                    Toast.show({
                      type: 'HoomError',
                      text1:
                        Constants.ERRORS[props.language].errorInCommunication,
                      props: {
                        rtl: props.language == 0 ? true : false,
                        font: props.language,
                      },
                    });
                  }
                  let timer = setTimeout(() => {
                    clearTimeout(timer);
                    props.navigation.pop(1);
                  }, 2000);
                });
              // return resolve(LegacyBleTypes.DEVICE_RESPS.OK);
            } else {
              return recursiveAddRemote(
                currentLegacyState.current,
                resolve,
                reject,
              );
            }
          })
          .catch(err => {
            return reject(err);
          });
      });
    };
    return recursiveAddRemote(0);
  };
  const createServerPacket = () => {
    setCreateLoading(true);
    addRFUserAPICall();
  };
  const addRFUserAPICall = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('indexes:', indexArray.current);
    AddRFUser(
      token,
      props.route.params.actionGrpId,
      packerId.current,
      1,
      props.route.params.protocolType == 3
        ? Array.from(indexArray.current)
        : indexArray.current,
      props.route.params.remoteName,
      props.route.params.accessTimeObj,
      props.route.params.protocolType,
    )
      .then(response => {
        // console.log('response add action group:', response);
        if (response.statusCode == '200') {
          // addActionGroup(null, iterate + 1);
          // console.log('action group:', response.data.actions);
          let timer = setTimeout(() => {
            clearTimeout(timer);
            setDoneMessageModal(true);
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                addRFUserAPICall(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              let timer = setTimeout(() => {
                clearTimeout(timer);
                props.navigation.pop(1);
              }, 2000);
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
          let timer = setTimeout(() => {
            clearTimeout(timer);
            props.navigation.pop(1);
          }, 2000);
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        let timer = setTimeout(() => {
          clearTimeout(timer);
          props.navigation.pop(1);
        }, 2000);
        // console.log('err in qr match:', error);
      });
  };
  const doneMessage = () => {
    return (
      <Blur_Modal_New
        visible={createLoading}
        onClcoseClick={() => {
          setCreateLoading(false);
        }}
        iconName={!doneMessageModal ? 'timer-sand' : 'check-bold'}
        iconSize={wp(9)}
        iconColor={
          !doneMessageModal
            ? Types.COLORS.hexDarkBlue
            : Types.COLORS.hexLightGreen
        }
        // innerCircleStyle={
        //   !doneMessageModal
        //     ? Types.COLORS.hexDarkBlue
        //     : Types.COLORS.hexLightGreen
        // }
        content={
          !doneMessageModal ? (
            <View style={styles.contentWrapper}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].deviceActivationLoading}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : (
            <View style={styles.contentWrapper}>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexLightGreen,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].keyAdded}
              </Text>
              <Text
                style={[
                  styles.modalHeaderTxtStyle,
                  {
                    color: Types.COLORS.hexLightGreen,
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].remoteAddedSucc}
              </Text>
            </View>
          )
        }
      />
    );
  };
  useEffect(() => {
    let timer;
    if (doneMessageModal) {
      timer = setTimeout(() => {
        goToHome();
      }, 3000);
    }
    return () => {
      clearTimeout(timer);
    };
  }, [doneMessageModal]);
  const goToHome = () => {
    setCreateLoading(false);
    setDoneMessageModal(false);
    // if (props.route.params.protocolType == 3) {
    //   props.navigation.pop(3);
    // } else {
    props.navigation.pop(1);
    // }
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text
          style={[
            styles.headerTxtStyle,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].addRemoteText}
        </Text>
        <Image
          source={
            Constants.IMAGES.remoteImages[props.route.params.remoteType - 1]
          }
          resizeMode={'contain'}
          style={styles.imgStyle}
        />
      </View>
      <View style={styles.bottomPageContainer}>
        {props.route.params.totalButtonArray.map(data => {
          return (
            <View key={Math.random()} style={styles.currentBtnContainer}>
              {waitingButton === data - offset.current ? (
                <View
                  style={[
                    styles.waitingBtnContainer,
                    {
                      flexDirection:
                        props.language == 0 ? 'row-reverse' : 'row',
                    },
                  ]}>
                  <Text
                    style={[
                      styles.waitingBtnTxt,
                      {
                        fontFamily: Types.FONTS[props.language],
                      },
                    ]}>
                    {
                      Constants.TXTS[props.language].waitingForCurBut[
                        waitingButton + 0.5
                      ]
                    }
                  </Text>
                  <View style={styles.spinnerContainer}>
                    <Spinner
                      isVisible={true}
                      size={wp(6)}
                      type={'Circle'}
                      color={Types.COLORS.hexDarkBlue}
                    />
                  </View>
                </View>
              ) : waitingButton < data - offset.current ? (
                <Text
                  style={[
                    styles.firstTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].currentButton[data]}
                </Text>
              ) : (
                <View
                  style={[
                    styles.doneBtnContainer,
                    {
                      flexDirection:
                        props.language == 0 ? 'row-reverse' : 'row',
                    },
                  ]}>
                  <Text
                    style={{
                      fontFamily: Types.FONTS[props.language],
                      fontSize: props.language == 0 ? wp(3.4) : wp(3.4),
                      color: Types.COLORS.hexWhite2,
                    }}>
                    {Constants.TXTS[props.language].savedCurrentButton[data]}
                  </Text>
                  <View style={styles.checkContainer}>
                    <Icon
                      name={'check-circle-outline'}
                      color={'#fff'}
                      size={wp(7)}
                    />
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>
      {doneMessage()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {devicesArray} = state.DeviceReducer;
  const {actionGroupArray} = state.ActionGroupReducer;
  const {accessToken, refreshToken, publicKey, legacyUserId} =
    state.ProfileReducer;
  return {
    theme,
    language,
    accessToken,
    refreshToken,
    publicKey,
    legacyUserId,
    devicesArray,
    actionGroupArray,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  addActionGroup,
};
export default connect(mapStateToProps, mapDispatchToProps)(AddPhysicalRemote);
const styles = StyleSheet.create({
  bottomPageContainer: {
    alignItems: 'center',
    height: wp(80),
    justifyContent: 'flex-start',
    width: wp(90),
  },
  checkContainer: {
    alignContent: 'center',
    height: '80%',
    justifyContent: 'center',
    width: wp(10),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  contentWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  currentBtnContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexLightGrey,
    borderRadius: wp(4),
    borderWidth: 1.5,
    elevation: wp(1),
    height: wp(15),
    justifyContent: 'center',
    marginBottom: wp(3),
    width: '100%',
  },
  doneBtnContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(3.9),
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(2),
    width: '100%',
  },
  firstTxtStyle: {
    color: Types.COLORS.hexgrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  headerContainer: {
    alignItems: 'center',
    height: wp(90),
    justifyContent: 'space-around',
    marginVertical: wp(5),
    width: wp(90),
  },
  headerTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.4),
    textAlign: 'center',
  },
  imgStyle: {
    alignItems: 'center',
    height: wp(33),
    justifyContent: 'center',
    width: wp(33),
  },
  modalHeaderTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
  },
  spinnerContainer: {
    alignContent: 'center',
    height: '80%',
    justifyContent: 'center',
    width: wp(12),
  },
  waitingBtnContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3.9),
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(2),
    width: '100%',
  },
  waitingBtnTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
});
