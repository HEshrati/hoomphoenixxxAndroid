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
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Spinner from 'react-native-spinkit';
import {PhoenixMessageHandler} from '../utils/tools';
import {Blur_Modal_New, Input, NeuMorphButton} from '../Common';
import {CommonActions} from '@react-navigation/native';
import {AddActionGroup, GetTokenAPI, PingAPI} from '../utils/PhoenixServer';
import {addActionGroup} from '../Redux/Actions/ActionGroupActions';
import Toast from 'react-native-toast-message';
import BleProtocol from '../utils/BleProtocol3.js';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
import * as BlueTypes from '../utils/PhoenixTypes';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
let secondIndices = new Array(4).fill(-1);
let actionGrpForServer = [];
let actionGrpForDevice = [];
const SetupRemoteActionGroup = props => {
  // console.log('setup remote action grp props:', props.route.params);
  const [waitingButton, setWaitingButton] = useState(0);
  const [doneMessageModal, setDoneMessageModal] = useState(0);
  const [actionGrpName, setActionGrpName] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const offset = useRef(0.5);
  const localId = useRef(0);
  const indexArray = useRef([]);
  const currentButton = useRef(1);
  useEffect(() => {
    PingAPI()
      .then(res => {
        setCreateLoading(true);
        // addActionGroupOnDevice();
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
        setTimeout(() => {
          props.navigation.pop();
        }, 2000);
      });
  }, []);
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
  const addActionGroupOnDevice = () => {
    setCreateLoading(false);
    if (props.route.params.protocolType == 3) {
      actionGrpForDevice = [];
      actionGrpForDevice = [
        2, //action type
        0, // index(remote memory place) (dont care value)
        1, //remote timer
      ];
      let authId = props.legacyUserId;
      // console.log('auth id:', authId);
      let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
        BlueTypes.COMMAND_ID.ADDACTIONGROUP,
        2,
      );
      // console.log('payload:', payload);
      // console.log('props.devicesArray:', props.devicesArray);
      const idx = props.devicesArray
        .map(item => item.deviceId)
        .indexOf(props.route.params.deviceId);
      // console.log('index', idx);
      // console.log('redux item', props.devicesArray[idx]);
      // console.log('actionGrpForDevice:', actionGrpForDevice);
      // console.log('total btn:', props.route.params.totalButtonArray.length);
      let extraPayload = new Uint8Array([
        props.route.params.totalButtonArray.length, //1,2,3,4 steps(total buttons)
        ...actionGrpForDevice,
      ]);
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
          // console.log('ble main res:', res);
          goForward.remove();
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          MessageHandler.MessageCreator(res.status, props.language)
            .then(messageObj => {
              if (messageObj.status) {
                localId.current = res.localId;
                indexArray.current = res.indexArray;
                setCreateLoading(true);
                setDoneMessageModal(1);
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
          // if (res.status == BlueTypes.STATUS_CODE.CONFIRMRF) {
          //   localId.current = res.localId;
          //   indexArray.current = res.indexArray;
          //   setCreateLoading(true);
          //   setDoneMessageModal(1);
          //   createServerPacket();
          //   // setCreateLoading(true);
          //   // createServerPacket();
          // } else if (res.status == BlueTypes.STATUS_CODE.ADDED_BEFORE) {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].addedBefore);
          // } else if (res.status == BlueTypes.STATUS_CODE.NO_SPACE) {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].noSpace);
          // } else if (res.status == BlueTypes.STATUS_CODE.TIMEOUT) {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].timeoutError);
          // } else if (BlueTypes.STATUS_CODE.INVALID_SHARED_KEY == res.status) {
          //   phoenixMsgHandler(
          //     Constants.ERRORS[props.language].invalidSharedKeyAfterAddDevice,
          //   );
          // } else {
          //   phoenixMsgHandler(Constants.ERRORS[props.language].somethingWrong);
          // }
        })
        .catch(error => {
          goForward.remove();
          bleProtocol.disconnect(() => {
            // console.log('disconnected!');
          });
          // console.log('ble main err222222:', err);
          phoenixMsgHandler(Constants.ERRORS[props.language].somethingWrong);
        });
    } else {
      // console.log('oomadi baraye legacy');
      addRemoteKeysOnLegacyDevices();
      // addActionGroupOnServer(null, 0);
    }
  };
  const updateUI = event => {
    // console.log('go forward:', event);
    if (event) {
      // console.log('event recieved:', event);
      setWaitingButton(event);
    }
  };
  const addRemoteKeysOnLegacyDevices = () => {
    let timeout = false;
    let recursiveAddingRemote = (...args) => {
      return new Promise((resolve, reject) => {
        if (args.length > 0) {
          resolve = args[0];
          reject = args[1];
        }
        return bleProtocol.bleSendCommand
          .listen({
            callback: res => {
              // console.log("just listen for fuck's sakes!");
              /* new NestedPrinter().print(res); */
              let value = res[1].value;
              let byteArray = new B64().base64ToByteArray(value);
              // console.log('recieved value: %', byteArray[0]);
              if (byteArray[0] < 0xe9) {
                secondIndices.push(byteArray[0]);
                secondIndices = secondIndices.slice(1);
                currentButton.current += 1;
                setWaitingButton(prevValue => prevValue + 0.5);
                // console.log('pressed key number: %', waitingButton);
              } else if (byteArray[0] == LegacyBleTypes.DEVICE_RESPS.Timeout) {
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
                // this.moduleManager.show('AddedBefore', 1.5);
              }
            },
            timeout: 15 * 1000,
            listenerCnt: 1,
            resolver: () => {
              // console.log('monitor was set!!');
              let pressedKey = 0.5 + currentButton.current - 1;
              setWaitingButton(pressedKey);
            },
          })
          .then(res => {
            // console.log('state(%), response(%)', res);
            // console.log(
            //   'totalButton:%, curButton:%',
            //   currentButton.current,
            //   props.route.params.totalButtonArray.length,
            // );
            if (timeout) {
              return reject(LegacyBleTypes.RESP_TYPES.Timeout);
            }
            if (
              currentButton.current > props.route.params.totalButtonArray.length
            ) {
              return resolve(LegacyBleTypes.DEVICE_RESPS.OK);
            } else {
              return recursiveAddingRemote(resolve, reject);
            }
          })
          .catch(err => {
            return reject(err);
          });
      });
    };
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    // console.log('devices arr~~~~~~~:', props.devicesArray);
    let byteArrayPassword = new B64().base64ToByteArray(
      props.devicesArray[idx].sharedKey,
    );
    // console.log('shared key:', props.devicesArray[idx].sharedKey);
    // console.log('byte array pass:', byteArrayPassword);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);
    bleProtocol
      .doTheJobPro(
        null,
        null,
        {
          listenCount: 0,
          timeout: 8 * 1000,
        },
        props.devicesArray[idx].peripheral,
        byteArrayPassword,
        byteArrayUId,
        LegacyBleTypes.BLE_COMMANDS.RemoteCopy,
      )
      .then(res => {
        // console.log('total size : %', res);
        return recursiveAddingRemote();
      })
      .then(res => {
        while (secondIndices[0] == -1) {
          secondIndices.push(-1);
          secondIndices = secondIndices.slice(1);
        }
        // console.log('recursion ended');
        if (res == LegacyBleTypes.DEVICE_RESPS.OK) {
          // console.log('response OK and second indices is:', secondIndices);
          // bleProtocol.disconnect(() => {
          //   console.log('disconnected!');
          // });
          // setCreateLoading(true);
          setCreateLoading(true);
          setDoneMessageModal(1);
          createServerPacket();
          // createServerPacket();
        } else {
          throw res;
        }
      })
      .catch(err => {
        // console.log('error occured in --> %', err);
        if (err == LegacyBleTypes.RESP_TYPES.Timeout) {
          if (!props.devicesArray[idx].sharedKey) {
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].invalidSharedKey,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          } else {
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].timeoutError,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          }
          // this.moduleManager.show('Timeout', 2.5);
        } else {
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].errorInCommunication,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          // this.moduleManager.show('BleError', 2.5);
        }
        bleProtocol.disconnect(_ => {});
        setTimeout(() => {
          props.navigation.pop(1);
        }, 2000);
        // setTimeout(() => {
        //   this.getBack();
        // }, 2 * 1000);
      });
  };
  const createServerPacket = () => {
    if (props.route.params.protocolType == 3) {
      actionGrpForServer = [];
      for (let i of indexArray.current) {
        actionGrpForServer.push({
          action_type_id: 2,
          action_cmd_index_byte: i,
          action_cmd_time_byte: 1,
        });
      }
      // console.log('actiongroups created:', actionGrpForServer);
      addActionGroupOnServer(null, 0);
    } else {
      actionGrpForServer = [];
      // console.log('actiongroups created:', actionGrpForServer);
      // console.log('second indices:', secondIndices);
      for (let i of secondIndices) {
        if (i != -1) {
          actionGrpForServer.push({
            action_type_id: 1,
            action_cmd_index_byte: i,
            action_cmd_time_byte: 1,
          });
        }
      }
      // console.log('actiongroups created:', actionGrpForServer);
      addActionGroupOnServer(null, 0);
    }
  };
  const addActionGroupOnServer = (newAccessToken, iterate) => {
    let arrLen = actionGrpForServer.length;
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let byteArrayPassword = new B64().base64ToByteArray(
      props.devicesArray[idx].sharedKey,
    );
    // console.log('devices arr:', props.devicesArray);
    // console.log('shared key:', props.devicesArray[idx].sharedKey);
    // console.log('byte array pass:', byteArrayPassword);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);
    if (iterate < arrLen) {
      // let tmpArr = [];
      // for (let i in props.route.params.actionGrpForServer[iterate]) {
      //   console.log('i:', props.route.params.actionGrpForServer[iterate][i]);
      //   tmpArr.push(props.route.params.actionGrpForServer[iterate][i]);
      //   // tmpArr.push({
      //   //   action_type_id: 0,
      //   //   action_cmd_index_byte: props.route.params.array[iterate][i],
      //   // });
      // }
      // console.log('actionGrpForServer:', actionGrpForServer);
      // console.log('total:', props.route.params.totalButtonArray.length - 1);
      AddActionGroup(
        token,
        props.route.params.deviceId,
        props.route.params.zoneId,
        actionGrpName,
        props.publicKey,
        localId.current,
        props.route.params.totalButtonArray.length - 1,
        actionGrpForServer,
      )
        .then(response => {
          // console.log('response add action group:', response);
          if (response.statusCode == '200') {
            // addActionGroup(null, iterate + 1);
            // console.log('action group:', response.data.actions);
            if (props.route.params.protocolType == 2) {
              // console.log('boro done bede');
              bleProtocol
                .doTheJobPro(
                  null,
                  null,
                  {
                    timeout: 15 * 1000,
                  },
                  props.devicesArray[idx].peripheral,
                  byteArrayPassword,
                  byteArrayUId,
                  LegacyBleTypes.BLE_COMMANDS.RemoteCopyDone,
                )
                .then(res => {
                  // console.log('state(%), response(%)', res);
                  bleProtocol.disconnect(_ => {});
                })
                .catch(error => {
                  bleProtocol.disconnect(_ => {});
                  // console.log('error occured in % --> % trying again...', err);
                });
            }
            let createdActions = [];
            for (let i of response.data.actions) {
              createdActions.push({
                actionType: i.action_type_id,
                actionTimer: i.action_cmd_time_byte,
                actionCommandIdx: i.action_cmd_index_byte,
                actionImgActive: i.custom_icon.icon_image,
              });
            }
            // console.log('redux actions:', createdActions);
            let actionGrpObj = {
              actionGroupId: response.data.action_group_id,
              actionGroupName: response.data.action_group_name,
              zoneId: props.route.params.zoneId,
              deviceId: props.route.params.deviceId,
              actions: createdActions,
              localId: localId.current,
              UITypeId: props.route.params.totalButtonArray.length - 1,
              inviteToken: '',
              nonce: '',
              ownerId: '',
              isAuth: true,
              sessionEnable: true,
              isLimited: false,
              remainingTime: {},
              protocolType: props.route.params.protocolType,
              timezoneOffset: 0,
              remoteAccess: true,
              triggerActionOption: 0,
              updatable: false,
              paymentStatusId: 1,
            };
            props.addActionGroup(actionGrpObj);
            let timer = setTimeout(() => {
              clearTimeout(timer);
              setDoneMessageModal(2);
            }, 1000);
          } else if (response.statusCode == '401') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                // console.log('response in get token', response);
                // loadingModuleRef.current.makeInvisible();
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  addActionGroup(response.data.access_token, 0);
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
            setCreateLoading(false);
            setDoneMessageModal(0);
          }
        })
        .catch(error => {
          // console.log('err in qr match:', error);
        });
    } else {
      setCreateLoading(false);
      setDoneMessageModal(0);
    }
  };
  const doneMessage = () => {
    return (
      <Blur_Modal_New
        visible={createLoading}
        onClcoseClick={() => {
          setCreateLoading(false);
        }}
        iconName={
          doneMessageModal == 0
            ? 'rename-box'
            : doneMessageModal == 1
            ? 'timer-sand'
            : 'check-bold'
        }
        iconSize={wp(9)}
        iconColor={
          doneMessageModal == 2
            ? Types.COLORS.hexLightGreen
            : Types.COLORS.hexDarkBlue
        }
        // innerCircleStyle={
        //   !doneMessageModal
        //     ? Types.COLORS.hexDarkBlue
        //     : Types.COLORS.hexLightGreen
        // }
        content={
          doneMessageModal == 0 ? (
            <View style={styles.activationModal}>
              <View style={styles.activationContainer}>
                <View style={styles.activationTopWrapper}>
                  <Text
                    style={[
                      styles.headerTxt,
                      {
                        fontFamily: Types.FONTS[props.language],
                      },
                    ]}>
                    {Constants.TXTS[props.language].setNameForActionGrp}
                  </Text>
                  <Input
                    autoComplete={'name-family'}
                    rtl={props.language == 0 ? true : false}
                    canvaStyle={{width: wp(65), height: wp(18)}}
                    style={{
                      // alignSelf: 'center',
                      width: wp(65),
                      // marginBottom: wp(5),
                      height: wp(18),
                    }}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    textInputStyle={{fontSize: wp(3.5)}}
                    editableInput={true}
                    txtFocus={true}
                    placeholderTextColor={Types.COLORS.hexLightGrey}
                    placeholder={Constants.TXTS[props.language].home}
                    keyboardType={'default'}
                    font={Types.FONTS[props.language]}
                    returnKeyType="done"
                    selectionColor={Types.COLORS.hexDarkBlue}
                    onChangeText={name => {
                      setActionGrpName(name);
                    }}
                    value={actionGrpName}
                    // iconName="edit-3"
                    // iconSize={wp(7)}
                    // iconColor={Types.COLORS.hexDarkGreen}
                  />
                </View>
                <View style={styles.tabFotter}>
                  <NeuMorphButton
                    gradientArray={[
                      Types.COLORS.hexLightGreenGradient3,
                      Types.COLORS.hexLightGreenGradient4,
                    ]}
                    innerStyle={{
                      width: wp(38),
                      height: wp(16),
                      marginBottom: wp(3),
                      // alignSelf: 'center',
                      backgroundColor: Types.COLORS.hexWhite,
                    }}
                    onPress={() => {
                      if (actionGrpName) {
                        addActionGroupOnDevice();
                      }
                    }}
                    text={Constants.TXTS[props.language].confirm}
                    text2={''}
                    customTxtStyle={{
                      // color: Types.COLORS.black,
                      size: wp(4),
                      x: wp(9),
                      y: wp(6),
                    }}
                    itemSelected={true}
                    // textstyle={{
                    //   fontSize: wp(4),
                    //   color: Types.COLORS.hexWhite2,
                    //   paddingBottom: wp(2),
                    //   fontFamily: Types.FONTS[props.language],
                    // }}
                    // buttonText={Constants.TXTS[props.language].confirm}
                  />
                  {/* <Pressable
                    onPress={() => {
                      if (actionGrpName) {
                        addActionGroupOnDevice();
                      }
                    }}
                    android_ripple={{
                      color: Types.COLORS.hexLightGreen,
                      foreground: true,
                    }}
                    style={({pressed}) => [styles.appUserBtn]}>
                    <Text
                      style={[
                        styles.addAccessHeader,
                        {
                          fontFamily: Types.FONTS[props.language],
                        },
                      ]}>
                      {Constants.TXTS[props.language].confirm}
                    </Text>
                  </Pressable> */}
                </View>
              </View>
            </View>
          ) : doneMessageModal == 1 ? (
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
                {Constants.TXTS[props.language].actionGrpAdded}
              </Text>
            </View>
          )
        }
      />
    );
  };
  useEffect(() => {
    let timer;
    if (doneMessageModal == 2) {
      timer = setTimeout(() => {
        goToHome();
      }, 3000);
    }
    return () => {
      clearTimeout(timer);
    };
  }, [doneMessageModal]);
  const goToHome = () => {
    props.navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'Main'}],
      }),
    );
    setCreateLoading(false);
    setDoneMessageModal(0);
    props.navigation.navigate('Main');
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
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  addActionGroup,
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(SetupRemoteActionGroup);
const styles = StyleSheet.create({
  activationContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    borderWidth: 1,
    elevation: wp(1.5),
    height: '80%',
    justifyContent: 'space-between',
    overflow: 'hidden',
    width: '80%',
    // backgroundColor: 'red',
  },
  activationModal: {
    alignItems: 'center',
    height: wp(90),
    justifyContent: 'center',
    paddingVertical: wp(5),
    width: wp(90),
  },
  activationTopWrapper: {
    alignItems: 'center',
    height: '70%',
    justifyContent: 'space-around',
    width: '100%',
  },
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
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.7),
    textAlign: 'center',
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
  tabFotter: {
    alignItems: 'center',
    borderBottomLeftRadius: wp(3),
    borderBottomRightRadius: wp(3),
    flexDirection: 'row',
    height: '20%',
    justifyContent: 'flex-end',
    width: '100%',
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
