import React, {useRef, useState, useCallback, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Pressable,
  FlatList,
  Linking,
} from 'react-native';
import {connect} from 'react-redux';
// import {SwipeListView} from 'react-native-swipe-list-view';
import * as Types from '../utils/Types';
import {PhoenixMessageHandler} from '../utils/tools';
import {wp, hp} from '../Common/styles/CustomStyle';
import {
  NeuMorphButton,
  Input,
  Waiting_Modal,
  Absolute_Modal,
  Filter_Modal,
  Blur_Modal_New,
  AnimatedButton,
  WeekDays,
  CustomList,
} from '../Common';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/Feather';
import IconI from 'react-native-vector-icons/Ionicons';
import moment from 'jalali-moment';
import {useFocusEffect} from '@react-navigation/native';
import {
  GetUserInfo,
  GetTokenAPI,
  GetActionGroupAccessList,
  UpdateUserInActionGroup,
  DeleteUser,
  GetUserRole,
  ChangeUserRole,
  PingAPI,
} from '../utils/PhoenixServer';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import * as Constants from '../utils/Constants';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import * as LegacyBleTypes from '../utils/BleLayers/BleTypes';
import {ScrollView} from 'react-native-gesture-handler';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
let numberOfFilters = 0;
const AccessList = props => {
  let initialFilterArray = [
    {
      id: 0,
      title: Constants.TXTS[props.language].filters[0],
      featureSelected: false,
      completelySelected: false,
      body: [
        {
          id: 0,
          title: Constants.TXTS[props.language].subFilters[0],
          selected: false,
        },
      ],
    },
    {
      id: 1,
      title: Constants.TXTS[props.language].filters[1],
      featureSelected: false,
      completelySelected: false,
      body: [
        {
          id: 0,
          title: Constants.TXTS[props.language].subFilters[1],
          selected: false,
          userTypeId: 0,
        },
        {
          id: 1,
          title: Constants.TXTS[props.language].subFilters[2],
          selected: false,
          userTypeId: 1,
        },
      ],
    },
    {
      id: 2,
      title: Constants.TXTS[props.language].filters[2],
      featureSelected: false,
      completelySelected: false,
      body: [
        {
          id: 0,
          title: Constants.TXTS[props.language].subFilters[3],
          selected: false,
          accessRoleId: 0,
        },
        {
          id: 1,
          title: Constants.TXTS[props.language].subFilters[4],
          selected: false,
          accessRoleId: 1,
        },
        {
          id: 2,
          title: Constants.TXTS[props.language].subFilters[5],
          selected: false,
          accessRoleId: 2,
        },
      ],
    },
    {
      id: 3,
      title: Constants.TXTS[props.language].filters[3],
      featureSelected: false,
      completelySelected: false,
      body: [
        {
          id: 0,
          title: Constants.TXTS[props.language].subFilters[6],
          selected: false,
          isEnable: true,
        },
        {
          id: 1,
          title: Constants.TXTS[props.language].subFilters[7],
          selected: false,
          isEnable: false,
        },
      ],
    },
    {
      id: 4,
      title: Constants.TXTS[props.language].filters[4],
      featureSelected: false,
      completelySelected: false,
      body: [
        {
          id: 0,
          title: Constants.TXTS[props.language].subFilters[8],
          selected: false,
          remainingDays: 100000,
        },
        {
          id: 1,
          title: Constants.TXTS[props.language].subFilters[9],
          selected: false,
          remainingDays: 365,
        },
        {
          id: 2,
          title: Constants.TXTS[props.language].subFilters[10],
          selected: false,
          remainingDays: 30,
        },
        {
          id: 3,
          title: Constants.TXTS[props.language].subFilters[11],
          selected: false,
          remainingDays: 7,
        },
        {
          id: 4,
          title: Constants.TXTS[props.language].subFilters[12],
          selected: false,
          remainingDays: 1,
        },
      ],
    },
  ];
  // let TotalDays = Math.ceil(difference / (1000 * 3600 * 24));
  // console.log('access list props:', props.route.params);
  const swipeListRef = useRef();
  const hasFilter = useRef(false);
  // const numberOfFilters = useRef(0);
  const selectedUser = useRef();
  const selectedRole = useRef();
  const permissions = useRef();
  const remoteUsers = useRef();
  const remainingKeys = useRef();
  const appUsers = useRef();
  const [hasPermission, setHasPermission] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const parentInfo = useRef({
    name: '',
    info: '',
  });
  const [filterArray, setFilterArray] = useState(initialFilterArray);
  const [MenuModalValue, setMenuModalValue] = useState(false);
  const [sortingModal, setSortingModal] = useState(false);
  const [filterModalValue, setFilterModalValue] = useState(false);
  const [adminModal, addAdminModal] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const [userIdentifier, setUserIdentifier] = useState('');
  const [remoteUserIdentifier, setRemoteUserIdentifier] = useState('');
  const [addUserModalValue, setAddUserModalValue] = useState(false);
  const [responsesModal, setResponsesModal] = useState(false);
  const [deleteInfo, setDeleteInfo] = useState(false);
  const [isRemote, setIsRemote] = useState(false);
  const [modalMsgState, setModalMsgState] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const setEmptyFilter = useRef(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [update, setUpdate] = useState(false);
  const [isEnable, setIsEnable] = useState(false);
  const [pendingsNum, setPendingsNum] = useState(0);
  const [pendingPayments, setpendingPayments] = useState(0);
  const [isTabSelected, setIsTabSelected] = useState(0);
  const [sortType, setSortType] = useState(0);
  const [accessListArray, setAccessListArray] = useState([]);
  const [adminAccessList, setAdminAccessList] = useState([]);
  const [searchTxt, setSearchTxt] = useState('');
  const initialUserList = useRef([]);
  useFocusEffect(
    React.useCallback(() => {
      PingAPI()
        .then(res => {
          fetchAccessList();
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
    }, [update]),
  );
  const fetchAccessList = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('fetchAccessList');
    GetActionGroupAccessList(token, props.route.params.actionGrpId)
      .then(response => {
        // console.log('response~~~~~~~~~:', JSON.stringify(response.data));
        if (response.statusCode == '200') {
          // console.log('response in access list:', response.data.access_list);
          // console.log('user id:', props.user_id);
          setPendingsNum(response.data.access_list.pendings);
          setpendingPayments(response.data.access_list.pending_payments);
          permissions.current = response.data.access_list.permissions;
          remoteUsers.current = response.data.access_list.user_counts.rf_user;
          appUsers.current = response.data.access_list.user_counts.app_user;
          remainingKeys.current = response.data.remaining_keys;
          let tmpArray = response.data.access_list.users;
          tmpArray.map((data, idx) => (data.key = `${idx}`));
          // console.log('tmparr:', JSON.stringify(tmpArray));
          // console.log('tmparr len:', tmpArray.length);
          initialUserList.current = tmpArray;
          setAccessListArray(tmpArray);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(tokenResponse => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (tokenResponse.statusCode == '200') {
                props.updateAccessToken(tokenResponse.data.access_token);
                fetchAccessList(tokenResponse.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          setHasPermission(false);
          setFetchError(
            props.language == 0 ? response.message.fa : response.message.en,
          );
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
        // console.log('err in fetchinf access list:', err);
      });
  };
  const closeRow = (rowMap, rowKey) => {
    if (rowMap[rowKey]) {
      rowMap[rowKey].closeRow();
    }
  };
  const deleteRow = rowKey => {
    // closeRow(rowMap, rowKey);
    const newData = [...accessListArray];
    const prevIndex = accessListArray.findIndex(item => item.key === rowKey);
    newData.splice(prevIndex, 1);
    setAccessListArray(newData);
  };
  const handleSwipeRow = (data, rowMap) => {
    if (rowMap[data.item.key].isOpen) {
      rowMap[data.item.key].closeRow();
    } else {
      rowMap[data.item.key].manuallySwipeRow(wp(30));
    }
  };
  const badChars = ch => {
    return ch === '+' || ch === ' ' || ch === '' || ch === '-';
  };
  const foundTheRealOne = str => {
    let temp = '';
    let atSign = false;
    for (let i = 0; i < str.length; ++i) {
      let ch = str.charAt(i);
      if (!badChars(ch)) {
        temp += ch;
      }
      atSign |= ch === '@';
    }
    if (atSign) {
      return {
        email: temp,
      };
    } else {
      return {
        phone: temp,
      };
    }
  };
  const getPublicKeyFromSessions = (user, pub) => {
    // console.log('pub:', pub);
    // console.log('user:', user);
    return new Promise((resolve, reject) => {
      let tmparr = [];
      let tmpUser = {};
      for (let j of user[0].sessions) {
        if (j.pub == pub) {
          tmpUser = {...user[0]};
          tmpUser.sessions = j;
          tmparr.push(tmpUser);
          resolve(tmparr);
        }
      }
    });
  };
  const handleConfirmAppUser = (newAccessToken, identifier, editUser) => {
    // console.log('userIdentifier:', identifier);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let {phone = null, email = null} = foundTheRealOne(identifier);
    // if (
    //   (props.phoneNumber && phone == props.phoneNumber) ||
    //   (props.email && email == props.email)
    // ) {
    //   // console.log('ejaze nadari!!!!');
    //   setAddUserModalValue(false);
    //   setMenuModalValue(false);
    //   Toast.show({
    //     type: 'HoomError',
    //     text1: Constants.ERRORS[props.language].forbidenCharging,
    //     props: {
    //       rtl: props.language == 0 ? true : false,
    //       font: props.language,
    //     },
    //   });
    // } else {
    // console.log('found returner:', phone, email);
    GetUserInfo(token, null, null, null, phone, email)
      .then(response => {
        // console.log('response in get user info:', response.data);
        if (response.statusCode == '200') {
          // console.log('user is:', response.data.users[0]);
          setAddUserModalValue(false);
          setMenuModalValue(false);
          if (editUser) {
            // let idx = response.data.users.
            // console.log('props.route.params.users:', response.data.users);
            // console.log('selected user', selectedUser.current);
            getPublicKeyFromSessions(
              response.data.users,
              selectedUser.current.pub,
            )
              .then(user => {
                // console.log('user is~~~~~~~~~~~', user);
                props.navigation.navigate('SelectAccessTime', {
                  edit: true,
                  pop: 2,
                  userType: 'AppUser',
                  users: user,
                  actionGrpId: props.route.params.actionGrpId,
                  protocolType: props.route.params.protocolType,
                });
              })
              .catch(error => {
                // console.log('err in finding pub:', err);
              });
          } else {
            // console.log('props.route.params.users:', response.data.users);
            props.navigation.navigate('AddPeopleToAccessList', {
              edit: false,
              userType: 'AppUser',
              pop: 3,
              user: response.data.users,
              actionGrpId: props.route.params.actionGrpId,
              protocolType: props.route.params.protocolType,
            });
          }
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                handleConfirmAppUser(
                  response.data.access_token,
                  identifier,
                  editUser,
                );
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          setMenuModalValue(false);
          setAddUserModalValue(false);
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
        setMenuModalValue(false);
        setAddUserModalValue(false);
        // console.log('err in qr match:', error);
      });
    // }
  };
  const handleRemoteUSer = () => {
    setAddUserModalValue(false);
    if (props.route.params.protocolType == 3) {
      let accessTimeObj = {
        is_limited: 0,
        from_date: 1,
        to_date: 1,
        from_day_time: 1,
        to_day_time: 1,
        week_days: [1],
      };
      const actionGrpIdx = props.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(props.route.params.actionGrpId);

      let deviceId = props.actionGroupArray[actionGrpIdx].deviceId;
      let invitedLocalId = props.actionGroupArray[actionGrpIdx].localId;
      let totalBtn = props.actionGroupArray[actionGrpIdx].actions.length;
      // console.log('our dev id:', deviceId.current);
      let totalButtonArray = [];
      for (let i = 1; i <= totalBtn; i++) {
        totalButtonArray.push(i);
      }
      props.navigation.navigate('AddPhysicalRemote', {
        accessTimeObj: accessTimeObj,
        remoteName: remoteUserIdentifier,
        totalButtonArray: totalButtonArray,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
        remoteType: totalBtn,
        deviceId: deviceId,
        localId: invitedLocalId,
        remoteAccess: 1,
      });
      // props.navigation.navigate('SelectAccessTime', {
      //   edit: false,
      //   userType: 'RFUser',
      //   users: remoteUserIdentifier,
      //   actionGrpId: props.route.params.actionGrpId,
      //   protocolType: props.route.params.protocolType,
      // });
    } else {
      const actionGrpIdx = props.actionGroupArray
        .map(item => item.actionGroupId)
        .indexOf(props.route.params.actionGrpId);

      let deviceId = props.actionGroupArray[actionGrpIdx].deviceId;
      let totalBtn = props.actionGroupArray[actionGrpIdx].actions.length;
      // console.log('total len:', totalBtn);
      let totalButtonArray = [];
      for (let i = 1; i <= totalBtn; i++) {
        totalButtonArray.push(i);
      }
      props.navigation.navigate('AddPhysicalRemote', {
        accessTimeObj: null,
        remoteName: remoteUserIdentifier,
        totalButtonArray: totalButtonArray,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
        remoteType: totalBtn,
        deviceId: deviceId,
        localId: null,
      });
    }
  };
  const changeUserRole = roleNumber => {
    setMenuModalValue(false);
    setResponsesModal(true);
    setModalMsgState(0);
    PingAPI()
      .then(res => {
        // console.log('selectedUser.current.item.pub:', selectedUser.current.item);
        updateUserServer(
          null,
          selectedUser.current.legacy_user_id,
          null,
          roleNumber,
        );
      })
      .catch(error => {
        // console.log('err in ping:', err);
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
          setModalMsgState(0);
        }, 2000);
      });
  };
  const updateUserServer = (newAccessToken, ids, isActive, accessRole) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    UpdateUserInActionGroup(
      token,
      props.route.params.actionGrpId,
      ids,
      selectedUser.current.user_type.user_type_id,
      props.route.params.protocolType,
      null,
      isActive,
      accessRole,
      null,
      selectedUser.current.pub,
    )
      .then(response => {
        // console.log('response in update user info:', JSON.stringify(response));
        if (response.statusCode == '200') {
          setModalMsgState(1);
          setUpdate(prev => !prev);
          setTimeout(() => {
            setResponsesModal(false);
            // handleSwipeRow(selectedUser.current, swipeListRef.current);
            Toast.show({
              type: 'HoomSuccess',
              text1:
                props.language == 0 ? response.message.fa : response.message.en,
              props: {
                rtl: !props.language ? true : false,
                font: props.language,
              },
            });
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                updateUserServer(
                  response.data.access_token,
                  ids,
                  isActive,
                  accessRole,
                );
              }
            })
            .catch(error => {
              // console.log('err in get token', error);
              setModalMsgState(2);
              setTimeout(() => {
                setResponsesModal(false);
              }, 1000);
            });
        } else {
          setModalMsgState(2);
          setTimeout(() => {
            setResponsesModal(false);
            Toast.show({
              type: 'HoomError',
              text1:
                props.language == 0 ? response.message.fa : response.message.en,
              props: {
                rtl: !props.language ? true : false,
                font: props.language,
              },
            });
          }, 1000);
        }
      })
      .catch(error => {
        // console.log('err in qr match:', error);
        setModalMsgState(2);
        setTimeout(() => {
          setResponsesModal(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].somethingWrong,
            props: {
              rtl: !props.language ? true : false,
              font: props.language,
            },
          });
        }, 1000);
      });
  };
  const enableUser = () => {
    setMenuModalValue(false);
    setResponsesModal(true);
    setModalMsgState(0);
    PingAPI()
      .then(res => {
        // console.log('userType:', selectedUser.current.item.user_type.user_type_id);
        // this.moduleManager.show('waiting');
        // let peripheral = MacIdFormatter.returnMacFormat(this.deviceId);
        const idx = props.devicesArray
          .map(item => item.deviceId)
          .indexOf(props.route.params.deviceId);

        // console.log('idx:', idx);
        let sharedKey = props.devicesArray[idx].sharedKey;
        // console.log('sharedKey:', sharedKey);
        let peripheral = props.devicesArray[idx].peripheral;
        let passToByteArray = new B64().base64ToByteArray(sharedKey);
        let byteArrayUId = Utils.unsignedIntegerToByteArray(
          props.legacyUserId,
          3,
        );
        if (
          selectedUser.current.user_type.user_type_id ==
          Types.USER_TYPES.AppUser
        ) {
          let byteArraydisabledUId = Utils.unsignedIntegerToByteArray(
            selectedUser.current.legacy_user_id,
            3,
          );
          bleProtocol
            .doTheJob(
              {timeout: 10 * 1000},
              peripheral,
              passToByteArray,
              byteArrayUId,
              LegacyBleTypes.BLE_COMMANDS.BlackListRemove,
              [0x00],
              byteArraydisabledUId,
            )
            .then(res => {
              // console.log('resolved with %', JSON.stringify(res));
              bleProtocol.disconnect();
              if (
                res == LegacyBleTypes.DEVICE_RESPS.OK ||
                res == LegacyBleTypes.DEVICE_RESPS.NoPersonLikeThat
              ) {
                updateUserServer(
                  null,
                  selectedUser.current.legacy_user_id,
                  true,
                  null,
                );
              } else {
                throw res;
              }
            })
            .catch(err => {
              setModalMsgState(2);
              setTimeout(() => {
                setResponsesModal(false);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].resetFactoryTimeout,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }, 1000);
              // console.log('err in disable:', err);
              // this.moduleManager.hide('waiting');
              if (err == 'Timeout') {
                // this.moduleManager.show('no internet', 2);
              } else {
                // this.moduleManager.show('error', 2);
              }
              bleProtocol.disconnect();
            });
        } else {
          let recursiveDisabling = (current, ...args) => {
            return new Promise((resolve, reject) => {
              if (args.length > 0) {
                resolve = args[0];
                reject = args[1];
              }
              // console.log(
              //   'length of the array is: %',
              //   selectedUser.current.item.rf_user_info.legacy_remote_ids.length,
              // );
              // console.log('current: %', current);
              // console.log(
              //   ' current >= length ? --> %',
              //   current >=
              //     selectedUser.current.item.rf_user_info.legacy_remote_ids.length,
              // );
              if (
                current >=
                selectedUser.current.rf_user_info.legacy_remote_ids.length
              ) {
                bleProtocol.disconnect();
                return resolve(LegacyBleTypes.DEVICE_RESPS.OK);
              }
              let byteArraydisabledUId = Utils.unsignedIntegerToByteArray(
                selectedUser.current.rf_user_info.legacy_remote_ids[current],
                3,
              );
              bleProtocol
                .doTheJob(
                  {timeout: 10 * 1000},
                  peripheral,
                  passToByteArray,
                  byteArrayUId,
                  LegacyBleTypes.BLE_COMMANDS.BlackListRemove,
                  [0x00],
                  byteArraydisabledUId,
                )
                .then(res => {
                  // console.log('resolved % with %', current, JSON.stringify(res));
                  if (
                    res == LegacyBleTypes.DEVICE_RESPS.OK ||
                    res == LegacyBleTypes.DEVICE_RESPS.NoPersonLikeThat
                  ) {
                    return recursiveDisabling(current + 1, resolve, reject);
                  } else {
                    return recursiveDisabling(current, resolve, reject);
                  }
                })
                .catch(err => {
                  bleProtocol.disconnect();
                  reject(err);
                });
            });
          };
          recursiveDisabling(0)
            .then(res => {
              // console.log('res from blue:', res);
              updateUserServer(
                null,
                selectedUser.current.rf_user_info.legacy_remote_ids,
                true,
                null,
              );
            })
            .catch(error => {
              // console.log('err from blue:', err);
              setModalMsgState(2);
              setTimeout(() => {
                setResponsesModal(false);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].resetFactoryTimeout,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }, 1000);
            });
        }
      })
      .catch(error => {
        // console.log('err in ping:', err);
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
          setModalMsgState(0);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }, 2000);
      });
  };
  const chnagePhoenixUserStatus = isActive => {
    // console.log('inside change user status');
    setMenuModalValue(false);
    setResponsesModal(true);
    setModalMsgState(0);
    PingAPI()
      .then(res => {
        // console.log('userType:', selectedUser.current.item);
        // this.moduleManager.show('waiting');
        // let peripheral = MacIdFormatter.returnMacFormat(this.deviceId);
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

        let clientType = Utils.unsignedIntegerToByteArrayWithoutReverse(0, 1);
        let invitedUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
          selectedUser.current.legacy_user_id,
          3,
        );
        let accessRole = Utils.unsignedIntegerToByteArrayWithoutReverse(2, 1);
        let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
          localIdRedux,
          2,
        );
        if (
          selectedUser.current.user_type.user_type_id ==
          Types.USER_TYPES.AppUser
        ) {
          let status = Utils.unsignedIntegerToByteArrayWithoutReverse(
            isActive ? 7 : 6,
            1,
          );
          let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
            PhoenixBleTypes.COMMAND_ID.AUTHDATA,
            2,
          );
          let extraPayload = new Uint8Array([
            ...clientType,
            ...invitedUserId,
            ...accessRole,
            ...localId,
            ...status,
          ]);
          bleProtocol
            .phoenixDoTheJob(
              peripheral,
              sharedKey,
              PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
              props.legacyUserId,
              PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
              payload,
              extraPayload,
              PhoenixBleTypes.PROCEDURE_ID.UPDATE_INVITE,
              null,
              null,
            )
            .then(blueResponse => {
              // console.log(
              //   'phoenix disable user resolved with %',
              //   JSON.stringify(blueResponse),
              // );
              MessageHandler.MessageCreator(blueResponse.status, props.language)
                .then(messageObj => {
                  bleProtocol.disconnect();
                  if (messageObj.status) {
                    updateUserServer(
                      null,
                      selectedUser.current.legacy_user_id,
                      isActive,
                      null,
                    );
                  } else {
                    setModalMsgState(2);
                    setResponsesModal(false);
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
                  setModalMsgState(2);
                  setResponsesModal(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].notInRange,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                });
              // if (PhoenixBleTypes.STATUS_CODE.CONFIRM == blueResponse.status) {
              //   bleProtocol.disconnect();
              //   updateUserServer(
              //     null,
              //     selectedUser.current.legacy_user_id,
              //     isActive,
              //     null,
              //   );
              // } else if (
              //   PhoenixBleTypes.STATUS_CODE.NO_PERMISSION == blueResponse.status
              // ) {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].noPermission,
              //   );
              // } else if (
              //   PhoenixBleTypes.STATUS_CODE.ADMIN_LACK == blueResponse.status
              // ) {
              //   phoenixMsgHandler(
              //     Constants.TXTS[props.language].adminLackErrorInList,
              //   );
              // } else {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].somethingWrong,
              //   );
              // }
            })
            .catch(error => {
              // console.log('err in disable user phoneix:', error);
              phoenixMsgHandler(Constants.ERRORS[props.language].notInRange);
            });
        } else {
          let status = Utils.unsignedIntegerToByteArrayWithoutReverse(
            isActive ? 1 : 0,
            1,
          );
          let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
            PhoenixBleTypes.COMMAND_ID.AUTH_PERIPHERAL_USER,
            2,
          );
          let rfUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
            selectedUser.current.rf_user_info.packer_id,
            1,
          );
          let extraPayload = new Uint8Array([
            ...rfUserId,
            ...localId,
            ...status,
          ]);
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
              // console.log(
              //   'phoenix is active rf user resolved with %',
              //   blueResponse,
              // );
              MessageHandler.MessageCreator(blueResponse.status, props.language)
                .then(messageObj => {
                  bleProtocol.disconnect();
                  if (messageObj.status) {
                    updateUserServer(
                      null,
                      selectedUser.current.rf_user_info.packer_id,
                      isActive,
                      null,
                    );
                  } else {
                    setModalMsgState(2);
                    setResponsesModal(false);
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
                  setModalMsgState(2);
                  setResponsesModal(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].notInRange,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                });
              // if (PhoenixBleTypes.STATUS_CODE.CONFIRM == blueResponse.status) {
              //   bleProtocol.disconnect();
              //   updateUserServer(
              //     null,
              //     selectedUser.current.rf_user_info.packer_id,
              //     isActive,
              //     null,
              //   );
              // } else if (
              //   PhoenixBleTypes.STATUS_CODE.NO_PERMISSION == blueResponse.status
              // ) {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].noPermission,
              //   );
              // } else {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].somethingWrong,
              //   );
              // }
            })
            .catch(error => {
              // console.log('err in disable user phoneix:', error);
              phoenixMsgHandler(Constants.ERRORS[props.language].notInRange);
            });
        }
      })
      .catch(error => {
        // console.log('err in ping:', err);
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
          setModalMsgState(0);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }, 2000);
      });
  };
  const phoenixMsgHandler = msg => {
    bleProtocol.disconnect();
    setModalMsgState(2);
    setResponsesModal(false);
    Toast.show({
      type: 'HoomError',
      text1: msg,
      props: {
        rtl: props.language == 0 ? true : false,
        font: props.language,
      },
    });
  };
  const disableUser = () => {
    // console.log('userType:', selectedUser.current.item.user_type.user_type_id);
    setMenuModalValue(false);
    setResponsesModal(true);
    setModalMsgState(0);
    PingAPI()
      .then(res => {
        // this.moduleManager.show('waiting');
        // let peripheral = MacIdFormatter.returnMacFormat(this.deviceId);
        const idx = props.devicesArray
          .map(item => item.deviceId)
          .indexOf(props.route.params.deviceId);

        // console.log('idx:', idx);
        let sharedKey = props.devicesArray[idx].sharedKey;
        // console.log('sharedKey:', sharedKey);
        let peripheral = props.devicesArray[idx].peripheral;
        let passToByteArray = new B64().base64ToByteArray(sharedKey);
        let byteArrayUId = Utils.unsignedIntegerToByteArray(
          props.legacyUserId,
          3,
        );
        if (
          selectedUser.current.user_type.user_type_id ==
          Types.USER_TYPES.AppUser
        ) {
          let byteArraydisabledUId = Utils.unsignedIntegerToByteArray(
            selectedUser.current.legacy_user_id,
            3,
          );
          bleProtocol
            .doTheJob(
              {timeout: 10 * 1000},
              peripheral,
              passToByteArray,
              byteArrayUId,
              LegacyBleTypes.BLE_COMMANDS.BlackListPut,
              [0x00],
              byteArraydisabledUId,
            )
            .then(res => {
              // console.log('resolved with %', JSON.stringify(res));
              bleProtocol.disconnect();
              if (
                res == LegacyBleTypes.DEVICE_RESPS.OK ||
                res == LegacyBleTypes.DEVICE_RESPS.AddedBefore ||
                res == LegacyBleTypes.DEVICE_RESPS.OKLegacy
              ) {
                updateUserServer(
                  null,
                  selectedUser.current.legacy_user_id,
                  false,
                  null,
                );
              } else {
                throw res;
              }
            })
            .catch(err => {
              setModalMsgState(2);
              setTimeout(() => {
                setResponsesModal(false);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].resetFactoryTimeout,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }, 1000);
              // console.log('err in disable:', err);
              // this.moduleManager.hide('waiting');
              if (err == 'Timeout') {
                // this.moduleManager.show('no internet', 2);
              } else {
                // this.moduleManager.show('error', 2);
              }
              bleProtocol.disconnect();
            });
        } else {
          let recursiveDisabling = (current, ...args) => {
            return new Promise((resolve, reject) => {
              if (args.length > 0) {
                resolve = args[0];
                reject = args[1];
              }
              // console.log(
              //   'length of the array is: %',
              //   selectedUser.current.item.rf_user_info.legacy_remote_ids.length,
              // );
              // console.log('current: %', current);
              // console.log(
              //   ' current >= length ? --> %',
              //   current >=
              //     selectedUser.current.item.rf_user_info.legacy_remote_ids.length,
              // );
              if (
                current >=
                selectedUser.current.rf_user_info.legacy_remote_ids.length
              ) {
                bleProtocol.disconnect();
                return resolve(LegacyBleTypes.DEVICE_RESPS.OK);
              }
              let byteArraydisabledUId = Utils.unsignedIntegerToByteArray(
                selectedUser.current.rf_user_info.legacy_remote_ids[current],
                3,
              );
              // console.log('password======:', passToByteArray);
              // console.log('owenr id======:', byteArrayUId);
              // console.log('remove user======:', byteArraydisabledUId);
              bleProtocol
                .doTheJob(
                  {timeout: 10 * 1000},
                  peripheral,
                  passToByteArray,
                  byteArrayUId,
                  LegacyBleTypes.BLE_COMMANDS.BlackListPut,
                  [0x00],
                  byteArraydisabledUId,
                )
                .then(res => {
                  // console.log('resolved % with %', current, JSON.stringify(res));
                  if (
                    res == LegacyBleTypes.DEVICE_RESPS.OK ||
                    res == LegacyBleTypes.DEVICE_RESPS.AddedBefore
                  ) {
                    return recursiveDisabling(current + 1, resolve, reject);
                  } else {
                    return recursiveDisabling(current, resolve, reject);
                  }
                })
                .catch(err => {
                  bleProtocol.disconnect();
                  reject(err);
                });
            });
          };
          recursiveDisabling(0)
            .then(res => {
              // console.log('res from blue:', res);
              updateUserServer(
                null,
                selectedUser.current.rf_user_info.legacy_remote_ids,
                false,
                null,
              );
            })
            .catch(error => {
              // console.log('err from blue:', err);
              setModalMsgState(2);
              setTimeout(() => {
                setResponsesModal(false);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].resetFactoryTimeout,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }, 1000);
            });
        }
      })
      .catch(error => {
        // console.log('err in ping:', err);
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
          setModalMsgState(0);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }, 2000);
      });
  };
  const addUserModal = () => {
    return (
      <Blur_Modal_New
        visible={addUserModalValue}
        onClcoseClick={() => {
          setAddUserModalValue(false);
        }}
        onOutsideClickHandler={() => {
          setAddUserModalValue(false);
        }}
        iconName={'account-plus-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.addUserMOdalContainer}>
            <View style={styles.tabContainer}>
              <View style={styles.tabHeader}>
                {permissions.current &&
                props.route.params.modelId !== 5 &&
                props.route.params.modelId !== 3 &&
                props.route.params.protocolType !== 1 &&
                permissions.current.add_rf ? (
                  <Pressable
                    onPress={() => {
                      setIsTabSelected(1);
                    }}
                    android_ripple={{
                      color: Types.COLORS.hexLightGreen,
                      foreground: true,
                    }}
                    style={({pressed}) => [
                      styles.remoteUserBtn,
                      {
                        borderBottomWidth: isTabSelected == 0 ? 0 : 2,
                        borderBottomColor:
                          isTabSelected == 0
                            ? '#ffffff'
                            : Types.COLORS.hexLightGreen,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.addAccessHeader,
                        {
                          fontFamily: Types.FONTS[props.language],
                          fontSize: props.language == 0 ? wp(3.6) : wp(2.8),
                        },
                      ]}>
                      {Constants.TXTS[props.language].remoteUser}
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => {
                    setIsTabSelected(0);
                  }}
                  android_ripple={{
                    color: Types.COLORS.hexLightGreen,
                    foreground: true,
                  }}
                  style={({pressed}) => [
                    styles.appUserBtn,
                    {
                      borderBottomWidth: isTabSelected == 0 ? 2 : 0,
                      width:
                        props.route.params.protocolType != 1 &&
                        props.route.params.modelId !== 5 &&
                        props.route.params.modelId !== 3
                          ? '50%'
                          : '100%',
                      borderBottomColor:
                        isTabSelected == 0
                          ? Types.COLORS.hexLightGreen
                          : '#ffffff',
                    },
                  ]}>
                  <Text
                    style={[
                      styles.addAccessHeader,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {Constants.TXTS[props.language].appUser}
                  </Text>
                </Pressable>
              </View>
              <Input
                autoComplete={'name-family'}
                rtl={props.language == 0 ? true : false}
                canvaStyle={styles.inputCanvaStyle}
                style={styles.appUserInputStyle}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                // style={{width: '90%', height: '20%', borderWidth: 1}}
                textInputStyle={{fontSize: wp(3.5)}}
                editableInput={true}
                txtFocus={true}
                placeholderTextColor={Types.COLORS.hexLightGrey}
                placeholder={
                  isTabSelected == 0
                    ? Constants.TXTS[props.language].contactPhone
                    : Constants.TXTS[props.language].remoteExample
                }
                keyboardType={isTabSelected == 0 ? 'email-address' : 'default'}
                font={Types.FONTS[props.language]}
                returnKeyType="done"
                selectionColor={Types.COLORS.hexDarkBlue}
                onChangeText={user => {
                  if (isTabSelected == 0) {
                    setUserIdentifier(user);
                  } else {
                    setRemoteUserIdentifier(user);
                  }
                }}
                value={
                  isTabSelected == 0 ? userIdentifier : remoteUserIdentifier
                }
                // iconName="user"
                // iconSize={wp(7)}
                // iconColor={Types.COLORS.hexDarkBlue}
              />
              <View style={styles.tabFotter}>
                <Pressable
                  onPress={() => {
                    setAddUserModalValue(false);
                  }}
                  android_ripple={{
                    color: Types.COLORS.hexLightGreen,
                    foreground: true,
                  }}
                  style={({pressed}) => [
                    styles.remoteUserBtn,
                    {
                      // backgroundColor: Types.COLORS.hexRed,
                      borderTopLeftRadius: 0,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.addAccessHeader,
                      {
                        fontFamily: Types.FONTS[props.language],
                        color: Types.COLORS.hexRedBadge,
                        fontSize: wp(3.8),
                      },
                    ]}>
                    {Constants.TXTS[props.language].cancel}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    if (isTabSelected == 0) {
                      handleConfirmAppUser(null, userIdentifier, false);
                    } else {
                      handleRemoteUSer();
                    }
                  }}
                  android_ripple={{
                    color: Types.COLORS.hexLightGreen,
                    foreground: true,
                  }}
                  style={({pressed}) => [
                    styles.appUserBtn,
                    {
                      // backgroundColor: Types.COLORS.hexLightGreen,
                      borderTopRightRadius: 0,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.addAccessHeader,
                      {
                        fontFamily: Types.FONTS[props.language],
                        color: Types.COLORS.hexLightGreen,
                        fontSize: wp(3.8),
                      },
                    ]}>
                    {Constants.TXTS[props.language].confirm}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        }
      />
    );
  };
  const addRoleHandler = id => {
    let idx = adminAccessList.map(item => item.id).indexOf(id);
    let tmpAdminRoles = [...adminAccessList];
    tmpAdminRoles[idx].selected = !tmpAdminRoles[idx].selected;
    setAdminAccessList([...tmpAdminRoles]);
  };
  const phoenixAdminRole = () => {
    return (
      <Blur_Modal_New
        visible={adminModal}
        onClcoseClick={() => {
          addAdminModal(false);
        }}
        onOutsideClickHandler={() => {
          addAdminModal(false);
        }}
        iconName={'account-edit-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.menuModalContainer}>
            <Text
              style={[
                styles.adminAccessHeader,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].addAccessToAdmin}
            </Text>
            <FlatList
              style={styles.adminRoleList}
              data={adminAccessList}
              renderItem={({item, index}) => (
                <TouchableOpacity
                  style={[
                    styles.adminAccessWrapper,
                    {flexDirection: props.language ? 'row' : 'row-reverse'},
                  ]}
                  onPress={() => addRoleHandler(item.id)}>
                  <Text
                    style={[
                      styles.adminAccessTitle,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {props.language == 0 ? item.title.fa : item.title.en}
                  </Text>
                  {item.selected ? (
                    <IconI
                      name={'radio-button-on'}
                      color={Types.COLORS.hexDarkGreen}
                      size={wp(7)}
                    />
                  ) : (
                    <IconI
                      name={'radio-button-off'}
                      color={Types.COLORS.hexLightGrey}
                      size={wp(7)}
                    />
                  )}
                </TouchableOpacity>
              )}
              keyExtractor={item => item.id}
            />
            <NeuMorphButton
              innerStyle={styles.adminAccessBtn}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              onPress={confirmAdminRoles}
              itemSelected={true}
              text={Constants.TXTS[props.language].confirm}
              text2={''}
              customTxtStyle={{
                size: wp(4),
                x: wp(30),
                y: wp(6),
              }}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: Types.FONTS[props.language],
              // }}
              // buttonText={Constants.TXTS[props.language].confirm}
            />
          </View>
        }
      />
    );
  };
  const confirmAdminRoles = () => {
    // console.log('roles:', adminAccessList);
    addAdminModal(false);
    setResponsesModal(true);
    setModalMsgState(0);
    setUserAccessLvlOnBluetooth();
  };
  const setUserAccessLvlOnBluetooth = () => {
    PingAPI()
      .then(res => {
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
          PhoenixBleTypes.COMMAND_ID.CHANGE_ROLE,
          2,
        );
        let userId = Utils.unsignedIntegerToByteArrayWithoutReverse(
          selectedUser.current.legacy_user_id,
          3,
        );
        let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
          localIdRedux,
          2,
        );
        // console.log('adminAccessList:', adminAccessList);
        let initialPermissions = 0;
        if (selectedRole.current == 1) {
          for (let i in adminAccessList) {
            initialPermissions =
              initialPermissions | (adminAccessList[i].selected << i);
          }
        }
        // console.log('permission:', permissions);
        let permissionByteArr = Utils.unsignedIntegerToByteArrayWithoutReverse(
          initialPermissions,
          3,
        );
        let roleId = Utils.unsignedIntegerToByteArrayWithoutReverse(
          selectedRole.current,
          1,
        );
        let extraPayload = new Uint8Array([
          ...localId,
          ...userId,
          ...roleId,
          ...permissionByteArr,
        ]);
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
            // console.log(
            //   'phoenix change user status resolved with %',
            //   JSON.stringify(blueResponse),
            // );
            MessageHandler.MessageCreator(blueResponse.status, props.language)
              .then(messageObj => {
                bleProtocol.disconnect();
                if (messageObj.status) {
                  setUserAccessLvlOnServer(null);
                } else {
                  setModalMsgState(2);
                  setResponsesModal(false);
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
                setModalMsgState(2);
                setResponsesModal(false);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].notInRange,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              });
            // if (PhoenixBleTypes.STATUS_CODE.CONFIRM == blueResponse.status) {
            //   bleProtocol.disconnect();
            //   setUserAccessLvlOnServer(null);
            // } else if (
            //   PhoenixBleTypes.STATUS_CODE.NO_PERMISSION == blueResponse.status
            // ) {
            //   phoenixMsgHandler(Constants.ERRORS[props.language].noPermission);
            // } else {
            //   phoenixMsgHandler(
            //     Constants.ERRORS[props.language].somethingWrong,
            //   );
            // }
          })
          .catch(error => {
            // console.log('err in disable user phoneix:', err);
            bleProtocol.disconnect();
            setModalMsgState(2);
            setTimeout(() => {
              setResponsesModal(false);
            }, 1000);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].notInRange,
              props: {
                rtl: !props.language ? true : false,
                font: props.language,
              },
            });
          });
      })
      .catch(error => {
        // console.log('err in ping:', err);
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
        }, 2000);
      });
  };
  const setUserAccessLvlOnServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('adminAccessList', adminAccessList);
    ChangeUserRole(
      token,
      props.route.params.actionGrpId,
      selectedUser.current.user_id,
      selectedUser.current.pub,
      selectedRole.current,
      adminAccessList,
    )
      .then(response => {
        // console.log('response~~~~~~~~~:', response);
        if (response.statusCode == '200') {
          setModalMsgState(1);
          setUpdate(prev => !prev);
          setTimeout(() => {
            setResponsesModal(false);
            // handleSwipeRow(selectedUser.current, swipeListRef.current);
          }, 1000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                setUserAccessLvlOnServer(response.data.access_token);
              }
            })
            .catch(error => {
              setModalMsgState(3);
              setTimeout(() => {
                setResponsesModal(false);
                Toast.show({
                  type: 'HoomError',
                  text1:
                    props.language == 0
                      ? response.message.fa
                      : response.message.en,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }, 2000);
              // console.log('err in get token', err);
            });
        } else {
          setModalMsgState(3);
          setTimeout(() => {
            setResponsesModal(false);
            Toast.show({
              type: 'HoomError',
              text1:
                props.language == 0 ? response.message.fa : response.message.en,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
          }, 2000);
        }
      })
      .catch(error => {
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].somethingWrong,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }, 2000);
        // console.log('err in fetchinf access list:', err);
      });
  };
  const fetchUserRoles = newAccessToken => {
    // console.log('pub:', selectedUser.current.item.pub);
    // console.log('user id:', selectedUser.current.item.user_id);
    // console.log('action grp id:', props.route.params.actionGrpId);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetUserRole(
      token,
      props.route.params.actionGrpId,
      selectedUser.current.user_id,
      selectedUser.current.pub,
    )
      .then(response => {
        // console.log('response~~~~~~~~~:', response.data.permissions);
        if (response.statusCode == '200') {
          setAdminAccessList(response.data.permissions);
          setMenuModalValue(false);
          addAdminModal(true);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                fetchUserRoles(response.data.access_token);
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
        // console.log('err in fetchinf access list:', err);
      });
  };
  const calculateFromTime = fromTime => {
    let fromHour = Math.floor(fromTime / 60);
    let fromMinutes = fromTime % 60;
    return `${fromHour}:${fromMinutes}`;
  };
  const calculateToTime = toTime => {
    let toHour = Math.floor(toTime / 60);
    let toMinutes = toTime % 60;
    return `${toHour}:${toMinutes}`;
  };
  const handleSortTypeSelection = idx => {
    // console.log('list befor sort:', initialUserList.current);
    let tmpArray = [...accessListArray];
    switch (idx) {
      case 0:
        tmpArray.sort((a, b) => a.invited_at - b.invited_at);
        break;
      case 1:
        tmpArray.sort((a, b) => b.invited_at - a.invited_at);
        break;
      case 2:
        tmpArray.sort((a, b) => b.remaining_days - a.remaining_days);
        break;
      case 3:
        tmpArray.sort((a, b) => a.remaining_days - b.remaining_days);
        break;
    }
    // console.log('list after sort:', initialUserList.current);
    setAccessListArray([...tmpArray]);
    setSortType(idx);
    setSortingModal(false);
  };
  const sortModal = () => {
    const {language} = props;
    const sortStyles = {
      btnStyle: {
        flexDirection: language ? 'row-reverse' : 'row',
      },
    };
    return (
      <Absolute_Modal
        visible={sortingModal}
        onOutsideClickHandler={() => {
          setSortingModal(false);
        }}
        wrapperStyle={props.language ? styles.enSortStyle : styles.faSortStyle}
        content={
          <View style={styles.sortWrapper}>
            <Text
              style={[
                styles.sortHeader,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].sortHeader}
            </Text>
            <View
              style={[
                styles.sortBodyWrapper,
                {alignItems: props.language ? 'flex-start' : 'flex-end'},
              ]}>
              <Text
                style={[
                  styles.sortBodyTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].dateCreatedHeaderTxt}
              </Text>
              <TouchableOpacity
                onPress={() => handleSortTypeSelection(0)}
                style={[styles.modalTouch, sortStyles.btnStyle]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].oldestFirst}
                </Text>
                {sortType == 0 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleSortTypeSelection(1)}
                style={[styles.modalTouch, sortStyles.btnStyle]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].newestFirst}
                </Text>
                {sortType == 1 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
              <Text
                style={[
                  styles.sortBodyTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].timeRemainingHeaderTxt}
              </Text>
              <TouchableOpacity
                onPress={() => handleSortTypeSelection(2)}
                style={[styles.modalTouch, sortStyles.btnStyle]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].mostToLeast}
                </Text>
                {sortType == 2 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleSortTypeSelection(3)}
                style={[styles.modalTouch, sortStyles.btnStyle]}>
                <Text
                  style={[
                    styles.modalTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].leastToMost}
                </Text>
                {sortType == 3 ? (
                  <IconI
                    name={'radio-button-on'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGreen}
                  />
                ) : (
                  <IconI
                    name={'radio-button-off'}
                    size={wp(6)}
                    color={Types.COLORS.hexLightGrey}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        }
      />
    );
  };
  const filterModal = () => {
    const {language} = props;
    const filterStyles = {
      viewWrapper: {
        flexDirection: language ? 'row' : 'row-reverse',
      },
    };
    return (
      <Filter_Modal
        visible={filterModalValue}
        onClcoseClick={() => {
          setFilterModalValue(false);
        }}
        onOutsideClickHandler={() => {
          setFilterModalValue(false);
        }}
        wrapperStyle={{width: wp(90), height: wp(130)}}
        content={
          <View style={styles.filterModalWrapper}>
            <View
              style={[styles.filterHeaderWrapper, filterStyles.viewWrapper]}>
              <Text
                style={[
                  styles.filterHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].filterHeader}
              </Text>
              <TouchableOpacity onPress={() => setFilterModalValue(false)}>
                <Icon
                  name={'x-circle'}
                  size={wp(8)}
                  color={Types.COLORS.hexRedBadge}
                />
              </TouchableOpacity>
            </View>
            <View
              style={[styles.filterNumberWrapper, filterStyles.viewWrapper]}>
              <TouchableOpacity
                onPress={() => {
                  hasFilter.current = false;
                  numberOfFilters = 0;
                  setFilterArray([...initialFilterArray]);
                }}>
                <Text
                  style={[
                    styles.filterHeaderTxt,
                    {
                      fontFamily: Types.FONTS[props.language],
                      color: Types.COLORS.hexLightGreen,
                    },
                  ]}>
                  {Constants.TXTS[props.language].clearFilters}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.filtersWrapper]}>
              <FlatList
                data={filterArray}
                renderItem={renderFilters}
                keyExtractor={item => item.id.toString()}
              />
            </View>
            <NeuMorphButton
              loadingStyle={styles.loadingStyle}
              loading={filterLoading}
              onPress={performFilter}
              innerStyle={styles.applyFilterBtn}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              text={Constants.TXTS[props.language].applyFilter}
              text2={''}
              customTxtStyle={{
                // color: Types.COLORS.black,
                size: wp(3.5),
                x: wp(32),
                y: wp(7),
              }}
              itemSelected={true}
              // textstyle={{
              //   fontSize: wp(3.5),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: Types.FONTS[props.language],
              // }}
              // buttonText={Constants.TXTS[props.language].applyFilter}
            />
          </View>
        }
      />
    );
  };
  const performFilter = async () => {
    console.log('filterArray:', JSON.stringify(filterArray));
    setFilterLoading(true);
    let tmpArray = [...initialUserList.current];
    for (let i of filterArray) {
      // console.log('i:', i);
      if (i.featureSelected || i.completelySelected) {
        // console.log('inside condition');
        tmpArray = await applyFilterOnArray(tmpArray, i);
        // console.log('resolved array:', tmpArray);
      }
    }
    if (tmpArray.length == 0) {
      setEmptyFilter.current = true;
    } else {
      setEmptyFilter.current = false;
    }
    if (tmpArray.length != initialUserList.current.length) {
      hasFilter.current = true;
    } else {
      hasFilter.current = false;
    }
    // console.log('tmpArray.length:', tmpArray.length);
    // console.log('has filter before set:', hasFilter.current);
    // console.log('number:', numberOfFilters);
    setAccessListArray([...tmpArray]);
    setFilterLoading(false);
    setFilterModalValue(false);
  };
  const applyFilterOnArray = (array, filter) => {
    // console.log('server array:', array);
    // console.log('filter:', filter);
    // console.log('numberOfFilters.current', numberOfFilters);
    let tmpArr;
    return new Promise((resolve, reject) => {
      switch (filter.id) {
        case 0:
          tmpArr = array.filter(
            item => item.remote_access == filter.body[0].selected,
          );
          resolve(tmpArr);
          break;
        case 1:
          // console.log('filter.body:', filter.body);
          if (filter.body[0].selected && filter.body[1].selected) {
            resolve(array);
          } else {
            for (let i of filter.body) {
              if (i.selected) {
                tmpArr = array.filter(
                  item => item.user_type.user_type_id == i.userTypeId,
                );
              }
            }
            resolve(tmpArr);
          }
          break;
        case 2:
          // console.log('filter.body:', filter.body);
          if (
            filter.body[0].selected &&
            filter.body[1].selected &&
            filter.body[2].selected
          ) {
            resolve(array);
          } else {
            for (let i of filter.body) {
              // console.log('i:', i);
              if (i.selected) {
                tmpArr = array.filter(
                  item =>
                    item.user_access_role.user_access_role_id == i.accessRoleId,
                );
              }
            }
            resolve(tmpArr);
          }
          break;
        case 3:
          // console.log('filter.body:', filter.body);
          if (filter.body[0].selected && filter.body[1].selected) {
            resolve(array);
          } else {
            for (let i of filter.body) {
              // console.log('i:', i);
              if (i.selected) {
                tmpArr = array.filter(item => item.is_enable == i.isEnable);
              }
            }
            resolve(tmpArr);
          }
          break;
        case 4:
          // console.log('filter.body:', filter.body);
          for (let i of filter.body) {
            // console.log('i:', i);
            if (i.selected) {
              if (i.id == 0) {
                tmpArr = array.filter(
                  item => item.remaining_days == i.remainingDays,
                );
              } else {
                tmpArr = array.filter(
                  item => item.remaining_days <= i.remainingDays,
                );
              }
            }
          }
          resolve(tmpArr);
          break;
      }
    });
  };
  const renderFilters = ({item}) => {
    // console.log('inside render item body:', item);
    // console.log('inside render item len:', item.body);
    const {language} = props;
    const animatedBtnStyle = {
      viewWrapper: {
        flexDirection: !language ? 'row' : 'row-reverse',
        height: wp(8 * item.body.length) / item.body.length,
      },
    };
    return (
      <AnimatedButton
        canvaStyle={styles.filterBtnCanvaStyle}
        style={{
          marginHorizontal: wp(9),
        }}
        // style={styles.insideModalFilterContainer}
        textstyle={{
          fontSize: wp(4),
          color: Types.COLORS.hexDarkBlue,
          fontFamily: Types.FONTS[props.language],
        }}
        dataLen={item.body.length}
        rtl={props.language == 0 ? true : false}
        packageName={'Feather'}
        iconname={
          item.featureSelected
            ? 'minus-square'
            : item.completelySelected
            ? 'check-square'
            : 'square'
        }
        iconsize={wp(6)}
        iconcolor={
          item.featureSelected
            ? Types.COLORS.hexLightGreen
            : item.completelySelected
            ? Types.COLORS.hexLightGreen
            : Types.COLORS.hexDarkBlue
        }
        buttonText={item.title}>
        {item.body.map(bodyItem => {
          return (
            <TouchableOpacity
              key={bodyItem.id.toString()}
              activeOpacity={0.5}
              onPress={() => handleFilterSelected(item, bodyItem)}
              style={[styles.filterBtnWrapper, animatedBtnStyle.viewWrapper]}>
              <Text
                style={[
                  styles.filterBtnTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {bodyItem.title}
              </Text>
              <Icon
                name={bodyItem.selected ? 'check-square' : 'square'}
                color={
                  bodyItem.selected
                    ? Types.COLORS.hexLightGreen
                    : Types.COLORS.hexDarkBlue
                }
                size={wp(5)}
              />
            </TouchableOpacity>
          );
        })}
      </AnimatedButton>
    );
  };
  const handleFilterSelected = useCallback(
    (item, bodyItem) => {
      // console.log('item:', item);
      // console.log('bodyItem:', bodyItem);
      let tmpArray = [...filterArray];
      let numOfTrue = 0;
      for (let i of tmpArray) {
        if (i.id == item.id) {
          for (let j of i.body) {
            if (j.id == bodyItem.id) {
              j.selected = !j.selected;
              if (j.selected) {
                numberOfFilters += 1;
              } else {
                numberOfFilters -= 1;
              }
            }
            if (item.id == 4 && j.id != bodyItem.id) {
              j.selected = false;
            }
            if (j.selected) {
              numOfTrue += 1;
            }
          }
          switch (numOfTrue) {
            case i.body.length:
              i.featureSelected = false;
              i.completelySelected = true;
              break;
            case 0:
              i.completelySelected = false;
              i.featureSelected = false;
              break;
            default:
              i.featureSelected = true;
              i.completelySelected = false;
          }
        }
      }
      // console.log('tmp array:', JSON.stringify(tmpArray));
      setFilterArray([...tmpArray]);
    },
    [filterArray],
  );
  const menuModal = () => {
    const {language} = props;
    const menuStyle = {
      subParentStyle: {
        flexDirection: language == 0 ? 'row-reverse' : 'row',
      },
      parentInfoStyle: {
        alignItems: language == 0 ? 'flex-start' : 'flex-end',
      },
      remoteAccessWrapperStyle: {
        flexDirection: language ? 'row-reverse' : 'row',
      },
    };
    return (
      <Blur_Modal_New
        visible={MenuModalValue}
        onClcoseClick={() => {
          setMenuModalValue(false);
        }}
        onOutsideClickHandler={() => {
          setMenuModalValue(false);
        }}
        iconName={'account-edit-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View
            style={[
              styles.menuModalContainer,
              {
                height: !isRemote ? hp(83) : hp(70),
              },
            ]}>
            <ScrollView nestedScrollEnabled={true} persistentScrollbar={true}>
              <View style={styles.parentWrapper}>
                <Text
                  style={[
                    styles.accessLvlTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].invitedUserInfo}
                </Text>
                <Text
                  style={[
                    styles.parentTxtStyle,
                    {
                      fontFamily: Types.FONTS[props.language],
                      fontSize: wp(3.5),
                    },
                  ]}>
                  {selectedUser.current
                    ? selectedUser.current.user_type.user_type_id == 0
                      ? selectedUser.current.profile.display_name
                      : selectedUser.current.custom_user_nick_name
                    : ''}
                </Text>
              </View>
              <View
                style={[
                  styles.subParentWrapper,
                  {flexDirection: language == 0 ? 'row-reverse' : 'row'},
                ]}>
                <Text
                  style={[
                    styles.accessLvlTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].parentDetails}
                </Text>
                <View
                  style={[
                    styles.parentInfo,
                    {alignItems: language == 0 ? 'flex-start' : 'flex-end'},
                  ]}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.parentTxtStyle,
                      {
                        fontFamily: Types.FONTS[props.language],
                        fontSize: wp(3.5),
                      },
                    ]}>
                    {parentInfo.current.name}
                  </Text>
                  <Text
                    style={[
                      styles.parentTxtStyle,
                      {
                        fontFamily: Types.FONTS[props.language],
                        fontSize: wp(3.4),
                      },
                    ]}>
                    {parentInfo.current.info}
                  </Text>
                </View>
              </View>
              {selectedUser.current ? (
                <AnimatedButton
                  canvaStyle={styles.accessModalBtnWrapper}
                  style={{
                    // width: wp(85),
                    // height: wp(18),
                    // alignSelf: 'center',
                    marginHorizontal: wp(9),
                    // marginTop: wp(4),
                    // backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  }}
                  // style={{
                  //   marginHorizontal: wp(9),
                  //   marginBottom: wp(7),
                  //   backgroundColor: Types.COLORS.hexWhite,
                  // }}
                  textstyle={{
                    fontSize: wp(4),
                    color: Types.COLORS.hexDarkBlue,
                    fontFamily: Types.FONTS[props.language],
                  }}
                  dataLen={
                    selectedUser.current.access_time.is_limited
                      ? props.route.params.protocolType == 3
                        ? 9
                        : 7
                      : 2
                  }
                  rtl={props.language == 0 ? true : false}
                  packageName={'Material'}
                  iconname={'clock-outline'}
                  iconsize={wp(6)}
                  iconcolor={Types.COLORS.hexDarkBlue}
                  buttonText={Constants.TXTS[props.language].remainingTimeText}
                  // children={
                  //   selectedUser.current.item.access_time.is_limited ? (
                  //     <View style={styles.accessTimeWrapper}>
                  //       {props.route.params.protocolType == 3 ? (
                  //         <View
                  //           style={[
                  //             styles.remoteAccessWrapper,
                  //             {
                  //               flexDirection:
                  //                 props.language == 0 ? 'row-reverse' : 'row',
                  //             },
                  //           ]}>
                  //           <Text
                  //             style={[
                  //               styles.timeAccessInfoTxt,
                  //               {fontFamily: Types.FONTS[props.language]},
                  //             ]}>
                  //             {Constants.TXTS[props.language].remoteAccess}
                  //           </Text>
                  //           <View
                  //             style={[
                  //               styles.onOffCircle,
                  //               {
                  //                 backgroundColor: selectedUser.current.item
                  //                   .remote_access
                  //                   ? Types.COLORS.hexLightGreen
                  //                   : Types.COLORS.hexRedBadge,
                  //               },
                  //             ]}
                  //           />
                  //         </View>
                  //       ) : null}
                  //       <View
                  //         style={[
                  //           styles.remoteAccessWrapper,
                  //           {
                  //             flexDirection:
                  //               props.language == 0 ? 'row-reverse' : 'row',
                  //           },
                  //         ]}>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {fontFamily: Types.FONTS[props.language]},
                  //           ]}>
                  //           {Constants.TXTS[props.language].startDateTxt}
                  //         </Text>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {
                  //               fontFamily: Types.FONTS[props.language],
                  //               color: Types.COLORS.hexLightGrey,
                  //             },
                  //           ]}>
                  //           {props.language == 0
                  //             ? moment(
                  //                 selectedUser.current.item.access_time.from_date
                  //                   .substring(
                  //                     0,
                  //                     selectedUser.current.item.access_time.from_date.indexOf(
                  //                       'T',
                  //                     ),
                  //                   )
                  //                   .replace(/-/g, '/'),
                  //                 'YYYY/MM/DD',
                  //               )
                  //                 .locale('fa')
                  //                 .format('YYYY/MM/DD')
                  //             : selectedUser.current.item.access_time.from_date.substring(
                  //                 0,
                  //                 selectedUser.current.item.access_time.from_date.indexOf(
                  //                   'T',
                  //                 ),
                  //               )}
                  //         </Text>
                  //       </View>
                  //       <View
                  //         style={[
                  //           styles.remoteAccessWrapper,
                  //           {
                  //             flexDirection:
                  //               props.language == 0 ? 'row-reverse' : 'row',
                  //           },
                  //         ]}>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {fontFamily: Types.FONTS[props.language]},
                  //           ]}>
                  //           {Constants.TXTS[props.language].endDateTxt}
                  //         </Text>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {
                  //               fontFamily: Types.FONTS[props.language],
                  //               color: Types.COLORS.hexLightGrey,
                  //             },
                  //           ]}>
                  //           {props.language == 0
                  //             ? moment(
                  //                 selectedUser.current.item.access_time.to_date
                  //                   .substring(
                  //                     0,
                  //                     selectedUser.current.item.access_time.to_date.indexOf(
                  //                       'T',
                  //                     ),
                  //                   )
                  //                   .replace(/-/g, '/'),
                  //                 'YYYY/MM/DD',
                  //               )
                  //                 .locale('fa')
                  //                 .format('YYYY/MM/DD')
                  //             : selectedUser.current.item.access_time.to_date.substring(
                  //                 0,
                  //                 selectedUser.current.item.access_time.to_date.indexOf(
                  //                   'T',
                  //                 ),
                  //               )}
                  //         </Text>
                  //       </View>
                  //       <View
                  //         style={[
                  //           styles.remoteAccessWrapper,
                  //           {
                  //             flexDirection:
                  //               props.language == 0 ? 'row-reverse' : 'row',
                  //           },
                  //         ]}>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {fontFamily: Types.FONTS[props.language]},
                  //           ]}>
                  //           {Constants.TXTS[props.language].startTimeTxt}
                  //         </Text>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {
                  //               fontFamily: Types.FONTS[props.language],
                  //               color: Types.COLORS.hexLightGrey,
                  //             },
                  //           ]}>
                  //           {calculateFromTime(
                  //             selectedUser.current.item.access_time
                  //               .from_day_time,
                  //           )}
                  //           {/* {format(
                  //             selectedUser.current.item.access_time
                  //               .from_day_time,
                  //             'h:mm a',
                  //           )} */}
                  //         </Text>
                  //       </View>
                  //       <View
                  //         style={[
                  //           styles.remoteAccessWrapper,
                  //           {
                  //             flexDirection:
                  //               props.language == 0 ? 'row-reverse' : 'row',
                  //           },
                  //         ]}>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {fontFamily: Types.FONTS[props.language]},
                  //           ]}>
                  //           {Constants.TXTS[props.language].endTimeTxt}
                  //         </Text>
                  //         <Text
                  //           style={[
                  //             styles.timeAccessInfoTxt,
                  //             {
                  //               fontFamily: Types.FONTS[props.language],
                  //               color: Types.COLORS.hexLightGrey,
                  //             },
                  //           ]}>
                  //           {calculateToTime(
                  //             selectedUser.current.item.access_time.to_day_time,
                  //           )}
                  //           {/* {format(
                  //             selectedUser.current.item.access_time.to_day_time,
                  //             'h:mm a',
                  //           )} */}
                  //         </Text>
                  //       </View>
                  //       <WeekDays
                  //         selectedDays={
                  //           selectedUser.current.item.access_time.week_days
                  //         }
                  //         language={props.language}
                  //         disable={true}
                  //         weekWrapperStyle={{height: '20%'}}
                  //         weekBtnStyle={{
                  //           size: wp(1.9),
                  //           width: wp(11),
                  //           height: wp(12),
                  //           cx: wp(5),
                  //           cy: wp(6),
                  //           r: wp(9) / 2,
                  //         }}
                  //       />
                  //     </View>
                  //   ) : (
                  //     <View style={styles.accessTimeUnlimitedWrapper}>
                  //       <Text style={styles.unlimitedTxtStyle}>
                  //         {`${Constants.TXTS[props.language].credit}  ∞`}
                  //       </Text>
                  //     </View>
                  //   )
                  // }
                >
                  {selectedUser.current.access_time.is_limited ? (
                    <View style={styles.accessTimeWrapper}>
                      {props.route.params.protocolType == 3 ? (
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
                                backgroundColor: selectedUser.current
                                  .remote_access
                                  ? Types.COLORS.hexLightGreen
                                  : Types.COLORS.hexRedBadge,
                              },
                            ]}
                          />
                        </View>
                      ) : null}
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
                          {props.language == 0
                            ? moment(
                                selectedUser.current.access_time.from_date
                                  .substring(
                                    0,
                                    selectedUser.current.access_time.from_date.indexOf(
                                      'T',
                                    ),
                                  )
                                  .replace(/-/g, '/'),
                                'YYYY/MM/DD',
                              )
                                .locale('fa')
                                .format('YYYY/MM/DD')
                            : selectedUser.current.access_time.from_date.substring(
                                0,
                                selectedUser.current.access_time.from_date.indexOf(
                                  'T',
                                ),
                              )}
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
                          {props.language == 0
                            ? moment(
                                selectedUser.current.access_time.to_date
                                  .substring(
                                    0,
                                    selectedUser.current.access_time.to_date.indexOf(
                                      'T',
                                    ),
                                  )
                                  .replace(/-/g, '/'),
                                'YYYY/MM/DD',
                              )
                                .locale('fa')
                                .format('YYYY/MM/DD')
                            : selectedUser.current.access_time.to_date.substring(
                                0,
                                selectedUser.current.access_time.to_date.indexOf(
                                  'T',
                                ),
                              )}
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
                          {calculateFromTime(
                            selectedUser.current.access_time.from_day_time,
                          )}
                          {/* {format(
                              selectedUser.current.item.access_time
                                .from_day_time,
                              'h:mm a',
                            )} */}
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
                          {calculateToTime(
                            selectedUser.current.access_time.to_day_time,
                          )}
                          {/* {format(
                              selectedUser.current.item.access_time.to_day_time,
                              'h:mm a',
                            )} */}
                        </Text>
                      </View>
                      <WeekDays
                        selectedDays={
                          selectedUser.current.access_time.week_days
                        }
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
              ) : null}
              {props.route.params.protocolType != 1 ? (
                <>
                  <Text
                    style={[
                      styles.accessLvlTxt,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {Constants.TXTS[props.language].usersStatus}
                  </Text>
                  <View style={styles.accessLvlBtnContainer}>
                    <Pressable
                      onPress={() => {
                        if (props.route.params.protocolType == 3) {
                          // console.log('change status');
                          chnagePhoenixUserStatus(true);
                        } else {
                          enableUser();
                        }
                      }}
                      android_ripple={{
                        color: Types.COLORS.hexLightGreen,
                        foreground: true,
                      }}
                      style={({pressed}) => [
                        styles.activeBtn,
                        {
                          backgroundColor: isEnable
                            ? Types.COLORS.hexDarkGreen
                            : Types.COLORS.hexWhiteNeuBg,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.accessLvlInnerTxt,
                          {
                            fontFamily: Types.FONTS[props.language],
                            color: isEnable
                              ? Types.COLORS.hexWhite
                              : Types.COLORS.hexDarkBlue,
                          },
                        ]}>
                        {Constants.TXTS[props.language].activate}
                      </Text>
                    </Pressable>
                    <View style={styles.verticleLine} />
                    <Pressable
                      onPress={() => {
                        if (props.route.params.protocolType == 3) {
                          chnagePhoenixUserStatus(false);
                        } else {
                          disableUser();
                        }
                      }}
                      android_ripple={{
                        color: Types.COLORS.hexLightGreen,
                        foreground: true,
                      }}
                      style={({pressed}) => [
                        styles.deactiveBtn,
                        {
                          backgroundColor: !isEnable
                            ? Types.COLORS.hexDarkGreen
                            : Types.COLORS.hexWhiteNeuBg,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.accessLvlInnerTxt,
                          {
                            fontFamily: Types.FONTS[props.language],
                            color: !isEnable
                              ? Types.COLORS.hexWhite
                              : Types.COLORS.hexDarkBlue,
                          },
                        ]}>
                        {Constants.TXTS[props.language].inActivate}
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : null}
              {!isRemote ? (
                <>
                  <Text
                    style={[
                      styles.accessLvlTxt,
                      {fontFamily: Types.FONTS[props.language]},
                    ]}>
                    {Constants.TXTS[props.language].accessLvl}
                  </Text>
                  <View style={styles.accessLvlBtnContainer}>
                    <Pressable
                      onPress={() => {
                        if (props.route.params.protocolType == 3) {
                          selectedRole.current = 1;
                          fetchUserRoles(null);
                        } else {
                          changeUserRole(1);
                        }
                      }}
                      android_ripple={{
                        color: Types.COLORS.hexLightGreen,
                        foreground: true,
                      }}
                      style={({pressed}) => [
                        styles.adminBtn,
                        {
                          backgroundColor: isAdmin
                            ? Types.COLORS.hexDarkGreen
                            : Types.COLORS.hexWhiteNeuBg,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.accessLvlInnerTxt,
                          {
                            fontFamily: Types.FONTS[props.language],
                            color: isAdmin
                              ? Types.COLORS.hexWhite
                              : Types.COLORS.hexDarkBlue,
                          },
                        ]}>
                        {Constants.TXTS[props.language].admin}
                      </Text>
                    </Pressable>
                    <View style={styles.verticleLine} />
                    <Pressable
                      onPress={() => {
                        if (props.route.params.protocolType == 3) {
                          selectedRole.current = 2;
                          setMenuModalValue(false);
                          confirmAdminRoles();
                        } else {
                          changeUserRole(2);
                        }
                      }}
                      android_ripple={{
                        color: Types.COLORS.hexLightGreen,
                        foreground: true,
                      }}
                      style={({pressed}) => [
                        styles.regularBtn,
                        {
                          backgroundColor: !isAdmin
                            ? Types.COLORS.hexDarkGreen
                            : Types.COLORS.hexWhiteNeuBg,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.accessLvlInnerTxt,
                          {
                            fontFamily: Types.FONTS[props.language],
                            color: !isAdmin
                              ? Types.COLORS.hexWhite
                              : Types.COLORS.hexDarkBlue,
                          },
                        ]}>
                        {Constants.TXTS[props.language].regular}
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : null}
              {selectedUser.current && !isRemote && selectedUser.current.pub ? (
                <NeuMorphButton
                  innerStyle={styles.editAccessBtn}
                  gradientArray={[
                    Types.COLORS.hexLightGreenGradient3,
                    Types.COLORS.hexLightGreenGradient4,
                  ]}
                  onPress={() => {
                    // console.log(
                    //   'selectedUser',
                    //   selectedUser.current.item.profile,
                    // );
                    let identifier =
                      selectedUser.current.profile.phone_number != ''
                        ? selectedUser.current.profile.phone_number
                        : selectedUser.current.profile.email_address;
                    // console.log('identifier in menue:', identifier);
                    // setUserIdentifier(() => identifier);
                    handleConfirmAppUser(null, identifier, true);
                  }}
                  text={Constants.TXTS[props.language].editAccessTime}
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
                  // buttonText={Constants.TXTS[props.language].editAccessTime}
                />
              ) : null}
              <NeuMorphButton
                innerStyle={styles.removeUserBtn}
                gradientArray={[
                  Types.COLORS.hexRedGradient1,
                  Types.COLORS.hexRedGradient2,
                ]}
                onPress={handleRemoveUserBtn}
                text={Constants.TXTS[props.language].removeUser}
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
                // buttonText={Constants.TXTS[props.language].removeUser}
              />
            </ScrollView>
          </View>
        }
      />
    );
  };
  const handleRemoveUserBtn = () => {
    setMenuModalValue(false);
    setDeleteInfo(true);
  };
  const successErrWaitingModal = () => {
    return (
      <Blur_Modal_New
        visible={responsesModal}
        onClcoseClick={() => {
          setResponsesModal(false);
        }}
        iconName={
          modalMsgState == 0
            ? 'account-edit-outline'
            : modalMsgState == 1
            ? 'check'
            : 'close'
        }
        iconSize={wp(9)}
        iconColor={
          modalMsgState == 0
            ? Types.COLORS.hexDarkBlue
            : modalMsgState == 1
            ? Types.COLORS.hexLightGreen
            : Types.COLORS.hexRedBadge
        }
        content={
          modalMsgState == 0 ? (
            <View style={styles.responseWrapper}>
              <Text
                style={[
                  styles.responseHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].pleaseWait}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : modalMsgState == 1 ? (
            <View style={styles.responseWrapper}>
              <Text
                style={[
                  styles.responseHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].userUpdated}
              </Text>
            </View>
          ) : modalMsgState == 2 ? (
            <View style={styles.responseWrapper}>
              <Text
                style={[
                  styles.responseHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].errorOcc}
              </Text>
            </View>
          ) : (
            <View style={styles.responseWrapper}>
              <Text
                style={[
                  styles.responseHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.ERRORS[props.language].networkError}
              </Text>
            </View>
          )
        }
      />
    );
  };
  const deleteUserModal = () => {
    return (
      <Blur_Modal_New
        visible={deleteInfo}
        onClcoseClick={() => {
          setDeleteInfo(false);
        }}
        onOutsideClickHandler={() => {
          setDeleteInfo(false);
        }}
        iconName={'account-remove'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexRedBadge}
        content={
          <View style={styles.deleteWrapper}>
            {selectedUser.current ? (
              <Text
                style={[
                  styles.deleteTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {selectedUser.current.user_type.user_type_id == 0
                  ? Constants.TXTS[props.language].deleteUserTxt
                  : Constants.TXTS[props.language].deleteRemoteTxt}
              </Text>
            ) : null}
            <View style={styles.modalBtnWrapper}>
              <NeuMorphButton
                innerStyle={styles.yesOrNoBtn}
                onPress={() => setDeleteInfo(false)}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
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
                //   // padding: wp(0.5),
                //   color: Types.COLORS.hexRedBadge,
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
                onPress={() => {
                  if (props.route.params.protocolType == 3) {
                    removePhoenixUser();
                  } else {
                    removeUser();
                  }
                }}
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
        }
      />
    );
  };
  const handlePendings = () => {
    if (pendingsNum != 0) {
      props.navigation.navigate('PendingRequestsList', {
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
      });
    } else {
      Toast.show({
        type: 'HoomInfo',
        text1: Constants.ERRORS[props.language].emptyPending,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  const handlePendingPayments = () => {
    if (pendingPayments != 0) {
      setModalLoading(true);
      PingAPI()
        .then(res => {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                let url =
                  'https://phoenix.smarthoom.com/#/userPendingPayments' +
                  '?token=' +
                  response.data.access_token +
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
                      text1:
                        Constants.ERRORS[props.language].errorInCommunication,
                      props: {
                        rtl: props.language == 0 ? true : false,
                        font: props.language,
                      },
                    });
                  }
                });
              }
            })
            .catch(_ => {
              setModalLoading(false);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            });
        })
        .catch(_ => {
          setModalLoading(false);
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
      Toast.show({
        type: 'HoomInfo',
        text1: Constants.ERRORS[props.language].emptyPendingPayments,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  const handleAddUserBtn = () => {
    PingAPI()
      .then(res => {
        if (hasPermission) {
          setAddUserModalValue(true);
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
  const removeUserFromServer = (newAccessToken, ids) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // console.log('pub:', selectedUser.current.item.pub);
    DeleteUser(
      token,
      props.route.params.actionGrpId,
      ids,
      selectedUser.current.pub,
    )
      .then(response => {
        // console.log('remove user response:', response);
        if (response.statusCode == '200') {
          setModalMsgState(1);
          deleteRow(selectedUser.current.key);
          setTimeout(() => {
            setResponsesModal(false);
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
            .catch(error => {
              // console.log('err in get token', err);
              setModalMsgState(2);
              setTimeout(() => {
                setResponsesModal(false);
              }, 1000);
            });
        } else {
          setModalMsgState(2);
          setTimeout(() => {
            setResponsesModal(false);
          }, 1000);
        }
      })
      .catch(error => {
        // console.log('err in qr match:', error);
        setModalMsgState(2);
        setTimeout(() => {
          setResponsesModal(false);
        }, 1000);
      });
  };
  const removePhoenixUser = () => {
    setDeleteInfo(false);
    setResponsesModal(true);
    setModalMsgState(0);
    PingAPI()
      .then(res => {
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
        let deletedUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
          selectedUser.current.legacy_user_id,
          3,
        );
        let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
          localIdRedux,
          2,
        );
        // console.log('selectedUser.current.item:', selectedUser.current.item);
        if (
          selectedUser.current.user_type.user_type_id ==
          Types.USER_TYPES.AppUser
        ) {
          let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
            PhoenixBleTypes.COMMAND_ID.DELETE_USER,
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
            .then(response => {
              // console.log('phoenix delete user resolved with %', response);
              MessageHandler.MessageCreator(response.status, props.language)
                .then(messageObj => {
                  bleProtocol.disconnect();
                  if (messageObj.status) {
                    removeUserFromServer(null, selectedUser.current.user_id);
                  } else {
                    setModalMsgState(2);
                    setResponsesModal(false);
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
                  setModalMsgState(2);
                  setResponsesModal(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].notInRange,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                });
              // if (PhoenixBleTypes.STATUS_CODE.CONFIRM == response.status) {
              //   bleProtocol.disconnect();
              //   removeUserFromServer(null, selectedUser.current.user_id);
              // } else if (
              //   PhoenixBleTypes.STATUS_CODE.NO_PERMISSION == response.status
              // ) {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].noPermission,
              //   );
              // } else if (
              //   PhoenixBleTypes.STATUS_CODE.ADMIN_LACK == response.status
              // ) {
              //   phoenixMsgHandler(
              //     Constants.TXTS[props.language].adminLackErrorInList,
              //   );
              // } else {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].somethingWrong,
              //   );
              // }
            })
            .catch(_ => {
              // console.log('err in remove user:', _);
              phoenixMsgHandler(Constants.ERRORS[props.language].notInRange);
            });
        } else {
          let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
            PhoenixBleTypes.COMMAND_ID.DELETE_PERIPHERAL_USER,
            2,
          );
          // console.log(
          //   'rf user id:',
          //   selectedUser.current.item.rf_user_info.packer_id,
          // );
          // console.log(
          //   'physical add:',
          //   selectedUser.current.item.rf_user_info.physical_addresses,
          // );
          // console.log('local id:', localId);
          let rfUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
            selectedUser.current.rf_user_info.packer_id,
            1,
          );
          //rf user id 1byte
          //localid 2byte
          //steps 1byte
          let extraPayload = new Uint8Array([
            ...rfUserId,
            ...localId,
            ...selectedUser.current.rf_user_info.physical_addresses,
          ]);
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
            .then(response => {
              // console.log('phoenix delete rf user resolved with %', response);
              MessageHandler.MessageCreator(response.status, props.language)
                .then(messageObj => {
                  bleProtocol.disconnect();
                  if (messageObj.status) {
                    removeUserFromServer(
                      null,
                      selectedUser.current.rf_user_info.packer_id,
                    );
                  } else {
                    setModalMsgState(2);
                    setResponsesModal(false);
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
                  setModalMsgState(2);
                  setResponsesModal(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].notInRange,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                });
              // if (PhoenixBleTypes.STATUS_CODE.CONFIRM == response.status) {
              //   bleProtocol.disconnect();
              //   removeUserFromServer(
              //     null,
              //     selectedUser.current.rf_user_info.packer_id,
              //   );
              // } else if (
              //   PhoenixBleTypes.STATUS_CODE.NO_PERMISSION == response.status
              // ) {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].noPermission,
              //   );
              // } else {
              //   phoenixMsgHandler(
              //     Constants.ERRORS[props.language].somethingWrong,
              //   );
              // }
            })
            .catch(_ => {
              // console.log('err in disable user phoneix:', err);
              phoenixMsgHandler(Constants.ERRORS[props.language].notInRange);
            });
        }
      })
      .catch(error => {
        // console.log('err in ping:', err);
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }, 2000);
      });
  };
  const removeUser = () => {
    setDeleteInfo(false);
    setResponsesModal(true);
    setModalMsgState(0);
    PingAPI()
      .then(res => {
        if (
          selectedUser.current.user_type.user_type_id ==
          Types.USER_TYPES.AppUser
        ) {
          removeUserFromServer(null, selectedUser.current.user_id);
        } else {
          const idx = props.devicesArray
            .map(item => item.deviceId)
            .indexOf(props.route.params.deviceId);

          // console.log('idx:', idx);
          let sharedKey = props.devicesArray[idx].sharedKey;
          // console.log('sharedKey:', sharedKey);
          let peripheral = props.devicesArray[idx].peripheral;
          let passToByteArray = new B64().base64ToByteArray(sharedKey);
          let byteArrayUId = Utils.unsignedIntegerToByteArray(
            props.legacyUserId,
            3,
          );

          let recursiveRemoving = (current, ...args) => {
            return new Promise((resolve, reject) => {
              if (args.length > 0) {
                resolve = args[0];
                reject = args[1];
              }
              // console.log(
              //   'length of the array is: %',
              //   selectedUser.current.item.rf_user_info.physical_addresses.length,
              // );
              // console.log('current: %', current);
              // console.log(
              //   ' current >= length ? --> %',
              //   current >=
              //     selectedUser.current.item.rf_user_info.physical_addresses.length,
              // );
              if (
                current >=
                selectedUser.current.rf_user_info.physical_addresses.length
              ) {
                /* this.bleProtocol.disconnect(); */
                return resolve(LegacyBleTypes.DEVICE_RESPS.OK);
              }
              let byteArraydisabledUId = Utils.unsignedIntegerToByteArray(
                selectedUser.current.rf_user_info.physical_addresses[current],
                1,
              );
              // console.log('password:', passToByteArray);
              // console.log('owenr id:', byteArrayUId);
              // console.log('remove user:', byteArraydisabledUId);
              bleProtocol
                .doTheJob(
                  {timeout: 10 * 1000},
                  peripheral,
                  passToByteArray,
                  byteArrayUId,
                  LegacyBleTypes.BLE_COMMANDS.VirtualKeyRemove,
                  byteArraydisabledUId,
                )
                .then(res => {
                  // console.log('resolved % with %', current, JSON.stringify(res));
                  if (
                    res == LegacyBleTypes.DEVICE_RESPS.OK ||
                    res == LegacyBleTypes.DEVICE_RESPS.RemoteCopied
                  ) {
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
                {timeout: 10 * 1000},
                peripheral,
                passToByteArray,
                byteArrayUId,
                LegacyBleTypes.BLE_COMMANDS.VirtualKeyRemoveDone,
              );
            })
            .then(res => {
              // console.log('response in remove is done:', res);
              bleProtocol.disconnect();
              removeUserFromServer(
                null,
                selectedUser.current.rf_user_info.legacy_remote_ids,
              );
            })
            .catch(err => {
              // console.log('tooye error e removeRemote: %', err);
              bleProtocol.disconnect();
              setModalMsgState(2);
              setTimeout(() => {
                setResponsesModal(false);
              }, 1000);
              if (err == 'Timeout') {
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].resetFactoryTimeout,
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
            });
        }
      })
      .catch(error => {
        // console.log('err in ping:', err);
        setModalMsgState(3);
        setTimeout(() => {
          setResponsesModal(false);
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].networkError,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }, 2000);
      });
  };
  const clearFiltersHandler = () => {
    hasFilter.current = false;
    numberOfFilters = 0;
    setFilterArray([...initialFilterArray]);
    setAccessListArray([...initialUserList.current]);
  };
  const searchUsers = text => {
    if (text) {
      if (text.charAt(0) <= '9' && text.charAt(0) >= '0') {
        const newData = initialUserList.current.filter(item => {
          const itemData =
            item.user_type.user_type_id == 0 ? item.profile.phone_number : '';

          const textData = text;

          return itemData.indexOf(textData) > -1;
        });
        if (newData.length == 0) {
          setEmptyFilter.current = true;
        } else {
          setEmptyFilter.current = false;
        }
        setAccessListArray([...newData]);
      } else {
        const newData = initialUserList.current.filter(item => {
          const itemData =
            item.user_type.user_type_id == 0
              ? item.profile.display_name.toUpperCase()
              : item.custom_user_nick_name.toUpperCase();

          const textData = text.toUpperCase();

          return itemData.indexOf(textData) > -1;
        });
        if (newData.length == 0) {
          setEmptyFilter.current = true;
        } else {
          setEmptyFilter.current = false;
        }
        setAccessListArray([...newData]);
      }
    } else {
      setEmptyFilter.current = false;
      setAccessListArray([...initialUserList.current]);
    }
  };
  const handleEmptyList = () => {
    return (
      <View style={styles.connectionErrWrapper}>
        {hasPermission ? (
          <>
            <Text
              style={[
                styles.connectionErrTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {setEmptyFilter.current
                ? Constants.TXTS[props.language].noOneFound
                : Constants.TXTS[props.language].fetching}
            </Text>
            {!setEmptyFilter.current ? (
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center'}}
                color={Types.COLORS.hexDarkBlue}
              />
            ) : null}
          </>
        ) : (
          <>
            <Text
              style={[
                styles.connectionErrTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {fetchError}
            </Text>
          </>
        )}
      </View>
    );
  };
  const accessListLayout = (_, index) => {
    return {
      length: 68,
      offset: 68 * index,
      index,
    };
  };
  // const handleOnBtnClick = item => {
  // selectedUser.current = item;
  // handleOnMenuBtnClicked(rowData, rowMap);
  // swipeListRef.current = rowMap;
  // handleSwipeRow(rowData, rowMap);
  // };
  const handleOnMenuBtnClicked = item => {
    // console.log('call~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~');
    if (
      item.user_access_role.user_access_role_id != 0 &&
      (!item.user_id || item.user_id != props.userId)
    ) {
      setMenuModalValue(true);
      selectedUser.current = item;
      // swipeListRef.current = rowMap;
      setIsEnable(selectedUser.current.is_enable);
      if (item.user_access_role.user_access_role_id != 0) {
        parentInfo.current.name = item.parent_user_info.profile.display_name;
        parentInfo.current.info =
          item.parent_user_info.profile.phone_number != ''
            ? item.parent_user_info.profile.phone_number
            : item.parent_user_info.profile.email_address;
      }
      if (item.user_type.user_type_id == 0) {
        let admin =
          item.user_access_role.user_access_role_id == 1 ? true : false;
        setIsAdmin(admin);
      }
      let remoteUser = item.user_type.user_type_id == 0 ? false : true;
      setIsRemote(remoteUser);
    } else {
      Toast.show({
        type: 'HoomInfo',
        text1: Constants.ERRORS[props.language].ownerPermission,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  const renderListItems = useCallback(
    ({item}) => (
      <CustomList
        // WrapperStyle
        itemKey={item.key}
        onPressHandler={() => handleOnMenuBtnClicked(item)}
        isEnable={item.is_enable}
        isLimited={item.access_time.is_limited}
        language={props.language}
        remainingDays={item.remaining_days}
        userTypeId={item.user_type.user_type_id}
        phoneNumber={item.profile ? item.profile.phone_number : ''}
        emailAddress={item.profile ? item.profile.email_address : ''}
        displayName={item.profile ? item.profile.display_name : ''}
        nickName={item.custom_user_nick_name}
        accessRoleId={item.user_access_role.user_access_role_id}
        hasPub={item.pub ? true : false}
        deviceInfo={item.pub ? item.device_info : null}
        hasAvatar={item.profile ? (item.profile.avatar ? true : false) : ''}
        avatar={item.profile ? item.profile.avatar : ''}
      />
    ),
    [],
  );
  return (
    <View style={styles.container}>
      <View style={styles.topWrapper}>
        <NeuMorphButton
          pressableView={true}
          // gradientArray={[
          //   Types.COLORS.hexLightGreenGradient3,
          //   Types.COLORS.hexLightGreenGradient4,
          // ]}
          onPress={handlePendings}
          text={Constants.TXTS[props.language].pendingReq}
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(3.3),
            x: wp(3.5),
            y: wp(18),
          }}
          itemSelected={false}
          svg={require('../../assets/images/Icons/Material/clock-alert-outline.svg')}
          iconStyle={{
            x: wp(9),
            y: wp(5),
            width: wp(9),
            height: wp(9),
            color: Types.COLORS.hexDarkGreen,
          }}
          innerStyle={styles.topBtnInnerStyle}>
          {/* <IconM
            name={'clock-alert-outline'}
            size={wp(9)}
            color={Types.COLORS.hexDarkGreen}
          />
          <Text
            style={[
              styles.topTxtStyle,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].pendingReq}
          </Text> */}
        </NeuMorphButton>
        {pendingsNum != 0 && (
          <View style={styles.pendingUsersNumber}>
            <Text
              style={[
                styles.pendingTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {pendingsNum}
            </Text>
          </View>
        )}
        <NeuMorphButton
          // gradientArray={[
          //   Types.COLORS.hexLightGreenGradient3,
          //   Types.COLORS.hexLightGreenGradient4,
          // ]}
          text={Constants.TXTS[props.language].addUser}
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(3.3),
            x: wp(3.5),
            y: wp(18),
          }}
          itemSelected={false}
          svg={require('../../assets/images/Icons/Material/account-supervisor-circle-outline.svg')}
          iconStyle={{
            x: wp(9),
            y: wp(5),
            width: wp(9),
            height: wp(9),
            color: Types.COLORS.hexDarkGreen,
          }}
          pressableView={true}
          onPress={handleAddUserBtn}
          innerStyle={styles.topBtnInnerStyle}>
          {/* <Icon
            name={'user-plus'}
            size={wp(9)}
            color={Types.COLORS.hexDarkGreen}
          />
          <Text
            style={[
              styles.topTxtStyle,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].addUser}
          </Text> */}
        </NeuMorphButton>
        {props.route.params.modelId !== 5 &&
        props.route.params.modelId !== 3 ? (
          <NeuMorphButton
            // gradientArray={[
            //   Types.COLORS.hexLightGreenGradient3,
            //   Types.COLORS.hexLightGreenGradient4,
            // ]}
            text={Constants.TXTS[props.language].pendingPayments}
            text2={''}
            customTxtStyle={{
              color: Types.COLORS.black,
              size: wp(3.3),
              x: wp(3.5),
              y: wp(18),
            }}
            itemSelected={false}
            svg={require('../../assets/images/Icons/Material/key-alert-outline.svg')}
            iconStyle={{
              x: wp(9),
              y: wp(5),
              width: wp(9),
              height: wp(9),
              color: Types.COLORS.hexDarkGreen,
            }}
            pressableView={true}
            onPress={handlePendingPayments}
            innerStyle={styles.topBtnInnerStyle}>
            {/* <IconM
              name={'key-alert-outline'}
              size={wp(8)}
              color={Types.COLORS.hexDarkGreen}
            />
            <Text
              style={[
                styles.topTxtStyle,
                {
                  fontFamily: Types.FONTS[props.language],
                  fontSize: props.language == 1 ? wp(2.5) : wp(3),
                },
              ]}>
              {Constants.TXTS[props.language].pendingPayments}
            </Text> */}
          </NeuMorphButton>
        ) : null}
        {pendingPayments != 0 && (
          <View style={styles.pendingpaymentsNumber}>
            <Text
              style={[
                styles.pendingTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {pendingPayments}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.usersTxtWrapper}>
        {props.route.params.modelId !== 5 &&
        props.route.params.modelId !== 3 ? (
          <View
            style={[
              styles.remoteContainer,
              {
                flexDirection: props.language ? 'row' : 'row-reverse',
              },
            ]}>
            <Text
              style={[
                styles.usersNumTxt,
                {
                  fontFamily: Types.FONTS[props.language],
                  fontSize: props.language ? wp(2.8) : wp(3.5),
                },
              ]}>
              {Constants.TXTS[props.language].remoteUsers}
            </Text>
            <Text
              style={[
                styles.usersNumTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {remoteUsers.current}
            </Text>
          </View>
        ) : null}
        <View
          style={[
            styles.remoteContainer,
            {
              flexDirection: props.language ? 'row' : 'row-reverse',
              width:
                props.route.params.modelId !== 5 &&
                props.route.params.modelId !== 3
                  ? wp(42)
                  : wp(90),
            },
          ]}>
          <Text
            style={[
              styles.usersNumTxt,
              {
                fontFamily: Types.FONTS[props.language],
                fontSize: props.language ? wp(2.8) : wp(3.5),
              },
            ]}>
            {Constants.TXTS[props.language].appUsers}
          </Text>
          <Text
            style={[
              styles.usersNumTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {appUsers.current}
          </Text>
        </View>
      </View>
      {props.route.params.modelId !== 5 && props.route.params.modelId !== 3 ? (
        <View
          style={[
            styles.remainingKeysContainer,
            {
              flexDirection: props.language ? 'row' : 'row-reverse',
            },
          ]}>
          <Text
            style={[
              styles.usersNumTxt,
              {
                fontFamily: Types.FONTS[props.language],
                fontSize: props.language ? wp(2.8) : wp(3.5),
              },
            ]}>
            {Constants.TXTS[props.language].remainingKeysTxt}
          </Text>
          <Text
            style={[
              styles.usersNumTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {remainingKeys.current}
          </Text>
        </View>
      ) : null}
      <View
        style={[
          styles.filterWrapper,
          {flexDirection: props.language ? 'row-reverse' : 'row'},
        ]}>
        <NeuMorphButton
          onPress={() => setSortingModal(true)}
          pressableView={true}
          svg={require('../../assets/images/Icons/Material/sort.svg')}
          iconStyle={{
            x: wp(5),
            y: wp(5),
            width: wp(7),
            height: wp(7),
            color: Types.COLORS.hexDarkGreen,
          }}
          innerStyle={styles.sortIconWrapper}>
          {/* <IconM name={'sort'} size={wp(7)} color={Types.COLORS.hexDarkGreen} /> */}
        </NeuMorphButton>
        <NeuMorphButton
          onPress={() => setFilterModalValue(true)}
          pressableView={true}
          svg={require('../../assets/images/Icons/feather/filter.svg')}
          iconStyle={{
            x: wp(5),
            y: wp(5),
            width: wp(7),
            height: wp(7),
            color: Types.COLORS.hexDarkGreen,
          }}
          innerStyle={{
            width: wp(16),
            height: wp(16),
            backgroundColor:
              numberOfFilters >= 1
                ? Types.COLORS.hexLightGreen
                : Types.COLORS.hexWhiteNeuBg,
          }}>
          {/* <Icon
            name={'filter'}
            size={wp(7)}
            color={
              numberOfFilters >= 1
                ? Types.COLORS.hexWhite
                : Types.COLORS.hexDarkGreen
            }
          /> */}
        </NeuMorphButton>
        <Input
          autoComplete={'name-family'}
          rtl={props.language == 0 ? true : false}
          canvaStyle={styles.filterCanvaStyle}
          style={styles.filterInputStyle}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          textInputStyle={{fontSize: wp(3.5), width: wp(40)}}
          editableInput={true}
          txtFocus={true}
          placeholderTextColor={Types.COLORS.hexLightGrey}
          placeholder={Constants.TXTS[props.language].search}
          keyboardType={'default'}
          font={Types.FONTS[props.language]}
          returnKeyType="done"
          selectionColor={Types.COLORS.hexDarkBlue}
          onChangeText={user => {
            setSearchTxt(user);
            searchUsers(user);
          }}
          iconWrapper={{left: wp(47)}}
          value={searchTxt}
          iconName="search"
          iconSize={wp(7)}
          iconColor={Types.COLORS.hexDarkBlue}
        />
      </View>
      {hasFilter.current && numberOfFilters >= 1 ? (
        <View
          style={[
            styles.filters,
            {flexDirection: props.language ? 'row' : 'row-reverse'},
          ]}>
          <TouchableOpacity
            onPress={clearFiltersHandler}
            style={[
              styles.filterCountsContainer,
              {flexDirection: !props.language ? 'row' : 'row-reverse'},
            ]}>
            <Text numberOfLines={1} style={styles.filtersMainPageTxt}>
              {Constants.TXTS[props.language].filterApplied}
            </Text>
            <Text numberOfLines={1} style={styles.filtersMainPageTxt}>
              {numberOfFilters}
            </Text>
            <Icon
              name={'x'}
              color={Types.COLORS.hexWhite2}
              size={wp(4)}
              style={{paddingHorizontal: wp(2)}}
            />
          </TouchableOpacity>
          {/* <NeuMorphButton
            onPress={clearFiltersHandler}
            pressableView={true}
            text={
              props.language
                ? `${
                    Constants.TXTS[props.language].filterApplied
                  } ${numberOfFilters}`
                : `${numberOfFilters} ${
                    Constants.TXTS[props.language].filterApplied
                  }`
            }
            text2={''}
            customTxtStyle={{
              color: Types.COLORS.black,
              size: wp(3.3),
              x: wp(10),
              y: wp(4),
            }}
            itemSelected={false}
            svg={require('../../assets/images/Icons/feather/x.svg')}
            imageStyle={{
              x: wp(3),
              y: wp(3),
              width: wp(4),
              height: wp(4),
              color: Types.COLORS.hexWhite2,
            }}
            innerStyle={styles.filterCountWrapper}> */}
        </View>
      ) : null}
      <FlatList
        data={accessListArray}
        style={styles.swipeRow}
        ListEmptyComponent={handleEmptyList}
        getItemLayout={accessListLayout}
        renderItem={renderListItems}
        keyExtractor={item => item.key}
        alwaysBounceVertical={false}
        initialNumToRender={40}
        maxToRenderPerBatch={20}
        windowSize={40}
        // removeClippedSubviews={true} //Added for performance
      />
      <Waiting_Modal
        visible={modalLoading}
        title={Constants.TXTS[props.language].pleaseWait}
        language={props.language}
      />
      {menuModal()}
      {sortModal()}
      {filterModal()}
      {addUserModal()}
      {successErrWaitingModal()}
      {deleteUserModal()}
      {phoenixAdminRole()}
    </View>
  );
};

const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, legacyUserId, email, phoneNumber, userId} =
    state.ProfileReducer;
  const {actionGroupArray} = state.ActionGroupReducer;
  const {devicesArray} = state.DeviceReducer;

  return {
    userId,
    email,
    phoneNumber,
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
};
export default connect(mapStateToProps, mapDispatchToProps)(AccessList);
const styles = StyleSheet.create({
  accessLvlBtnContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    elevation: wp(1.5),
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'center',
    marginVertical: wp(3),
    overflow: 'hidden',
    width: wp(72),
  },
  accessLvlInnerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(4),
    textAlign: 'center',
  },
  accessLvlTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(4),
    textAlign: 'center',
  },
  accessModalBtnWrapper: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    height: wp(18),
    width: wp(80),
  },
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
    width: wp(78),
    // backgroundColor: 'red',
  },
  activeBtn: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderBottomLeftRadius: wp(3),
    borderTopLeftRadius: wp(3),
    height: '100%',
    justifyContent: 'center',
    width: '50%',
  },
  addAccessHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.6),
    textAlign: 'center',
  },
  addUserMOdalContainer: {
    alignItems: 'center',
    height: wp(90),
    justifyContent: 'center',
    paddingVertical: wp(5),
    width: wp(90),
  },
  adminAccessBtn: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(80),
  },
  adminAccessHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.8),
    textAlign: 'center',
  },
  adminAccessTitle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.8),
    textAlign: 'center',
  },
  adminAccessWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    elevation: wp(0.5),
    flexDirection: 'row',
    height: wp(15),
    justifyContent: 'space-between',
    margin: wp(2),
    paddingHorizontal: wp(2),
    width: '90%',
  },
  adminBtn: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderBottomLeftRadius: wp(3),
    borderTopLeftRadius: wp(3),
    height: '100%',
    justifyContent: 'center',
    width: '50%',
  },
  adminRoleList: {
    marginVertical: wp(4),
  },
  appUserBtn: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderTopRightRadius: wp(3),
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    width: '50%',
  },
  appUserInputStyle: {
    alignSelf: 'center',
    height: wp(18),
    width: wp(70),
  },
  applyFilterBtn: {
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
    width: wp(90),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  deactiveBtn: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderBottomRightRadius: wp(3),
    borderTopRightRadius: wp(3),
    height: '100%',
    justifyContent: 'center',
    width: '50%',
  },
  deleteTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.8),
    marginBottom: wp(4),
    textAlign: 'center',
  },
  deleteWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  editAccessBtn: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(80),
  },
  enSortStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: wp(3),
    bottom: 0,
    elevation: wp(0.5),
    height: wp(55),
    justifyContent: 'flex-start',
    left: wp(45),
    position: 'absolute',
    right: 0,
    top: wp(78),
    width: wp(50),
  },
  faSortStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: wp(3),
    bottom: 0,
    elevation: wp(0.5),
    height: wp(55),
    justifyContent: 'flex-start',
    left: wp(7),
    position: 'absolute',
    right: 0,
    top: wp(78),
    width: wp(50),
  },
  filterBtnCanvaStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  filterBtnTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
    paddingHorizontal: wp(1),
  },
  filterBtnWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: wp(4),
    width: wp(70),
    // backgroundColor: 'red',
  },
  filterCanvaStyle: {
    height: wp(18),
    width: wp(60),
  },
  filterCountsContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(3),
    elevation: wp(1),
    flexDirection: 'row-reverse',
    height: wp(10),
    justifyContent: 'center',
    width: wp(33),
  },
  filterHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  filterHeaderWrapper: {
    alignItems: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: '12%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    width: '100%',
    // backgroundColor: 'red',
  },
  filterInputStyle: {
    alignSelf: 'center',
    height: wp(18),
    width: wp(60),
  },
  filterModalWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-start',
    width: '100%',
  },
  filterNumberWrapper: {
    alignItems: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: '12%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    width: '100%',
    // backgroundColor: 'red',
  },
  filterWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(18),
    justifyContent: 'space-between',
    marginVertical: wp(1),
    width: wp(90),
    // paddingHorizontal: wp(3),
    // backgroundColor: 'red',
  },
  filters: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(12),
    justifyContent: 'flex-start',
    marginVertical: wp(1),
    width: wp(90),
    // paddingHorizontal: wp(3),
    // backgroundColor: 'red',
  },
  filtersMainPageTxt: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  filtersWrapper: {
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    height: '60%',
    justifyContent: 'flex-start',
    marginBottom: wp(2),
    width: '100%',
    // backgroundColor: 'red',
    // paddingHorizontal: wp(5),
    // alignItems: 'center',
  },
  inputCanvaStyle: {
    height: wp(18),
    width: wp(70),
  },
  menuModalContainer: {
    // backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(120),
    justifyContent: 'center',
    paddingVertical: wp(11),
    width: wp(90),
    // alignItems: 'center',
  },
  modalBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
  modalTouch: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '18%',
    justifyContent: 'flex-end',
    width: '100%',
    // backgroundColor: 'red',
  },
  modalTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
    padding: wp(1),
    // textAlign: 'center',
  },
  onOffCircle: {
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3) / 2,
    height: wp(3),
    width: wp(3),
  },
  parentInfo: {
    alignItems: 'flex-end',
    height: '100%',
    justifyContent: 'center',
    width: '60%',
    // backgroundColor: 'blue',
  },
  parentTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(4),
  },
  parentWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    height: wp(14),
    justifyContent: 'space-between',
    marginVertical: wp(2),
    overflow: 'hidden',
    width: wp(75),
    // backgroundColor: 'red',
  },
  pendingTxt: {
    color: Types.COLORS.hexWhite,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  pendingUsersNumber: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexRedBadge,
    borderRadius: wp(7) / 2,
    bottom: 0,
    height: wp(7),
    justifyContent: 'center',
    left: wp(24),
    position: 'absolute',
    right: 0,
    top: wp(22),
    width: wp(7),
  },
  pendingpaymentsNumber: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexRedBadge,
    borderRadius: wp(7) / 2,
    bottom: 0,
    height: wp(7),
    justifyContent: 'center',
    left: wp(81),
    position: 'absolute',
    right: 0,
    top: wp(22),
    width: wp(7),
  },
  regularBtn: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderBottomRightRadius: wp(3),
    borderTopRightRadius: wp(3),
    height: '100%',
    justifyContent: 'center',
    width: '50%',
  },
  remainingKeysContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    borderRadius: wp(3),
    elevation: wp(1),
    height: wp(10),
    justifyContent: 'center',
    marginVertical: wp(3),
    width: wp(90),
  },
  remoteAccessWrapper: {
    alignItems: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: '16%',
    justifyContent: 'space-between',
    width: '90%',
    // backgroundColor: 'white',
  },
  remoteContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    borderRadius: wp(3),
    elevation: wp(1),
    height: wp(10),
    justifyContent: 'center',
    width: wp(42),
  },
  remoteUserBtn: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderTopLeftRadius: wp(3),
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    width: '50%',
  },
  removeUserBtn: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(80),
  },
  responseHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  responseWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  sortBodyTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    textAlign: 'center',
  },
  sortBodyWrapper: {
    alignItems: 'flex-end',
    borderTopColor: Types.COLORS.hexDarkBlue,
    borderTopWidth: 1,
    height: '80%',
    justifyContent: 'flex-start',
    width: '90%',
    // backgroundColor: 'red',
  },
  sortHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    textAlign: 'center',
  },
  sortIconWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(16),
    width: wp(16),
  },
  sortWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'space-around',
    width: '100%',
  },
  subParentWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    borderBottomColor: Types.COLORS.hexLightGrey,
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-between',
    marginVertical: wp(2),
    overflow: 'hidden',
    width: wp(75),
    // backgroundColor: 'red',
  },
  swipeRow: {
    backgroundColor: Types.COLORS.transparent,
  },
  tabContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(3),
    borderWidth: 1,
    elevation: wp(1.5),
    height: '80%',
    justifyContent: 'space-between',
    overflow: 'hidden',
    width: '80%',
  },
  tabFotter: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderBottomLeftRadius: wp(3),
    borderBottomRightRadius: wp(3),
    flexDirection: 'row',
    height: '20%',
    justifyContent: 'center',
    width: '100%',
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
  tabHeader: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderTopLeftRadius: wp(3),
    borderTopRightRadius: wp(3),
    elevation: wp(1),
    flexDirection: 'row',
    height: '20%',
    justifyContent: 'center',
    width: '100%',
  },
  timeAccessInfoTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  topBtnInnerStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(28),
    width: wp(28),
  },
  topTxtStyle: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  topWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(30),
    justifyContent: 'space-between',
    marginVertical: wp(3),
    paddingHorizontal: wp(3),
    width: wp(90),
    // backgroundColor: 'red',
  },
  unlimitedTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  usersNumTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
  },
  usersTxtWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(10),
    justifyContent: 'space-between',
    marginVertical: wp(1),
    width: wp(90),
    // paddingHorizontal: wp(3),
    // backgroundColor: 'red',
  },
  verticleLine: {
    backgroundColor: Types.COLORS.hexBlack,
    height: '100%',
    width: '1%',
  },
  yesOrNoBtn: {
    backgroundColor: Types.COLORS.hexWhite,
    height: wp(18),
    width: wp(40),
  },
});
