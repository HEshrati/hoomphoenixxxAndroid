import React, {useState, useEffect, useRef} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {deleteActionGroupWithId} from '../Redux/Actions/ActionGroupActions';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import {
  WeekDays,
  ListButtons,
  Blur_Modal_New,
  AnimatedButton,
  Input,
  NeuMorphButton,
  Waiting_Modal,
} from '../Common';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import IconF from 'react-native-vector-icons/Feather';
import {languageDetector, PhoenixMessageHandler} from '../utils/tools';
import {
  GetActionGroupSettings,
  UpdateActionGroupSettings,
  DeleteActionGroup,
  GetTokenAPI,
  DeleteUser,
  PingAPI,
  RequestForInvitation,
} from '../utils/PhoenixServer';
import moment from 'jalali-moment';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
import Toast from 'react-native-toast-message';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
let actionLen = 1;
let backData = null;
let lanDetector = 0;
let hasUnsavedChanges = false;

const ActionGroupSettings = props => {
  // console.log('action group settings props:', props.route.params);
  const [actionGrpName, setActionGrpName] = useState('');
  const [weekDays, setWeekDays] = useState([]);
  const [remoteAccess, setRemoteAccess] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [uniqueCode, setUniqueCode] = useState('');
  const [mac, setMac] = useState('');
  const [protocol, setProtocol] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerContact, setOwnerContact] = useState('');
  const [invitedBy, setInvitedBy] = useState('');
  const [accessRole, setAccessRole] = useState('');
  const [isLimited, setIslimited] = useState(false);
  const [iconsArray, setIconsArray] = useState([]);
  const [createLoading, setCreateLoading] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [deleteActionGrp, setDeleteActionGrp] = useState(false);
  const [modalMsgState, setModalMsgState] = useState(0);
  const isOwner = useRef();
  const legacyActionGrpType = useRef();
  const [btnIcons, setBtnIcons] = useState([]);
  const tmpBtnIcons = useRef([]);
  const tmpActionGrpName = useRef('');
  const deviceTypeId = useRef();
  const actionGrpCounts = useRef();
  const actionGrpPhysicalAddresses = useRef([]);
  const actionGrpSteps = useRef();
  useEffect(
    () => props.navigation.addListener('beforeRemove', handleBackBtn),
    [props.navigation, hasUnsavedChanges],
  );
  const handleBackBtn = e => {
    if (!hasUnsavedChanges) {
      return;
    }
    e.preventDefault();
    backData = e.data;
    setCreateLoading(true);
    updateActionGroup();
  };
  useEffect(() => {
    const idx = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(props.route.params.actionGrpId);
    actionLen = props.actionGroupArray[idx].actions.length;
    // console.log('action len ~~~~~~~~~~~~ ', actionLen);
    PingAPI()
      .then(res => {
        // console.log('we have ping');
        getActionGrpSettings();
      })
      .catch(_ => {
        // console.log('err in ping:');
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });

    // return () => setUpdated(false);
  }, []);
  // useEffect(() => {
  //   // Use `setOptions` to update the button that we previously specified
  //   // Now the button includes an `onPress` handler to update the count
  //   props.navigation.setOptions({
  //     headerLeft: () => (
  //       <TouchableOpacity
  //         onPress={() => {
  //           backData = true;
  //           setCreateLoading(true);
  //           // setDeleteActionGrp(true);
  //           // setModalMsgState(1);
  //           updateActionGroup();
  //         }}>
  //         <IconF
  //           name="arrow-left-circle"
  //           size={wp(7)}
  //           color={Types.COLORS.hexDarkBlue}
  //           style={{paddingLeft: wp(2)}}
  //         />
  //       </TouchableOpacity>
  //     ),
  //   });
  // }, [props.navigation]);
  const getActionGrpSettings = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetActionGroupSettings(token, props.route.params.actionGrpId)
      .then(response => {
        // console.log('++++++++++:', response);
        if (response.statusCode == '200') {
          lanDetector = languageDetector.isProbablyArabic(
            response.data.settings.action_group_name,
          );
          setActionGrpName(response.data.settings.action_group_name);
          tmpActionGrpName.current = response.data.settings.action_group_name;
          setIconsArray(response.data.settings.available_icons);
          actionGrpCounts.current =
            response.data.settings.device_info.action_group_counts;
          if (response.data.settings.access_time.is_limited) {
            setRemoteAccess(response.data.settings.remote_access);
            setWeekDays(response.data.settings.access_time.week_days);

            setStartDate(
              props.language == 0
                ? moment(
                    response.data.settings.access_time.from_date
                      .substring(
                        0,
                        response.data.settings.access_time.from_date.indexOf(
                          'T',
                        ),
                      )
                      .replace(/-/g, '/'),
                    'YYYY/MM/DD',
                  )
                    .locale('fa')
                    .format('YYYY/MM/DD')
                : response.data.settings.access_time.from_date.substring(
                    0,
                    response.data.settings.access_time.from_date.indexOf('T'),
                  ),
            );
            setEndDate(
              props.language == 0
                ? moment(
                    response.data.settings.access_time.to_date
                      .substring(
                        0,
                        response.data.settings.access_time.to_date.indexOf('T'),
                      )
                      .replace(/-/g, '/'),
                    'YYYY/MM/DD',
                  )
                    .locale('fa')
                    .format('YYYY/MM/DD')
                : response.data.settings.access_time.to_date.substring(
                    0,
                    response.data.settings.access_time.to_date.indexOf('T'),
                  ),
            );
            let fromHour = Math.floor(
              response.data.settings.access_time.from_day_time / 60,
            );
            let fromMinutes =
              response.data.settings.access_time.from_day_time % 60;
            let fromTime = `${fromHour}:${fromMinutes}`;
            setStartTime(fromTime);
            let toHour = Math.floor(
              response.data.settings.access_time.to_day_time / 60,
            );
            let toMinutes = response.data.settings.access_time.to_day_time % 60;
            let toTime = `${toHour}:${toMinutes}`;
            setEndTime(toTime);
          }
          setDeviceModel(
            props.language == 0
              ? response.data.settings.device_info.device_model.model_name.fa
              : response.data.settings.device_info.device_model.model_name.en,
          );
          setUniqueCode(response.data.settings.device_info.unique_qr_code);
          setMac(response.data.settings.device_info.ble_mac);
          setProtocol(
            props.language == 0
              ? response.data.settings.device_info.protocol_type.protocol_title
                  .fa
              : response.data.settings.device_info.protocol_type.protocol_title
                  .en,
          );
          setOwnerName(
            response.data.settings.device_info.owner_info.profile.display_name,
          );
          setOwnerContact(
            response.data.settings.device_info.owner_info.profile
              .phone_number != ''
              ? response.data.settings.device_info.owner_info.profile
                  .phone_number
              : response.data.settings.device_info.owner_info.profile
                  .email_address,
          );
          setInvitedBy(
            response.data.settings.parent_user_info.profile.display_name,
          );
          setAccessRole(
            Constants.TXTS[props.language].roleTxts[
              response.data.settings.user_access_role.user_access_role_id
            ],
          );
          setIslimited(response.data.settings.access_time.is_limited);
          // for (let x of response.data.settings.actions) {
          // btnIcons.push(x.custom_icon);
          // }
          setBtnIcons(response.data.settings.actions);
          deviceTypeId.current =
            response.data.settings.device_info.device_model.device_type_id;

          // console.log(
          //   'model:',
          //   response.data.settings.device_info.device_model,
          // );
          tmpBtnIcons.current = response.data.settings.actions;
          isOwner.current =
            response.data.settings.user_access_role.user_access_role_id;

          legacyActionGrpType.current =
            response.data.settings.actions[0].action_type_id;

          actionGrpPhysicalAddresses.current =
            response.data.settings.action_cmd_indexes;
          // console.log(
          //   'response.data.settings.steps:',
          //   response.data.settings.steps,
          // );
          actionGrpSteps.current = response.data.settings.steps;
          setUpdated(true);
          // console.log('custom icons~~~~~~~~~~~~', btnIcons);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getActionGrpSettings(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in refresh token:', error);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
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
        // console.log('err in get action grp setting:', error);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const setCustomBtnIcon = (item, index) => {
    // console.log('selected item: ', item);
    // console.log('index: ', index);
    // console.log('action before: ', btnIcons);
    let tmpArray = [...btnIcons];
    tmpArray[index].custom_icon = item;
    tmpBtnIcons.current = tmpArray;
    setBtnIcons(tmpArray);
    hasUnsavedChanges = true;
    // console.log('action after: ', btnIcons);
  };
  // useEffect(() => {
  //   const backHandler = BackHandler.addEventListener(
  //     'hardwareBackPress',
  //     _handleBackButtonOnClick,
  //   );

  //   return () => backHandler.remove();
  // }, []);
  // const _handleBackButtonOnClick = () => {
  //   backData = false;
  //   setCreateLoading(true);
  //   // setDeleteActionGrp(true);
  //   // setModalMsgState(1);
  //   updateActionGroup();
  // };
  const updateActionGroup = newAccessToken => {
    // console.log('btnIcons', tmpBtnIcons.current);
    // console.log('actionGrpName', tmpActionGrpName.current);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    UpdateActionGroupSettings(
      token,
      props.route.params.actionGrpId,
      tmpActionGrpName.current,
      tmpBtnIcons.current,
    )
      .then(response => {
        // console.log('update action group server:', response);
        if (response.statusCode == '200') {
          setModalMsgState(2);
          setTimeout(() => {
            setUpdated(false);
            setCreateLoading(false);
            // setDeleteActionGrp(false);
            // setModalMsgState(0);
            hasUnsavedChanges = false;
            props.navigation.dispatch(backData.action);
            // if (backData) props.navigation.goBack();
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                updateActionGroup(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in refresh token:', err);
              setCreateLoading(false);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            });
        } else {
          setModalMsgState(4);
          setTimeout(() => {
            setUpdated(false);
            setCreateLoading(false);
            // setDeleteActionGrp(false);
            // setModalMsgState(0);
            hasUnsavedChanges = false;
            props.navigation.dispatch(backData.action);
            // if (backData) props.navigation.goBack();
          }, 1000);
        }
      })
      .catch(error => {
        // console.log('error in update action grp:', error);
        setCreateLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const deleteActionGrpFromDeviceAndServer = () => {
    setModalMsgState(1);
    if (isOwner.current == 0) {
      if (props.route.params.protocolType == 2) {
        if (legacyActionGrpType.current == 1) {
          deleteLegacyActionGrpFromDevice();
        } else {
          deleteActionGrpFromServer();
        }
      } else if (props.route.params.protocolType == 3) {
        //TODO:
        deletePhoenixActionGroupFromDevice();
      }
    } else {
      if (props.route.params.protocolType == 2) {
        deleteActionGrpFromServer();
      } else {
        removePhoenixUser();
      }
    }
  };
  const removePhoenixUser = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    const actionGrpIdx = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(props.route.params.actionGrpId);

    let localIdRedux = props.actionGroupArray[actionGrpIdx].localId;
    // console.log('idx:', idx);
    let sharedKey = props.devicesArray[idx].sharedKey;
    // console.log('sharedKey:', sharedKey);
    let peripheral = props.devicesArray[idx].peripheral;
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.DELETE_USER,
      2,
    );
    let deletedUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
      props.legacyUserId,
      3,
    );
    let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
      localIdRedux,
      2,
    );
    let extraPayload = new Uint8Array([...localId, ...deletedUserId]);
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        props.legacyUserId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        extraPayload,
        null,
        null,
        null,
      )
      .then(blueResponse => {
        // console.log('phoenix delete user resolved with %', JSON.stringify(res));
        // bleProtocol.disconnect();
        MessageHandler.MessageCreator(blueResponse.status, props.language)
          .then(messageObj => {
            bleProtocol.disconnect();
            if (messageObj.status) {
              removeUserFromServer(null, props.userId);
            } else {
              setModalMsgState(3);
              setTimeout(() => {
                setDeleteActionGrp(false);
                setModalMsgState(0);
              }, 1000);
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
            bleProtocol.disconnect();
            setModalMsgState(3);
            setTimeout(() => {
              setDeleteActionGrp(false);
              setModalMsgState(0);
            }, 1000);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
      })
      .catch(error => {
        // console.log('err in disable user phoneix:', err);
        bleProtocol.disconnect();
        setModalMsgState(3);
        setTimeout(() => {
          setDeleteActionGrp(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const removeUserFromServer = (newAccessToken, ids) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('props.userId:', props.userId);
    DeleteUser(token, props.route.params.actionGrpId, ids)
      .then(response => {
        // console.log('response in get user info:', response);
        if (response.statusCode == '200') {
          setModalMsgState(2);
          props.deleteActionGroupWithId(props.route.params.actionGrpId);
          setTimeout(() => {
            // console.log('maiy????');
            setDeleteActionGrp(false);
            setModalMsgState(0);
            props.navigation.goBack();
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                removeUserFromServer(response.data.access_token, ids);
              }
            })
            .catch(_ => {
              // console.log('err in get token', err);
              setDeleteActionGrp(false);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            });
        } else {
          setDeleteActionGrp(false);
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
        // console.log('err in qr match:', error);
        setDeleteActionGrp(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const deletePhoenixActionGroupFromDevice = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    const actionGrpIdx = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(props.route.params.actionGrpId);

    let localIdRedux = props.actionGroupArray[actionGrpIdx].localId;
    // console.log('idx:', idx);
    let sharedKey = props.devicesArray[idx].sharedKey;
    // console.log('sharedKey:', sharedKey);
    let peripheral = props.devicesArray[idx].peripheral;
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.DELETE_ACTION_GROUP,
      2,
    );
    let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
      localIdRedux,
      2,
    );
    // console.log(
    //   'actionGrpPhysicalAddresses.current',
    //   actionGrpPhysicalAddresses.current,
    // );
    // console.log('actionGrpIndexes byte array:', actionGrpIndexes);
    let extraPayload = new Uint8Array([...localId, actionGrpSteps.current]);
    // console.log('extra payload:', extraPayload);
    bleProtocol
      .phoenixDoTheJob(
        peripheral,
        sharedKey,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        props.legacyUserId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        extraPayload,
        null,
        null,
        null,
      )
      .then(blueResponse => {
        // console.log('phoenix delete action grp access:', blueResponse);
        MessageHandler.MessageCreator(blueResponse.status, props.language)
          .then(messageObj => {
            bleProtocol.disconnect();
            if (messageObj.status) {
              deleteActionGrpFromServer();
            } else {
              // console.log('miay inja!!!');
              setModalMsgState(3);
              setTimeout(() => {
                setDeleteActionGrp(false);
                setModalMsgState(0);
              }, 1000);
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
            // console.log('delete action grp err:', error);
            bleProtocol.disconnect();
            setModalMsgState(3);
            setTimeout(() => {
              setDeleteActionGrp(false);
              setModalMsgState(0);
            }, 1000);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].somethingWrong,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          });
        // bleProtocol.disconnect();
        // if (res.status == PhoenixBleTypes.STATUS_CODE.CONFIRM) {
        //   deleteActionGrpFromServer();
        // } else {
        //   setModalMsgState(3);
        //   setTimeout(() => {
        //     setDeleteActionGrp(false);
        //     setModalMsgState(0);
        //   }, 1000);
        // }
      })
      .catch(error => {
        // console.log('phoneix delete action grp failed:', err);
        bleProtocol.disconnect();
        setModalMsgState(3);
        setTimeout(() => {
          setDeleteActionGrp(false);
          setModalMsgState(0);
        }, 1000);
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
  const deleteLegacyActionGrpFromDevice = () => {
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);

    // console.log('idx:', idx);
    let sharedKey = props.devicesArray[idx].sharedKey;
    // console.log('sharedKey:', sharedKey);
    let peripheral = props.devicesArray[idx].peripheral;
    let passToByteArray = new B64().base64ToByteArray(sharedKey);
    let byteArrayUId = Utils.unsignedIntegerToByteArray(props.legacyUserId, 3);

    let recursiveRemoving = (current, ...args) => {
      return new Promise((resolve, reject) => {
        if (args.length > 0) {
          resolve = args[0];
          reject = args[1];
        }
        // console.log(
        //   'length of the array is: %',
        //   actionGrpPhysicalAddresses.current.length,
        // );
        // console.log('current: %', current);
        // console.log(
        //   ' current >= length ? --> %',
        //   current >= actionGrpPhysicalAddresses.current.length,
        // );
        if (current >= actionGrpPhysicalAddresses.current.length) {
          /* this.bleProtocol.disconnect(); */
          return resolve(LegacyBleTypes.DEVICE_RESPS.OK);
        }
        let byteArrayActionGrp = Utils.unsignedIntegerToByteArray(
          actionGrpPhysicalAddresses.current[current],
          1,
        );
        // console.log('password:', passToByteArray);
        // console.log('owenr id:', byteArrayUId);
        bleProtocol
          .doTheJob(
            {},
            peripheral,
            passToByteArray,
            byteArrayUId,
            LegacyBleTypes.BLE_COMMANDS.RemoteRemove,
            byteArrayActionGrp,
          )
          .then(res => {
            // console.log('resolved % with %', current, JSON.stringify(res));
            if (res == LegacyBleTypes.DEVICE_RESPS.OK) {
              return recursiveRemoving(current + 1, resolve, reject);
            } else {
              return recursiveRemoving(current, resolve, reject);
            }
          })
          .catch(err => {
            bleProtocol.disconnect();
            reject(err);
          });
      });
    };

    recursiveRemoving(0)
      .then(res => {
        // console.log('rese remove:', res);
        return bleProtocol.doTheJob(
          {},
          peripheral,
          passToByteArray,
          byteArrayUId,
          LegacyBleTypes.BLE_COMMANDS.RemoteRemoveDone,
        );
      })
      .then(res => {
        // console.log('response in remove is done:', res);
        bleProtocol.disconnect();
        deleteActionGrpFromServer();
      })
      .catch(error => {
        // console.log('tooye error e removeRemote: %', err);
        bleProtocol.disconnect();
        setModalMsgState(3);
        setTimeout(() => {
          setDeleteActionGrp(false);
          setModalMsgState(0);
        }, 1000);
      });
  };
  const deleteActionGrpFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    DeleteActionGroup(token, props.route.params.actionGrpId)
      .then(response => {
        // console.log('reset factory from server:', response);
        if (response.statusCode == '200') {
          setModalMsgState(2);
          props.deleteActionGroupWithId(props.route.params.actionGrpId);
          setTimeout(() => {
            setDeleteActionGrp(false);
            setModalMsgState(0);
            props.navigation.goBack();
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                deleteActionGrpFromServer(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setDeleteActionGrp(false);
              setModalMsgState(0);
            });
        } else {
          setDeleteActionGrp(false);
          setModalMsgState(0);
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
        // console.log('reset factory error:', err);
        setDeleteActionGrp(false);
        setModalMsgState(0);
      });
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
        // innerCircleStyle={Types.COLORS.hexLightGreen}
        content={
          <View style={styles.contentWrapper}>
            <Text
              style={[
                styles.modalHeaderTxtStyle,
                {color: Types.COLORS.hexLightGreen},
              ]}>
              {Constants.TXTS[props.language].userUpdated}
            </Text>
          </View>
        }
      />
    );
  };
  const deleteActionGroupModal = () => {
    return (
      <Blur_Modal_New
        visible={deleteActionGrp}
        onClcoseClick={() => {
          setDeleteActionGrp(false);
        }}
        onOutsideClickHandler={() => {
          setDeleteActionGrp(false);
        }}
        iconName={'close-circle-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexRedBadge}
        content={
          modalMsgState == 0 ? (
            <View style={styles.deleteWrapper}>
              <Text
                style={[
                  styles.deleteTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {isOwner.current == 0
                  ? Constants.TXTS[props.language].deleteOwnerDevTxt
                  : Constants.TXTS[props.language].deleteDevTxt}
              </Text>
              <View style={styles.modalBtnWrapper}>
                <NeuMorphButton
                  innerStyle={styles.yesOrNoBtn}
                  gradientArray={[
                    Types.COLORS.hexWhiteNeuBgGradient1,
                    Types.COLORS.hexWhiteNeuBgGradient2,
                  ]}
                  onPress={() => setDeleteActionGrp(false)}
                  text={Constants.TXTS[props.language].no}
                  text2={''}
                  customTxtStyle={{
                    // color: Types.COLORS.black,
                    size: wp(4),
                    x: wp(9),
                    y: wp(6),
                  }}
                  itemSelected={false}
                  // textstyle={{
                  //   fontSize: wp(4),
                  //   color: Types.COLORS.hexRedBadge,
                  //   // padding: wp(0.5),
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].no}
                />
                <NeuMorphButton
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  innerStyle={styles.yesOrNoBtn}
                  onPress={deleteActionGrpFromDeviceAndServer}
                  text={Constants.TXTS[props.language].yes}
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
                  //   // padding: wp(0.5),
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].yes}
                />
              </View>
            </View>
          ) : modalMsgState == 1 ? (
            <View style={styles.deletingActionGrpWrapper}>
              <Text
                style={[
                  styles.deletingActionGrpTxtHeader,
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
          ) : modalMsgState == 2 ? (
            <View style={styles.deletingActionGrpWrapper}>
              <Text
                style={[
                  styles.deletingActionGrpTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].userUpdated}
              </Text>
            </View>
          ) : modalMsgState == 3 ? (
            <View style={styles.deletingActionGrpWrapper}>
              <Text
                style={[
                  styles.deletingActionGrpTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.ERRORS[props.language].resetFactoryTimeout}
              </Text>
            </View>
          ) : (
            <View style={styles.deletingActionGrpWrapper}>
              <Text
                style={[
                  styles.deletingActionGrpTxtHeader,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].somethingWrong}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const sendAccessRequest = newAccessToken => {
    // RequestForInvitation
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    RequestForInvitation(
      token,
      [props.route.params.actionGrpId],
      props.publicKey,
    )
      .then(response => {
        // console.log('update action group server:', response);
        if (response.statusCode == '200') {
          Toast.show({
            type: 'HoomSuccess',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                sendAccessRequest(response.data.access_token);
              }
            })
            .catch(_ => {
              setCreateLoading(false);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].somethingWrong,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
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
        setCreateLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const billPayment = () => {
    setModalLoading(true);
    let url =
      'https://phoenix.smarthoom.com/#/userPendingPayments' +
      '?token=' +
      props.accessToken +
      '&action_group_id=' +
      props.route.params.actionGrpId;
    // console.log('ping:', res);
    // console.log('payments url:', url);
    Linking.canOpenURL(url).then(supported => {
      // console.log('supported:', supported);
      if (supported) {
        setModalLoading(false);
        Linking.openURL(url);
      } else {
        setModalLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].errorInCommunication,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      }
    });
  };
  const scheduleHandler = () => {
    props.navigation.navigate('ActiveSchedules', {
      actionGrpId: props.route.params.actionGrpId,
    });
  };
  if (updated) {
    return (
      <ScrollView style={styles.container}>
        <AnimatedButton
          canvaStyle={styles.animatedBtnStyle}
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
          packageName={'Feather'}
          iconname={'edit'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].windowName}
          // children={
          //   <View style={styles.editNameWrapper}>
          //     <Input
          //       autoComplete={'name-family'}
          //       canvaStyle={{width: wp(77), height: wp(18)}}
          //       style={{
          //         alignSelf: 'center',
          //         width: wp(77),
          //         // marginBottom: wp(5),
          //         height: wp(18),
          //       }}
          //       // style={styles.editNameInputStyle}
          //       rtl={props.language == 0 ? true : false}
          //       editableInput={true}
          //       txtFocus={true}
          //       placeholderTextColor={Types.COLORS.hexLightGrey}
          //       placeholder={Constants.TXTS[props.language].editActionGrpName}
          //       keyboardType="email-address"
          //       font={Types.FONTS[lanDetector]}
          //       returnKeyType="done"
          //       selectionColor={Types.COLORS.hexDarkBlue}
          //       onChangeText={name => {
          //         setActionGrpName(name);
          //         tmpActionGrpName.current = name;
          //         hasUnsavedChanges = true;
          //       }}
          //       value={actionGrpName}
          //       // iconName="edit"
          //       // iconSize={wp(6)}
          //       // iconColor={Types.COLORS.hexDarkGreen}
          //     />
          //   </View>
          // }
        >
          <View style={styles.editNameWrapper}>
            <Input
              autoComplete={'name-family'}
              canvaStyle={{width: wp(77), height: wp(18)}}
              style={styles.inputStyle}
              // style={styles.editNameInputStyle}
              rtl={props.language == 0 ? true : false}
              editableInput={true}
              txtFocus={true}
              placeholderTextColor={Types.COLORS.hexLightGrey}
              placeholder={Constants.TXTS[props.language].editActionGrpName}
              keyboardType="email-address"
              font={Types.FONTS[lanDetector]}
              returnKeyType="done"
              selectionColor={Types.COLORS.hexDarkBlue}
              onChangeText={name => {
                setActionGrpName(name);
                tmpActionGrpName.current = name;
                hasUnsavedChanges = true;
              }}
              value={actionGrpName}
              // iconName="edit"
              // iconSize={wp(6)}
              // iconColor={Types.COLORS.hexDarkGreen}
            />
          </View>
        </AnimatedButton>
        {deviceTypeId.current === 2 && (
          <ListButtons
            style={styles.animatedBtnStyle}
            textstyle={{
              fontSize: wp(4),
              color: Types.COLORS.hexDarkBlue,
              fontFamily: Types.FONTS[props.language],
            }}
            rtl={props.language == 0 ? true : false}
            packageName={'Material'}
            iconname={'calendar-month-outline'}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexDarkGreen}
            buttonText={Constants.TXTS[props.language].schedulingMode}
            onbuttonclick={scheduleHandler}
          />
        )}
        {deviceTypeId.current === 0 && isOwner.current == 0 ? (
          <AnimatedButton
            canvaStyle={styles.animatedBtnStyle}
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
            packageName={btnIcons[0].custom_icon.icon_package}
            iconname={btnIcons[0].custom_icon.icon_name}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexDarkGreen}
            buttonText={Constants.TXTS[props.language].editBtnAIcon}>
            <View style={styles.editNameWrapper}>
              <FlatList
                style={styles.listStyle}
                horizontal={true}
                // showsHorizontalScrollIndicator={false}
                data={iconsArray}
                renderItem={({item, index}) => {
                  let isSelected =
                    item.icon_id == btnIcons[0].custom_icon.icon_id;
                  return (
                    <TouchableOpacity
                      onPress={() => setCustomBtnIcon(item, 0)}
                      style={styles.iconWrapper}>
                      {item.icon_package == 'Material' ? (
                        <IconM
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      ) : (
                        <IconF
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      )}
                    </TouchableOpacity>
                  );
                }}
                keyExtractor={index => index + String(Math.random())}
              />
            </View>
          </AnimatedButton>
        ) : null}
        {actionLen >= 2 &&
        deviceTypeId.current === 0 &&
        isOwner.current == 0 ? (
          <AnimatedButton
            canvaStyle={styles.animatedBtnStyle}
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
            packageName={btnIcons[1].custom_icon.icon_package}
            iconname={btnIcons[1].custom_icon.icon_name}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexDarkGreen}
            buttonText={Constants.TXTS[props.language].editBtnBIcon}>
            <View style={styles.editNameWrapper}>
              <FlatList
                style={styles.listStyle}
                horizontal={true}
                // showsHorizontalScrollIndicator={false}
                data={iconsArray}
                renderItem={({item, index}) => {
                  let isSelected =
                    item.icon_id == btnIcons[1].custom_icon.icon_id;
                  return (
                    <TouchableOpacity
                      onPress={() => setCustomBtnIcon(item, 1)}
                      style={styles.iconWrapper}>
                      {item.icon_package == 'Material' ? (
                        <IconM
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      ) : (
                        <IconF
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      )}
                    </TouchableOpacity>
                  );
                }}
                keyExtractor={index => index + String(Math.random())}
              />
            </View>
          </AnimatedButton>
        ) : null}
        {actionLen >= 3 &&
        deviceTypeId.current === 0 &&
        isOwner.current == 0 ? (
          <AnimatedButton
            canvaStyle={styles.animatedBtnStyle}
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
            packageName={btnIcons[2].custom_icon.icon_package}
            iconname={btnIcons[2].custom_icon.icon_name}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexDarkGreen}
            buttonText={Constants.TXTS[props.language].editBtnCIcon}>
            <View style={styles.editNameWrapper}>
              <FlatList
                style={styles.listStyle}
                horizontal={true}
                // showsHorizontalScrollIndicator={false}
                data={iconsArray}
                renderItem={({item, index}) => {
                  let isSelected =
                    item.icon_id == btnIcons[2].custom_icon.icon_id;
                  return (
                    <TouchableOpacity
                      onPress={() => setCustomBtnIcon(item, 2)}
                      style={styles.iconWrapper}>
                      {item.icon_package == 'Material' ? (
                        <IconM
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      ) : (
                        <IconF
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      )}
                    </TouchableOpacity>
                  );
                }}
                keyExtractor={index => index + String(Math.random())}
              />
            </View>
          </AnimatedButton>
        ) : null}
        {actionLen >= 4 &&
        deviceTypeId.current === 0 &&
        isOwner.current == 0 ? (
          <AnimatedButton
            canvaStyle={styles.animatedBtnStyle}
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
            packageName={btnIcons[3].custom_icon.icon_package}
            iconname={btnIcons[3].custom_icon.icon_name}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexDarkGreen}
            buttonText={Constants.TXTS[props.language].editBtnDIcon}>
            <View style={styles.editNameWrapper}>
              <FlatList
                style={styles.listStyle}
                horizontal={true}
                data={iconsArray}
                renderItem={({item, index}) => {
                  let isSelected =
                    item.icon_id == btnIcons[3].custom_icon.icon_id;
                  return (
                    <TouchableOpacity
                      onPress={() => setCustomBtnIcon(item, 3)}
                      style={styles.iconWrapper}>
                      {item.icon_package == 'Material' ? (
                        <IconM
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      ) : (
                        <IconF
                          name={item.icon_name}
                          size={wp(10)}
                          color={
                            isSelected
                              ? Types.COLORS.hexLightGreen
                              : Types.COLORS.hexDarkBlue
                          }
                        />
                      )}
                    </TouchableOpacity>
                  );
                }}
                keyExtractor={index => index + String(Math.random())}
              />
            </View>
          </AnimatedButton>
        ) : null}
        <AnimatedButton
          canvaStyle={styles.animatedBtnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={isLimited ? 9 : 2}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'clock-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].remainingTimeText}>
          {isLimited ? (
            <View style={styles.accessTimeWrapper}>
              <View
                style={[
                  styles.remoteAccessWrapper,
                  {
                    flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  },
                ]}>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].remoteAccess}
                </Text>
                <View
                  style={[
                    styles.onOffCircle,
                    {
                      backgroundColor: remoteAccess
                        ? Types.COLORS.hexLightGreen
                        : Types.COLORS.hexRedBadge,
                    },
                  ]}
                />
              </View>
              <View
                style={[
                  styles.remoteAccessWrapper,
                  {
                    flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  },
                ]}>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].startDateTxt}
                </Text>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                      color: Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {startDate}
                </Text>
              </View>
              <View
                style={[
                  styles.remoteAccessWrapper,
                  {
                    flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  },
                ]}>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].endDateTxt}
                </Text>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                      color: Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {endDate}
                </Text>
              </View>
              <View
                style={[
                  styles.remoteAccessWrapper,
                  {
                    flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  },
                ]}>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].startTimeTxt}
                </Text>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                      color: Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {startTime}
                </Text>
              </View>
              <View
                style={[
                  styles.remoteAccessWrapper,
                  {
                    flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  },
                ]}>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].endTimeTxt}
                </Text>
                <Text
                  style={[
                    styles.timeAccessInfoTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                      color: Types.COLORS.hexLightGrey,
                    },
                  ]}>
                  {endTime}
                </Text>
              </View>
              <WeekDays
                selectedDays={weekDays}
                language={props.language}
                disable={true}
                weekTxtStyle={{
                  fontSize: props.langugae ? wp(3.6) : wp(2.1),
                }}
                weekWrapperStyle={{height: '20%'}}
                weekBtnStyle={{
                  width: wp(9),
                  height: wp(9),
                  borderRadius: wp(9) / 2,
                  marginHorizontal: wp(0.5),
                }}
              />
            </View>
          ) : (
            <View style={styles.accessTimeUnlimitedWrapper}>
              <Text style={styles.unlimitedTxtStyle}>
                {`${Constants.TXTS[props.language].credit}  ∞`}
              </Text>
            </View>
          )}
        </AnimatedButton>
        <AnimatedButton
          canvaStyle={styles.animatedBtnStyle}
          style={{
            marginHorizontal: wp(9),
            // backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          dataLen={9}
          rtl={props.language == 0 ? true : false}
          packageName={'Feather'}
          iconname={'info'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].deviceInfo}>
          <View style={styles.deviceInfoWrapper}>
            <View
              style={[
                styles.remoteAccessWrapper,
                {
                  flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  height: '17%',
                },
              ]}>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].deviceModel}
              </Text>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexLightGrey,
                  },
                ]}>
                {deviceModel}
              </Text>
            </View>
            <View
              style={[
                styles.remoteAccessWrapper,
                {
                  flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  height: '17%',
                },
              ]}>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].uniqueCode}
              </Text>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexLightGrey,
                  },
                ]}>
                {uniqueCode}
              </Text>
            </View>
            <View
              style={[
                styles.remoteAccessWrapper,
                {
                  flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  height: '17%',
                },
              ]}>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].devicesMac}
              </Text>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexLightGrey,
                  },
                ]}>
                {mac}
              </Text>
            </View>
            <View
              style={[
                styles.remoteAccessWrapper,
                {
                  flexDirection: props.language == 0 ? 'row-reverse' : 'row',
                  height: '17%',
                },
              ]}>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].protocol}
              </Text>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexLightGrey,
                  },
                ]}>
                {protocol}
              </Text>
            </View>
            <View
              style={[
                styles.remoteAccessWrapper,
                {
                  alignItems: props.language == 0 ? 'flex-end' : 'flex-start',
                  flexDirection: 'column',
                  borderBottomWidth: 0,
                  height: '27%',
                },
              ]}>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].deviceOwnerName}
              </Text>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexLightGrey,
                  },
                ]}>
                {ownerName}
              </Text>
              <Text
                style={[
                  styles.timeAccessInfoTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    color: Types.COLORS.hexLightGrey,
                  },
                ]}>
                {ownerContact}
              </Text>
            </View>
          </View>
        </AnimatedButton>
        {isOwner.current != 0 ? (
          <AnimatedButton
            canvaStyle={styles.animatedBtnStyle}
            style={{
              marginHorizontal: wp(9),
              // backgroundColor: Types.COLORS.hexWhiteNeuBg,
            }}
            textstyle={{
              fontSize: wp(4),
              color: Types.COLORS.hexDarkBlue,
              fontFamily: Types.FONTS[props.language],
            }}
            dataLen={2}
            rtl={props.language == 0 ? true : false}
            packageName={'Material'}
            iconname={'family-tree'}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexDarkGreen}
            buttonText={Constants.TXTS[props.language].parentDetails}>
            <View style={styles.invitedByWrapper}>
              <Text
                style={[
                  styles.invitedTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {invitedBy}
              </Text>
            </View>
          </AnimatedButton>
        ) : null}
        <ListButtons
          style={styles.animatedBtnStyle}
          textstyle={{
            fontSize: wp(4),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          hasTxt={true}
          selectedTxt={accessRole}
          packageName={'Material'}
          iconname={'badge-account-outline'}
          iconsize={wp(6)}
          iconcolor={Types.COLORS.hexDarkGreen}
          rtl={props.language == 0 ? true : false}
          buttonText={Constants.TXTS[props.language].accessRole}
        />
        {!props.route.params.sessionEnable ? (
          <ListButtons
            style={styles.animatedBtnStyle}
            textstyle={{
              fontSize: wp(4),
              color: Types.COLORS.hexDarkBlue,
              fontFamily: Types.FONTS[props.language],
            }}
            rtl={props.language == 0 ? true : false}
            hasTxt={true}
            selectedTxt={''}
            packageName={'Material'}
            iconname={'clock-alert-outline'}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexRedBadge}
            buttonText={Constants.TXTS[props.language].sendAccessRequest}
            onbuttonclick={sendAccessRequest}
          />
        ) : null}
        {props.route.params.sessionEnable &&
        !props.route.params.paymentStatusId ? (
          <ListButtons
            style={styles.animatedBtnStyle}
            textstyle={{
              fontSize: wp(4),
              color: Types.COLORS.hexDarkBlue,
              fontFamily: Types.FONTS[props.language],
            }}
            rtl={props.language == 0 ? true : false}
            hasTxt={true}
            selectedTxt={''}
            packageName={'Material'}
            iconname={'key-alert-outline'}
            iconsize={wp(6)}
            iconcolor={Types.COLORS.hexRedBadge}
            buttonText={Constants.TXTS[props.language].paymentError}
            onbuttonclick={billPayment}
          />
        ) : null}
        {
          isOwner.current != 0 || actionGrpCounts.current != 1 ? (
            <ListButtons
              style={styles.animatedBtnStyle}
              textstyle={{
                fontSize: wp(4),
                color: Types.COLORS.hexRedBadge,
                fontFamily: Types.FONTS[props.language],
              }}
              rtl={props.language == 0 ? true : false}
              hasTxt={true}
              selectedTxt={''}
              packageName={'Feather'}
              iconname={'x-circle'}
              iconsize={wp(6)}
              iconcolor={Types.COLORS.hexRedBadge}
              buttonText={Constants.TXTS[props.language].deleteActionGrp}
              onbuttonclick={() => setDeleteActionGrp(true)}
            />
          ) : null
          // <ListButtons
          //   style={{
          //     width: wp(85),
          //     height: wp(18),
          //     alignSelf: 'center',
          //     // marginHorizontal: wp(9),
          //     // marginTop: wp(4),
          //     backgroundColor: Types.COLORS.hexWhiteNeuBg,
          //   }}
          //   textstyle={{
          //     fontSize: wp(4),
          //     // padding: wp(0.5),
          //     color: Types.COLORS.hexRedBadge,
          //     fontFamily: Types.FONTS[props.language],
          //   }}
          //   rtl={props.language == 0 ? true : false}
          //   hasTxt={true}
          //   selectedTxt={''}
          //   packageName={'Feather'}
          //   iconname={'x-circle'}
          //   iconsize={wp(6)}
          //   iconcolor={Types.COLORS.hexRedBadge}
          //   buttonText={Constants.TXTS[props.language].deleteActionGrp}
          //   onbuttonclick={() => setDeleteActionGrp(true)}
          // />
        }
        <Waiting_Modal
          visible={modalLoading}
          title={Constants.TXTS[props.language].pleaseWait}
          language={props.language}
        />
        {deleteActionGroupModal()}
        {successModal()}
      </ScrollView>
    );
  } else {
    return (
      <View style={styles.connectionErrWrapper}>
        <Text
          style={[
            styles.connectionErrTxt,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].fetching}
        </Text>
        <ActivityIndicator
          size="large"
          style={{alignSelf: 'center'}}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  }
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, legacyUserId, userId, publicKey} =
    state.ProfileReducer;
  const {actionGroupArray} = state.ActionGroupReducer;
  const {devicesArray} = state.DeviceReducer;
  return {
    publicKey,
    userId,
    legacyUserId,
    theme,
    language,
    accessToken,
    refreshToken,
    actionGroupArray,
    devicesArray,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  deleteActionGroupWithId,
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ActionGroupSettings);
const styles = StyleSheet.create({
  accessTimeUnlimitedWrapper: {
    alignItems: 'center',
    height: wp(20),
    justifyContent: 'center',
    padding: wp(2),
    width: wp(78),
    // backgroundColor: 'red',
  },
  accessTimeWrapper: {
    alignItems: 'center',
    height: wp(75),
    justifyContent: 'flex-start',
    padding: wp(2),
    width: wp(81),
    // backgroundColor: 'red',
  },
  animatedBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  connectionErrTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    paddingVertical: wp(5),
  },
  connectionErrWrapper: {
    alignItems: 'center',
    height: wp(50),
    justifyContent: 'center',
    width: wp(100),
  },
  yesOrNoBtn: {
    width: wp(40),
    height: wp(18),
    backgroundColor: Types.COLORS.hexWhite,
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
  },
  contentWrapper: {
    alignItems: 'center',
    height: wp(45),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  deleteTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.5),
    marginBottom: wp(2),
    textAlign: 'center',
  },
  deleteWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  deletingActionGrpTxtHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  deletingActionGrpWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  deviceInfoWrapper: {
    alignItems: 'center',
    height: wp(77),
    justifyContent: 'flex-start',
    width: wp(78),
    // backgroundColor: 'red',
  },
  editNameInputStyle: {elevation: 0, width: wp(75)},
  editNameWrapper: {
    alignItems: 'center',
    height: wp(28),
    justifyContent: 'center',
    width: wp(78),
    // backgroundColor: 'red',
  },
  iconWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(3),
    height: wp(18),
    justifyContent: 'center',
    marginRight: wp(2),
    width: wp(18),
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    width: wp(77),
  },
  invitedByWrapper: {
    alignItems: 'center',
    height: wp(20),
    justifyContent: 'center',
    width: wp(78),
    // backgroundColor: 'red',
  },
  invitedTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(4),
    textAlign: 'center',
  },
  listStyle: {
    height: wp(25),
    width: wp(75),
  },
  modalBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
  modalHeaderTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.3),
  },
  onOffCircle: {
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3) / 2,
    height: wp(3),
    width: wp(3),
  },
  remoteAccessWrapper: {
    alignItems: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: '16%',
    justifyContent: 'space-between',
    width: '90%',
    // backgroundColor: 'grey',
  },
  timeAccessInfoTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  unlimitedTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
});
