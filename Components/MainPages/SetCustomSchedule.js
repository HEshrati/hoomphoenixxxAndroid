import React, {useRef, useState, useEffect} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Pressable,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {PhoenixMessageHandler} from '../utils/tools';
import {
  Switch,
  NeuMorphButton,
  WeekDays,
  Blur_Modal_New,
  PersianDatePicker,
  Filter_Modal,
} from '../Common';
import {Modalize} from 'react-native-modalize';
import DatePicker from 'react-native-date-picker';
import {format} from 'date-fns';
import {InviteToActionGroup, GetTokenAPI} from '../utils/PhoenixServer';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import crc from 'crc';
import nacl from 'tweetnacl';
import {RSA} from 'react-native-rsa-native';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {updateShowModal} from '../Redux/Actions/UserSettingsActions';
import BleProtocol from '../utils/BleProtocol3.js';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import Toast from 'react-native-toast-message';
import moment from 'jalali-moment';
import IconF from 'react-native-vector-icons/Feather';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();
const SetCustomSchedule = props => {
  // console.log('SetCustomSchedule:', props.route.params);
  const sharedKey = useRef('');
  const [isEnabled, setIsEnabled] = useState(false);
  const toggleSwitch = () => setIsEnabled(previousState => !previousState);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const startDateInMs = useRef(props.route.params.startDateInMs);
  const endDateInMs = useRef(props.route.params.endDateInMs);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const fromTimeInMs = useRef(props.route.params.startDateInMs);
  const toTimeInMs = useRef(props.route.params.endDateInMs);
  const [sdateModal, setSDateModal] = useState(false);
  const [edateModal, setEDateModal] = useState(false);
  const [fromTimeMOdal, setFromTimeModal] = useState(false);
  const [toTimeModal, setToTimeModal] = useState(false);
  const [remoteAccessModal, setRemoteAccessModal] = useState(false);
  const [showModalState, setShowModalState] = useState(props.showModal);
  const [payment, setPaymentModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState([1, 2, 3, 4, 5, 6, 7]);
  const [date, setDate] = useState(new Date());
  const invitedLocalId = useRef();
  const deviceId = useRef();
  const peripheral = useRef();
  const modelId = useRef();
  const totalBtn = useRef();
  const modalizeRef = useRef(null);
  const persianStartEndState = useRef(0);
  const persianNowDate = useRef(moment().locale('fa').format('YYYY/MM/DD'));
  const [btnLoading, setBtnLoading] = useState(false);
  useEffect(() => {
    const actionGrpIdx = props.actionGroupArray
      .map(item => item.actionGroupId)
      .indexOf(props.route.params.actionGrpId);

    deviceId.current = props.actionGroupArray[actionGrpIdx].deviceId;
    invitedLocalId.current = props.actionGroupArray[actionGrpIdx].localId;
    totalBtn.current = props.actionGroupArray[actionGrpIdx].actions.length;
    // console.log('our dev id:', deviceId.current);

    const deviceIdx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(deviceId.current);
    sharedKey.current = props.devicesArray[deviceIdx].sharedKey;
    peripheral.current = props.devicesArray[deviceIdx].peripheral;
    modelId.current = props.devicesArray[deviceIdx].deviceModelId;
  }, []);
  const onDayPress = day => {
    // console.log('day:', day);
    // console.log('select days array before push:', selectedDays);
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays => selectedDays.filter(e => e !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };
  useEffect(() => {
    // console.log(
    //   'startDateInMs.current:::',
    //   startDateInMs.current,
    //   endDateInMs.current,
    // );
    if (startDateInMs.current && endDateInMs.current) {
      let startDateFormatted = format(
        props.route.params.accessTimeType == 3 ? date : startDateInMs.current,
        'yyyy/MM/dd',
      );
      setStartDate(startDateFormatted);
      let endDateFormatted = format(endDateInMs.current, 'yyyy/MM/dd');
      setEndDate(
        props.route.params.accessTimeType == 3
          ? Constants.TXTS[props.language].unlimited
          : endDateFormatted,
      );
      let timeFormatted = format(startDateInMs.current, 'h:mm a');
      setFromDate(
        props.route.params.accessTimeType == 3
          ? Constants.TXTS[props.language].unlimited
          : timeFormatted,
      );
      setToDate(
        props.route.params.accessTimeType == 3
          ? Constants.TXTS[props.language].unlimited
          : timeFormatted,
      );
    }
    if (props.route.params.accessTimeType != 4) {
      setSelectedDays([1, 2, 3, 4, 5, 6, 7]);
    }
  }, []);
  const startDateModal = () => {
    return (
      <Blur_Modal_New
        visible={sdateModal}
        onClcoseClick={() => {
          setSDateModal(false);
        }}
        onOutsideClickHandler={() => {
          setSDateModal(false);
        }}
        iconName={'calendar-month-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.dateModalContainer}>
            <DatePicker
              date={date}
              onDateChange={setDate}
              androidVariant={'nativeAndroid'}
              mode={'date'}
              textColor={Types.COLORS.hexDarkBlue}
              locale={'en'}
            />
            <NeuMorphButton
              innerStyle={styles.modalBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              text={Constants.TXTS[props.language].select}
              text2={''}
              customTxtStyle={{
                // color: Types.COLORS.black,
                size: wp(4),
                x: wp(27),
                y: wp(6),
              }}
              itemSelected={true}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: Types.FONTS[props.language],
              // }}
              // buttonText={Constants.TXTS[props.language].select}
              onPress={() => {
                let formatted = format(date, 'yyyy/MM/dd');
                setStartDate(formatted);
                // console.log('date:', date);
                let dateToMS = date.getTime();
                // console.log('birth in ms:', dateToMS);
                startDateInMs.current = dateToMS;
                setSDateModal(false);
              }}
            />
          </View>
        }
      />
    );
  };
  const endDateModal = () => {
    return (
      <Blur_Modal_New
        visible={edateModal}
        onClcoseClick={() => {
          setEDateModal(false);
        }}
        onOutsideClickHandler={() => {
          setEDateModal(false);
        }}
        iconName={'calendar-month-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.dateModalContainer}>
            <DatePicker
              date={date}
              onDateChange={setDate}
              androidVariant={'nativeAndroid'}
              mode={'date'}
              textColor={Types.COLORS.hexDarkBlue}
              locale={props.language == 0 ? 'fa_IR' : 'en'}
            />
            <NeuMorphButton
              innerStyle={styles.modalBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              text={Constants.TXTS[props.language].select}
              text2={''}
              customTxtStyle={{
                // color: Types.COLORS.black,
                size: wp(4),
                x: wp(27),
                y: wp(6),
              }}
              itemSelected={true}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: Types.FONTS[props.language],
              // }}
              // buttonText={Constants.TXTS[props.language].select}
              onPress={() => {
                let formatted = format(date, 'yyyy/MM/dd');
                setEndDate(formatted);
                // console.log('date:', date);
                let dateToMS = date.getTime();
                // console.log('birth in ms:', dateToMS);
                endDateInMs.current = dateToMS;
                setEDateModal(false);
              }}
            />
          </View>
        }
      />
    );
  };
  const fromTimeModalWrapper = () => {
    return (
      <Blur_Modal_New
        visible={fromTimeMOdal}
        onClcoseClick={() => {
          setFromTimeModal(false);
        }}
        onOutsideClickHandler={() => {
          setFromTimeModal(false);
        }}
        iconName={'clock-time-eight-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.dateModalContainer}>
            <DatePicker
              date={date}
              onDateChange={setDate}
              androidVariant={'nativeAndroid'}
              mode={'time'}
              textColor={Types.COLORS.hexDarkBlue}
              locale={props.language == 0 ? 'fa_IR' : 'en'}
            />
            <NeuMorphButton
              innerStyle={styles.modalBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              text={Constants.TXTS[props.language].select}
              text2={''}
              customTxtStyle={{
                // color: Types.COLORS.black,
                size: wp(4),
                x: wp(27),
                y: wp(6),
              }}
              itemSelected={true}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: Types.FONTS[props.language],
              // }}
              // buttonText={Constants.TXTS[props.language].select}
              onPress={() => {
                let formatted = format(date.getTime(), 'h:mm a');
                setFromDate(formatted);
                // console.log('formatted:', formatted);
                let dateToMS = date.getTime();
                // console.log('birth in ms:', dateToMS);
                fromTimeInMs.current = dateToMS;
                setFromTimeModal(false);
              }}
            />
          </View>
        }
      />
    );
  };
  const toTimeModalWrapper = () => {
    return (
      <Blur_Modal_New
        visible={toTimeModal}
        onClcoseClick={() => {
          setToTimeModal(false);
        }}
        onOutsideClickHandler={() => {
          setToTimeModal(false);
        }}
        iconName={'clock-time-eight-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.dateModalContainer}>
            <DatePicker
              date={date}
              onDateChange={setDate}
              androidVariant={'nativeAndroid'}
              mode={'time'}
              textColor={Types.COLORS.hexDarkBlue}
              locale={props.language == 0 ? 'fa_IR' : 'en'}
            />
            <NeuMorphButton
              innerStyle={styles.modalBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              text={Constants.TXTS[props.language].select}
              text2={''}
              customTxtStyle={{
                // color: Types.COLORS.black,
                size: wp(4),
                x: wp(27),
                y: wp(6),
              }}
              itemSelected={true}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: Types.FONTS[props.language],
              // }}
              // buttonText={Constants.TXTS[props.language].select}
              onPress={() => {
                let formatted = format(date.getTime(), 'h:mm a');
                setToDate(formatted);
                // console.log('formatted:', formatted);
                let dateToMS = date.getTime();
                // console.log('birth in ms:', dateToMS);
                toTimeInMs.current = dateToMS;
                setToTimeModal(false);
              }}
            />
          </View>
        }
      />
    );
  };
  const onOpen = () => {
    modalizeRef.current?.open();
  };
  const handleOnConfirmDatePicker = res => {
    // console.log('handle confirm:', res);
    let formatedDate = moment
      .from(res.value.value, 'fa', 'YYYY/MM/DD')
      .format('YYYY/MM/DD');
    // console.log('formated:', formatedDate);
    let intialDate = new Date(formatedDate.replace(/[/]/g, '-'));
    // console.log('initila date:', intialDate);
    let persianMS = intialDate.getTime();
    // console.log('date in MS:', persianMS);
    if (persianStartEndState.current == 0) {
      // console.log('oomad to avali:', res.value);
      // console.log('oomad to avali MS:', persianMS);
      setStartDate(res.value.value);
      startDateInMs.current = persianMS;
    } else if (persianStartEndState.current == 1) {
      // console.log('oomad to dovomi:', res.value);
      // console.log('oomad to dovomi MS:', persianMS);
      setEndDate(res.value.value);
      endDateInMs.current = persianMS;
    }
    modalizeRef.current?.close();
  };
  const startOnPress = () => {
    if (props.language == 1) {
      setSDateModal(true);
    } else {
      persianStartEndState.current = 0;
      onOpen();
    }
  };
  const endOnPress = () => {
    if (props.language == 1) {
      setEDateModal(true);
    } else {
      persianStartEndState.current = 1;
      onOpen();
    }
  };
  const fromOnPress = () => {
    setFromTimeModal(true);
  };
  const toTimeOnPress = () => {
    setToTimeModal(true);
  };
  const createCipherPacket = (userId, publicKey) => {
    return new Promise((resolve, reject) => {
      let parentId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        props.legacyUserId,
        3,
      );
      let clientType = Utils.unsignedIntegerToByteArrayWithoutReverse(0, 1);
      let invitedUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        userId,
        3,
      );
      let accessRole = Utils.unsignedIntegerToByteArrayWithoutReverse(2, 1);
      let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        invitedLocalId.current,
        2,
      );
      let status = Utils.unsignedIntegerToByteArrayWithoutReverse(7, 1);
      let accessType = Utils.unsignedIntegerToByteArrayWithoutReverse(
        isEnabled ? 1 : 0,
        1,
      );
      let initialStartDate = new Date(startDateInMs.current);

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
      let initialEndDate = new Date(endDateInMs.current);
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
      let initialFromTime = new Date(fromTimeInMs.current);
      let startMinutes = initialFromTime.getMinutes();
      let startHours = initialFromTime.getHours();
      let fromTime = new Uint8Array([startMinutes, startHours]);
      // console.log('fromTime:', fromTime);
      let initialToTime = new Date(toTimeInMs.current);
      let endMinutes = initialToTime.getMinutes();
      let endHours = initialToTime.getHours();
      let toTime = new Uint8Array([endMinutes, endHours]);
      // console.log('toTime:', toTime);
      let weekDays = 0;
      for (let i of selectedDays) {
        // console.log('selected day:', i);
        weekDays = weekDays | (1 << (i - 1));
      }
      // console.log('weekDays:', weekDays);
      let AuthData = new Uint8Array([
        ...parentId,
        ...clientType,
        ...invitedUserId,
        ...accessRole,
        ...localId,
        ...status,
        ...accessType,
        ...fromDatePacket,
        ...toDatePacket,
        ...fromTime,
        ...toTime,
        weekDays,
      ]);
      // console.log('AuthData:', AuthData);
      let crc16 = Utils.unsignedIntegerToByteArrayWithoutReverse(
        crc.crc16ccitt(AuthData),
        2,
      );
      let commandId = [0, 9];
      let PData = new Uint8Array([...commandId, ...AuthData, ...crc16]);
      let nonce = new Uint8Array(24);
      for (let i = 0; i < 24; ++i) {
        nonce[i] = Math.floor(Math.random() * 256);
        // console.log('nonce', nonce);
      }
      // console.log('shared key:', sharedKey.current);
      let sharedKeyByteArray = new B64().base64ToByteArray(sharedKey.current);
      // console.log('sharedKeyByteArray:', sharedKeyByteArray);
      let tmpSharedKey = new Uint8Array([...sharedKeyByteArray]);
      let cipherPData = nacl.secretbox(PData, nonce, tmpSharedKey);
      // console.log('cipherPData:', cipherPData);
      let b64tmpcipherPData = new B64().byteArrayToBase64(cipherPData);
      // console.log('pub:', publicKey);
      // console.log('b64tmpcipherPData:', b64tmpcipherPData);
      RSA.encrypt(b64tmpcipherPData, publicKey).then(encodedMessage => {
        // console.log(`the encoded message is ${encodedMessage}`);
        let tmpArray = Array.from(nonce);
        let response = {cipherToken: encodedMessage, nonce: tmpArray};
        resolve(response);
      });
    });
  };
  const createLegacyCipherPacket = publicKey => {
    return new Promise((resolve, reject) => {
      RSA.encrypt(sharedKey.current, publicKey).then(encodedMessage => {
        // console.log(`the encoded message is ${encodedMessage}`);
        let response = {cipherToken: encodedMessage, nonce: ''};
        resolve(response);
      });
    });
  };
  const createUserInvitationObj = async () => {
    let userArray = [];
    for (let i of props.route.params.users) {
      // console.log('user i:', i);
      // console.log('user pub:', i.sessions.pub);
      let createCipherPacketResponse;
      let createLegacyCipherPacketResponse;
      let legacyCipherToken;
      let legacyNonce;
      let cipherToken;
      let nonce;
      if (i.sessions.pub && props.route.params.protocolType == 3) {
        createCipherPacketResponse = await createCipherPacket(
          i.legacy_user_id,
          i.sessions.pub,
        );
        // console.log(
        //   'final cipher packet:',
        //   createCipherPacketResponse.cipherToken,
        // );
        cipherToken =
          i.sessions.pub != '' ? createCipherPacketResponse.cipherToken : '';
        nonce =
          i.sessions.pub != ''
            ? new B64().byteArrayToBase64(createCipherPacketResponse.nonce)
            : '';
      } else if (i.sessions.pub && props.route.params.protocolType != 3) {
        createLegacyCipherPacketResponse = await createLegacyCipherPacket(
          i.sessions.pub,
        );
        // console.log(
        //   'final cipher packet:',
        //   createLegacyCipherPacketResponse.cipherToken,
        // );
        legacyCipherToken =
          i.sessions.pub != ''
            ? createLegacyCipherPacketResponse.cipherToken
            : '';
        legacyNonce = createLegacyCipherPacketResponse.nonce;
      }

      let userObj = {
        target_user_id:
          i.user_id != ''
            ? i.user_id
            : i.profile.phone_number != ''
            ? i.profile.phone_number
            : i.profile.email_address,
        target_pub: i.sessions.pub != '' ? i.sessions.pub : '',
        target_rf_controller_id: null,
        user_type_id: 0,
        custom_user_nick_name: '',
        cipher_invite_token:
          props.route.params.protocolType == 3
            ? cipherToken
            : legacyCipherToken,
        nonce: props.route.params.protocolType == 3 ? nonce : legacyNonce,
      };
      userArray.push(userObj);
    }
    return userArray;
  };
  const createInvitationHandle = () => {
    // console.log('startDateInMs.current', startDateInMs.current);
    // console.log('endDateInMs.current', endDateInMs.current);
    // console.log('fromTimeInMs.current', fromTimeInMs.current);
    // console.log('toTimeInMs.current', toTimeInMs.current);
    // console.log('selectedDays.length', selectedDays.length);
    if (startDateInMs.current > endDateInMs.current) {
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[props.language].invalidEndDate,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
      return;
    }
    if (
      startDateInMs.current &&
      endDateInMs.current &&
      fromTimeInMs.current &&
      toTimeInMs.current &&
      selectedDays.length != 0
    ) {
      setBtnLoading(true);
      if (props.route.params.userType == 'AppUser') {
        createUserInvitationObj()
          .then(userObj => {
            // console.log('userObj is:', userObj);

            let initialFromTime = new Date(fromTimeInMs.current);
            let fromHour = initialFromTime.getHours();
            let fromMinutes = initialFromTime.getMinutes();

            let initialToTime = new Date(toTimeInMs.current);
            let toHour = initialToTime.getHours();
            let toMinutes = initialToTime.getMinutes();

            let accessTimeObj = {
              is_limited: props.route.params.accessTimeType == 3 ? 0 : 1,
              from_date: startDateInMs.current,
              to_date: endDateInMs.current,
              from_day_time: fromHour * 60 + fromMinutes,
              to_day_time: toHour * 60 + toMinutes,
              week_days: selectedDays,
              access_time_type_id: props.route.params.accessTypeId,
            };
            let accessTypeIds = [0, isEnabled ? 1 : 0];
            // console.log(
            //   'userObj, accessTimeObj, accessTypeIds:',
            //   userObj,
            //   accessTimeObj,
            //   accessTypeIds,
            // );
            // console.log('props.route.params.edit', props.route.params.edit);
            if (
              props.route.params.edit &&
              props.route.params.protocolType == 3
            ) {
              updateAuthBle(null, userObj, accessTimeObj, accessTypeIds);
            } else {
              inviteAPI(null, userObj, accessTimeObj, accessTypeIds);
            }
          })
          .catch(_ => {
            // console.log('err in user obj:', err);
            setBtnLoading(false);
          });
      } else if (props.route.params.userType == 'RFUser') {
        let initialFromTime = new Date(fromTimeInMs.current);
        let fromHour = initialFromTime.getHours();
        let fromMinutes = initialFromTime.getMinutes();

        let initialToTime = new Date(toTimeInMs.current);
        let toHour = initialToTime.getHours();
        let toMinutes = initialToTime.getMinutes();

        let accessTimeObj = {
          is_limited: props.route.params.accessTimeType == 3 ? 0 : 1,
          from_date: startDateInMs.current,
          to_date: endDateInMs.current,
          from_day_time: fromHour * 60 + fromMinutes,
          to_day_time: toHour * 60 + toMinutes,
          week_days: selectedDays,
          access_time_type_id: props.route.params.accessTypeId,
        };
        let totalButtonArray = [];
        for (let i = 1; i <= totalBtn.current; i++) {
          totalButtonArray.push(i);
        }
        props.navigation.navigate('AddPhysicalRemote', {
          accessTimeObj: accessTimeObj,
          remoteName: props.route.params.users,
          totalButtonArray: totalButtonArray,
          actionGrpId: props.route.params.actionGrpId,
          protocolType: props.route.params.protocolType,
          remoteType: totalBtn.current,
          deviceId: deviceId.current,
          localId: invitedLocalId.current,
          remoteAccess: isEnabled ? 1 : 0,
        });
      }
    } else {
      //TODO:
      // console.log('miay inja?');
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[props.language].fillThemAll,
        props: {
          rtl: props.language == 0 ? true : false,
          font: props.language,
        },
      });
    }
  };
  const updateAuthBle = (...args) => {
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.UPDATE_AUTH,
      2,
    );
    let userId = Utils.unsignedIntegerToByteArrayWithoutReverse(
      props.route.params.users[0].legacy_user_id,
      3,
    );
    let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(
      invitedLocalId.current,
      2,
    );
    let extraPayload = new Uint8Array([...localId, ...userId, 1]);
    bleProtocol
      .phoenixDoTheJob(
        peripheral.current,
        sharedKey.current,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        props.legacyUserId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        extraPayload,
        null,
        null,
        null,
      )
      .then(res => {
        // console.log(
        //   'phoenix disable user resolved with %',
        //   JSON.stringify(res),
        // );
        bleProtocol.disconnect();
        // inviteAPI(args[0], args[1], args[2], args[3]);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              inviteAPI(args[0], args[1], args[2], args[3]);
            } else {
              setBtnLoading(false);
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
            setBtnLoading(false);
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
      .catch(_ => {
        bleProtocol.disconnect();
        setBtnLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].somethingWrong,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        // console.log('err in disable user phoneix:', err);
      });
  };
  const inviteAPI = (
    newAccessToken,
    userInvitationObj,
    accessTimeObj,
    accessTypeIds,
  ) => {
    // console.log('invite obj:', userInvitationObj);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    InviteToActionGroup(
      token,
      props.route.params.actionGrpId,
      userInvitationObj,
      accessTimeObj,
      accessTypeIds,
    )
      .then(response => {
        // console.log('res:', response);
        if (response.statusCode == '200') {
          setBtnLoading(false);
          //TODO: add condition
          if (
            !showModalState &&
            props.route.params.isMonitized &&
            modelId.current !== 3
          ) {
            setPaymentModal(true);
          } else {
            props.navigation.pop(props.route.params.pop);
          }
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                inviteAPI(
                  response.data.access_token,
                  userInvitationObj,
                  accessTimeObj,
                  accessTypeIds,
                );
              } else {
                setBtnLoading(false);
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
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          setBtnLoading(false);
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
        // console.log('err:', err);
      });
  };
  const remoteAccessDescModal = () => {
    return (
      <Filter_Modal
        visible={remoteAccessModal}
        onClcoseClick={() => {
          setRemoteAccessModal(false);
        }}
        onOutsideClickHandler={() => {
          setRemoteAccessModal(false);
        }}
        wrapperStyle={{height: wp(70)}}
        content={
          <View style={styles.logInfoModalWrapper}>
            <View style={styles.closeWrapper}>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setRemoteAccessModal(false)}>
                <IconF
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
                {Constants.TXTS[props.language].remoteAccess}
              </Text>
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
                {Constants.TXTS[props.language].remoteAccessInfo}
              </Text>
            </View>
          </View>
        }
      />
    );
  };
  const paymentModal = () => {
    return (
      <Filter_Modal
        visible={payment}
        onClcoseClick={() => {
          setPaymentModal(false);
        }}
        onOutsideClickHandler={() => {
          setPaymentModal(false);
        }}
        wrapperStyle={{height: wp(140)}}
        content={
          <View style={styles.logInfoModalWrapper}>
            <View style={styles.accessPaymentModalHeader}>
              <Text
                style={[
                  styles.infoHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].accessPaymentHeaderTxt}
              </Text>
            </View>
            <View style={styles.accessPaymentImg}>
              <Image
                style={styles.img}
                source={Constants.IMAGES.backgrounds.paymentMethod}
                resizeMode={'contain'}
              />
            </View>
            <View
              style={[
                styles.accesssPaymentModalDesc1,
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
                {Constants.TXTS[props.language].paymentDesc}
              </Text>
            </View>
            <View
              style={[
                styles.accesssPaymentModalDesc2,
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
                {Constants.TXTS[props.language].paymentDesc2}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleDontShow}
              activeOpacity={1}
              style={[
                styles.accesssPaymentModalDesc3,
                {flexDirection: props.language ? 'row' : 'row-reverse'},
              ]}>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {Constants.TXTS[props.language].dontShowAgain}
              </Text>
              {showModalState ? (
                <IconF
                  name={'check-square'}
                  size={wp(7)}
                  color={Types.COLORS.hexDarkGreen}
                />
              ) : (
                <IconF
                  name={'square'}
                  size={wp(7)}
                  color={Types.COLORS.hexDarkGreen}
                />
              )}
            </TouchableOpacity>
            <NeuMorphButton
              innerStyle={styles.confirmBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              onPress={handlePaymentMethodBtn}
              text={Constants.TXTS[props.language].confirm}
              text2={''}
              customTxtStyle={{
                // color: Types.COLORS.black,
                size: wp(4),
                x: wp(27),
                y: wp(5),
              }}
              itemSelected={true}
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
  const handlePaymentMethodBtn = () => {
    setPaymentModal(false);
    props.updateShowModal(showModalState);
    props.navigation.pop(props.route.params.pop);
  };
  const handleDontShow = () => {
    setShowModalState(!showModalState);
  };
  return (
    // <View Style={styles.scrollContainer}>
    <View style={styles.scrollContainer}>
      <Modalize
        scrollViewProps={{horizontal: true}}
        tapGestureEnabled={false}
        panGestureEnabled={false}
        ref={modalizeRef}
        adjustToContentHeight={true}
        modalStyle={styles.persianModalWrapper}
        childrenStyle={styles.persianDatePickerContainer}>
        <PersianDatePicker
          startYear={1400}
          endYear={1500}
          font={Types.FONTS[props.language]}
          onConfirm={res => handleOnConfirmDatePicker(res)}
          defaultValue={[
            +persianNowDate.current.split('/')[0],
            +persianNowDate.current.split('/')[1],
            +persianNowDate.current.split('/')[2],
          ]}
        />
      </Modalize>
      <ScrollView contentContainerStyle={styles.container} style={{flex: 1}}>
        {props.route.params.userType == 'AppUser' &&
        props.route.params.protocolType == 3 &&
        modelId.current !== 3 ? (
          <View
            style={[
              styles.remoteWrapper,
              {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
            ]}>
            <View
              style={[
                styles.remoteTxtWrapper,
                {
                  flexDirection: props.language ? 'row' : 'row-reverse',
                },
              ]}>
              <Text
                style={[
                  styles.remoteTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].remoteAccess}
              </Text>
              <TouchableOpacity
                style={styles.iconWrapper}
                onPress={() => setRemoteAccessModal(true)}>
                <IconF
                  name="info"
                  size={wp(5)}
                  color={Types.COLORS.hexDarkGreen}
                />
              </TouchableOpacity>
            </View>
            <Switch
              reverse={props.language == 0 ? true : false}
              isOn={isEnabled}
              onSwitchClick={toggleSwitch}
              size="large"
            />
          </View>
        ) : (
          <View />
        )}
        <View
          style={[
            styles.headerContainer,
            {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
          ]}>
          <Text
            style={[
              styles.timeSpanTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].setTimeSpan}
          </Text>
        </View>
        <View
          style={styles.startEndContainer}
          pointerEvents={
            props.route.params.accessTimeType == 3 ? 'none' : 'auto'
          }>
          <Pressable
            onPress={startOnPress}
            android_ripple={{
              color: Types.COLORS.hexSuperLightGray,
              foreground: true,
            }}
            style={({pressed}) => [
              styles.startContainer,
              {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
            ]}>
            <Text
              style={[
                styles.startEndTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].startDate}
            </Text>
            <Text
              style={[
                styles.selectedStartDate,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {startDate}
            </Text>
          </Pressable>
          <Pressable
            onPress={endOnPress}
            android_ripple={{
              color: Types.COLORS.hexSuperLightGray,
              foreground: true,
            }}
            style={({pressed}) => [
              styles.endContainer,
              {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
            ]}>
            <Text
              style={[
                styles.startEndTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].endDate}
            </Text>
            <Text
              style={[
                styles.selectedEndDate,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {endDate}
            </Text>
          </Pressable>
        </View>
        <View
          style={[
            styles.headerContainer,
            {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
          ]}>
          <Text
            style={[
              styles.timeSpanTxt,
              {fontFamily: Types.FONTS[props.language]},
            ]}>
            {Constants.TXTS[props.language].recurring}
          </Text>
        </View>
        <View
          style={styles.recurringContainer}
          pointerEvents={
            props.route.params.accessTimeType == 3 ? 'none' : 'auto'
          }>
          {props.route.params.accessTimeType != 0 ? (
            <View style={styles.weekDaysContainer}>
              <WeekDays
                disable={false}
                selectedDays={selectedDays}
                language={props.language}
                weekTxtStyle={{
                  fontSize: props.language ? wp(4) : wp(3),
                }}
                weekWrapperStyle={{height: '20%'}}
                weekBtnStyle={{
                  width: wp(12),
                  height: wp(12),
                  borderRadius: wp(12) / 2,
                  marginHorizontal: wp(1),
                }}
                onDayPress={day => onDayPress(day)}
              />
            </View>
          ) : (
            <View style={[styles.weekDaysContainer, {borderBottomWidth: 0}]} />
          )}
          <Pressable
            onPress={fromOnPress}
            android_ripple={{
              color: Types.COLORS.hexSuperLightGray,
              foreground: true,
            }}
            style={({pressed}) => [
              styles.fromContainer,
              {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
            ]}>
            <Text
              style={[
                styles.startEndTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].fromDate}
            </Text>
            <Text
              style={[
                styles.selectedEndDate,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {fromDate}
            </Text>
          </Pressable>
          <Pressable
            onPress={toTimeOnPress}
            android_ripple={{
              color: Types.COLORS.hexSuperLightGray,
              foreground: true,
            }}
            style={({pressed}) => [
              styles.toContainer,
              {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
            ]}>
            <Text
              style={[
                styles.startEndTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].toDate}
            </Text>
            <Text
              style={[
                styles.selectedEndDate,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {toDate}
            </Text>
          </Pressable>
        </View>
        <NeuMorphButton
          innerStyle={styles.addBtnStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          loading={btnLoading}
          loadingStyle={styles.loadingStyle}
          onPress={createInvitationHandle}
          text={
            props.route.params.userType == 'AppUser'
              ? Constants.TXTS[props.language].createInvite
              : Constants.TXTS[props.language].addRemote
          }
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
          // buttonText={
          //   props.route.params.userType == 'AppUser'
          //     ? Constants.TXTS[props.language].createInvite
          //     : Constants.TXTS[props.language].addRemote
          // }
        />
        {startDateModal()}
        {endDateModal()}
        {fromTimeModalWrapper()}
        {toTimeModalWrapper()}
        {remoteAccessDescModal()}
        {paymentModal()}
      </ScrollView>
    </View>
    // </View>
  );
};
const mapStateToProps = state => {
  const {theme, language, showModal} = state.UserSettingsReducer;
  const {picture, firstName, legacyUserId, refreshToken, accessToken} =
    state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;
  const {actionGroupArray} = state.ActionGroupReducer;

  return {
    showModal,
    accessToken,
    refreshToken,
    legacyUserId,
    theme,
    language,
    picture,
    firstName,
    devicesArray,
    actionGroupArray,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
  updateShowModal,
};
export default connect(mapStateToProps, mapDispatchToProps)(SetCustomSchedule);
const styles = StyleSheet.create({
  accessPaymentImg: {
    alignItems: 'center',
    height: '43%',
    justifyContent: 'center',
    width: '90%',
    // backgroundColor: 'blue',
  },
  accessPaymentModalHeader: {
    alignItems: 'center',
    height: '6%',
    justifyContent: 'center',
    width: '95%',
    // backgroundColor: 'blue'
  },
  accesssPaymentModalDesc1: {
    alignItems: 'center',
    height: '13%',
    justifyContent: 'flex-start',
    width: '85%',
    // backgroundColor: 'red',
  },
  accesssPaymentModalDesc2: {
    alignItems: 'center',
    height: '13%',
    justifyContent: 'flex-start',
    width: '85%',
    // backgroundColor: 'blue',
  },
  accesssPaymentModalDesc3: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '10%',
    justifyContent: 'space-around',
    width: '70%',
    // backgroundColor: 'blue',
  },
  addBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  closeBtn: {
    alignItems: 'center',
    height: wp(7),
    justifyContent: 'center',
    width: wp(7),
  },
  closeWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '10%',
    justifyContent: 'flex-start',
    width: '95%',
    // backgroundColor: 'red'
  },
  confirmBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(15),
    width: wp(75),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flexGrow: 1,
    // paddingVertical: wp(5),
  },
  dateModalContainer: {
    alignItems: 'center',
    height: wp(100),
    justifyContent: 'space-around',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  endContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    width: '100%',
    // backgroundColor: 'red',
  },
  fromContainer: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    flexDirection: 'row',
    height: '33%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    width: '100%',
    // backgroundColor: 'red',
  },
  headerContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(5),
    justifyContent: 'flex-start',
    marginVertical: wp(2),
    paddingHorizontal: wp(3),
    width: wp(100),
  },
  iconWrapper: {
    alignItems: 'center',
    height: wp(6),
    justifyContent: 'center',
    marginHorizontal: wp(2),
    width: wp(6),
    // backgroundColor: 'red'
  },
  img: {
    height: '99%',
    width: '99%',
    // backgroundColor: 'blue',
  },
  infoDescTxt: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  infoHeaderTxt: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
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
  logInfoDescBodyModal1: {
    alignItems: 'center',
    height: '70%',
    justifyContent: 'flex-start',
    width: '80%',
    // backgroundColor: 'red',
  },
  logInfoHeaderWrapper: {
    alignItems: 'center',
    height: '20%',
    justifyContent: 'center',
    width: '95%',
    // backgroundColor: 'blue'
  },
  logInfoModalWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: wp(3),
  },
  modalBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(75),
  },
  persianDatePickerContainer: {
    alignItems: 'center',
    height: wp(85),
    justifyContent: 'center',
    width: wp(90),
  },
  persianModalWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    width: wp(90),
  },
  recurringContainer: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    borderTopWidth: 0.7,
    height: wp(45),
    justifyContent: 'center',
    marginBottom: wp(15),
    width: wp(100),
    // backgroundColor: 'red',
  },
  remoteTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  remoteTxtWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '100%',
    width: '60%',
  },
  remoteWrapper: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    flexDirection: 'row',
    height: wp(15),
    justifyContent: 'space-between',
    marginBottom: wp(15),
    paddingHorizontal: wp(5),
    width: wp(100),
    // backgroundColor: 'red',
  },
  scrollContainer: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  selectedEndDate: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  selectedStartDate: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  startContainer: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    flexDirection: 'row',
    height: '50%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    width: '100%',
    // backgroundColor: 'red',
  },
  startEndContainer: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    borderTopWidth: 0.7,
    height: wp(30),
    justifyContent: 'center',
    marginBottom: wp(15),
    width: wp(100),
    // backgroundColor: 'red',
  },
  startEndTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  timeSpanTxt: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    textAlign: 'left',
  },
  toContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '33%',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    width: '100%',
    // backgroundColor: 'red',
  },
  weekDaysContainer: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    height: '33%',
    justifyContent: 'center',
    paddingHorizontal: wp(3),
    width: '100%',
    // backgroundColor: 'red',
  },
});
