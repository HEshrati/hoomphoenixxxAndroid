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
import {
  CubeSlider,
  NeuMorphButton,
  WeekDays,
  Blur_Modal_New,
  PersianDatePicker,
  Switch,
  Input,
} from '../Common';
import {Modalize} from 'react-native-modalize';
import DatePicker from 'react-native-date-picker';
import {format} from 'date-fns';
import {
  AddSchedule,
  GetTokenAPI,
  PingAPI,
  DeleteSchedule,
  EditSchedule,
} from '../utils/PhoenixServer';
import {Utils} from '../utils/BleLayers/BleUtils';
import {PhoenixMessageHandler} from '../utils/tools';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import BleProtocol from '../utils/BleProtocol3.js';
import * as PhoenixBleTypes from '../utils/PhoenixTypes';
import Toast from 'react-native-toast-message';
import moment from 'jalali-moment';
import IconF from 'react-native-vector-icons/Feather';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
let bleProtocol = new BleProtocol();
let MessageHandler = new PhoenixMessageHandler();

const SchedulingHood = props => {
  // console.log('SetCustomSchedule:', props.route.params);
  const sharedKey = useRef('');
  const [isEnabled, setIsEnabled] = useState(false);
  const [lightIsEnabled, setLightIsEnabled] = useState(false);
  const toggleSwitch = () => {
    if (isEnabled) setSelectedHoodLevel(0);
    else setSelectedHoodLevel(1);
    setIsEnabled(previousState => !previousState);
  };
  const toggleLightSwitch = () => {
    if (lightIsEnabled) setSelectedLightLevel(0);
    else setSelectedLightLevel(1);
    setLightIsEnabled(previousState => !previousState);
  };
  const speedItemsArray = useRef([
    {
      name: 'fan-off',
      id: 0,
      title: Constants.TXTS[props.language].motorSpeedTxts[0],
    },
    {
      name: 'fan-speed-1',
      id: 1,
      title: Constants.TXTS[props.language].motorSpeedTxts[1],
    },
    {
      name: 'fan-speed-2',
      id: 2,
      title: Constants.TXTS[props.language].motorSpeedTxts[2],
    },
    {
      name: 'fan-speed-3',
      id: 3,
      title: Constants.TXTS[props.language].motorSpeedTxts[3],
    },
  ]);
  const lightState = useRef([
    {
      name: [
        Constants.IMAGES.cubeLightIcons[0],
        Constants.IMAGES.cubeLightIcons[1],
      ],
      id: 0,
      title: Constants.TXTS[props.language].lightStateTxts[0],
    },
    {
      name: [
        Constants.IMAGES.cubeLightIcons[4],
        Constants.IMAGES.cubeLightIcons[5],
      ],
      id: 1,
      title: Constants.TXTS[props.language].lightStateTxts[1],
    },
    {
      name: [
        Constants.IMAGES.cubeLightIcons[2],
        Constants.IMAGES.cubeLightIcons[3],
      ],
      id: 2,
      title: Constants.TXTS[props.language].lightStateTxts[2],
    },
    {
      name: [
        Constants.IMAGES.cubeLightIcons[6],
        Constants.IMAGES.cubeLightIcons[7],
      ],
      id: 3,
      title: Constants.TXTS[props.language].lightStateTxts[3],
    },
  ]);
  const [hoodColorLevelValue, setHoodColorLevelValue] = useState();
  const [hoodDimmerValue, setHoodDimmerValue] = useState(10);
  const [selectedLightLevel, setSelectedLightLevel] = useState(0);
  const [selectedHoodLevel, setSelectedHoodLevel] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const startDateInMs = useRef(0);
  const endDateInMs = useRef(0);
  const [fromDate, setFromDate] = useState('');
  const [scheduleName, setScheduleName] = useState(
    props.route.params.actionType
      ? props.route.params.initialValues.schedule_name
      : '',
  );
  const [toDate, setToDate] = useState('');
  const fromTimeInMs = useRef(0);
  const toTimeInMs = useRef(0);
  const [sdateModal, setSDateModal] = useState(false);
  const [edateModal, setEDateModal] = useState(false);
  const [fromTimeMOdal, setFromTimeModal] = useState(false);
  const [toTimeModal, setToTimeModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState([1, 2, 3, 4, 5, 6, 7]);
  const [date, setDate] = useState(new Date());
  const invitedLocalId = useRef();
  const deviceId = useRef();
  const peripheral = useRef();
  const totalBtn = useRef();
  const modalizeRef = useRef(null);
  const modalizeEndRef = useRef(null);
  const persianStartEndState = useRef(0);
  const persianStartDate = useRef(moment().locale('fa').format('YYYY/MM/DD'));
  const persianEndDate = useRef(moment().locale('fa').format('YYYY/MM/DD'));
  const [btnLoading, setBtnLoading] = useState(false);
  const [deleteBtnLoading, setDeleteBtnLoading] = useState(false);
  const [scheduleNameModal, setScheduleNameModal] = useState(false);
  useEffect(() => {
    if (props.route.params.initialValues) {
      for (let i of props.route.params.initialValues.actions.actions_array) {
        switch (i.action_type_id) {
          case Types.CUBE_HOOD_ACTIONS.speed:
            setSelectedHoodLevel(i.action_cmd_index_byte);
            if (i.action_cmd_index_byte !== 0) {
              setIsEnabled(true);
            }
            break;
          case Types.CUBE_HOOD_ACTIONS.dimmer:
            setHoodDimmerValue(i.action_cmd_index_byte);
            break;
          case Types.CUBE_HOOD_ACTIONS.color:
            setHoodColorLevelValue(i.action_cmd_index_byte);
            break;
          case Types.CUBE_HOOD_ACTIONS.lightState:
            setSelectedLightLevel(i.action_cmd_index_byte);
            if (i.action_cmd_index_byte !== 0) {
              setLightIsEnabled(true);
            }
            break;
        }
      }
      setSelectedDays(props.route.params.initialValues.schedule_time.week_days);
      setStartDate(
        props.language == 0
          ? moment(
              props.route.params.initialValues.schedule_time.from_date
                .substring(
                  0,
                  props.route.params.initialValues.schedule_time.from_date.indexOf(
                    'T',
                  ),
                )
                .replace(/-/g, '/'),
              'YYYY/MM/DD',
            )
              .locale('fa')
              .format('YYYY/MM/DD')
          : props.route.params.initialValues.schedule_time.from_date.substring(
              0,
              props.route.params.initialValues.schedule_time.from_date.indexOf(
                'T',
              ),
            ),
      );
      startDateInMs.current = Date.parse(
        props.route.params.initialValues.schedule_time.from_date,
      );
      endDateInMs.current = Date.parse(
        props.route.params.initialValues.schedule_time.to_date,
      );
      // if (props.language) {
      // } else {
      // console.log(
      //   'set start date:',
      //   props.route.params.initialValues.schedule_time.from_date,
      // );
      persianStartDate.current = moment(
        props.route.params.initialValues.schedule_time.from_date
          .substring(
            0,
            props.route.params.initialValues.schedule_time.from_date.indexOf(
              'T',
            ),
          )
          .replace(/-/g, '/'),
        'YYYY/MM/DD',
      )
        .locale('fa')
        .format('YYYY/MM/DD');
      persianEndDate.current = moment(
        props.route.params.initialValues.schedule_time.to_date
          .substring(
            0,
            props.route.params.initialValues.schedule_time.from_date.indexOf(
              'T',
            ),
          )
          .replace(/-/g, '/'),
        'YYYY/MM/DD',
      )
        .locale('fa')
        .format('YYYY/MM/DD');
      // let intialStartDate = new Date(
      //   persianStartDate.current.replace(/[/]/g, '-'),
      // );
      // let persianMS = intialStartDate.getTime();
      // startDateInMs.current = persianMS;
      // let intialEndDate = new Date(
      //   persianEndDate.current.replace(/[/]/g, '-'),
      // );
      // let persianEndMS = intialEndDate.getTime();
      // endDateInMs.current = persianEndMS;
      // }
      let fromHour = Math.floor(
        props.route.params.initialValues.schedule_time.from_day_time / 60,
      );
      let fromMinutes =
        props.route.params.initialValues.schedule_time.from_day_time % 60;

      let toHour = Math.floor(
        props.route.params.initialValues.schedule_time.to_day_time / 60,
      );
      let toMinutes =
        props.route.params.initialValues.schedule_time.to_day_time % 60;

      let fromTime = `${fromHour.toString().padStart(2, '0')}:${fromMinutes
        .toString()
        .padStart(2, '0')}`;
      let toTime = `${toHour.toString().padStart(2, '0')}:${toMinutes
        .toString()
        .padStart(2, '0')}`;
      setFromDate(fromTime);
      let timeParts = fromTime.split(':');
      fromTimeInMs.current =
        +timeParts[0] * (60000 * 60) + +timeParts[1] * 60000;
      setToDate(toTime);
      let toTimeParts = toTime.split(':');
      toTimeInMs.current =
        +toTimeParts[0] * (60000 * 60) + +toTimeParts[1] * 60000;
      setEndDate(
        props.language == 0
          ? moment(
              props.route.params.initialValues.schedule_time.to_date
                .substring(
                  0,
                  props.route.params.initialValues.schedule_time.to_date.indexOf(
                    'T',
                  ),
                )
                .replace(/-/g, '/'),
              'YYYY/MM/DD',
            )
              .locale('fa')
              .format('YYYY/MM/DD')
          : props.route.params.initialValues.schedule_time.to_date.substring(
              0,
              props.route.params.initialValues.schedule_time.to_date.indexOf(
                'T',
              ),
            ),
      );
    }
  }, []);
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
    // lanDetector = languageDetector.isProbablyArabic(
    //   response.data.settings.action_group_name,
    // );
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
  //   useEffect(() => {
  //     // console.log(
  //     //   'startDateInMs.current:::',
  //     //   startDateInMs.current,
  //     //   endDateInMs.current,
  //     // );
  //     if (startDateInMs.current && endDateInMs.current) {
  //       let startDateFormatted = format(
  //         props.route.params.accessTimeType == 3 ? date : startDateInMs.current,
  //         'yyyy/MM/dd',
  //       );
  //       setStartDate(startDateFormatted);
  //       let endDateFormatted = format(endDateInMs.current, 'yyyy/MM/dd');
  //       setEndDate(
  //         props.route.params.accessTimeType == 3 ? 'unlimited' : endDateFormatted,
  //       );
  //       let timeFormatted = format(startDateInMs.current, 'h:mm a');
  //       setFromDate(
  //         props.route.params.accessTimeType == 3 ? 'unlimited' : timeFormatted,
  //       );
  //       setToDate(
  //         props.route.params.accessTimeType == 3 ? 'unlimited' : timeFormatted,
  //       );
  //     }
  //     if (props.route.params.accessTimeType != 4) {
  //       setSelectedDays([1, 2, 3, 4, 5, 6, 7]);
  //     }
  //   }, []);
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
                y: wp(5),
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
                x: wp(30),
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
                x: wp(30),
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
                x: wp(30),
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
  const onOpenEndDate = () => {
    modalizeEndRef.current?.open();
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
    modalizeEndRef.current?.close();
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
      onOpenEndDate();
    }
  };
  const fromOnPress = () => {
    setFromTimeModal(true);
  };
  const toTimeOnPress = () => {
    setToTimeModal(true);
  };
  const createSchedulePayload = () => {
    return new Promise((resolve, reject) => {
      // console.log('startDateInMs.current:', startDateInMs.current);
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
        fromMinutes,
        fromHours,
        fromDay,
        fromMonth,
        ...startYear,
      ]);
      // console.log('fromDatePacket:', fromDatePacket);
      // console.log('endDateInMs.current:', endDateInMs.current);
      let initialEndDate = new Date(endDateInMs.current);
      let toMinutes = initialEndDate.getMinutes();
      let toHours = initialEndDate.getHours();
      let toDay = initialEndDate.getDate();
      let toMonth = initialEndDate.getMonth() + 1;
      let toYear = initialEndDate.getFullYear();

      let endYear = Utils.unsignedIntegerToByteArrayWithoutReverse(toYear, 2);
      let toDatePacket = new Uint8Array([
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
      // actionGrpForServer.push({
      //   action_type_id: 5,
      //   action_cmd_index_byte: 0, // 0 DC
      //   action_cmd_time_byte: 0, // 0 DC
      // });
      // actionGrpForServer.push({
      //   action_type_id: 6,
      //   action_cmd_index_byte: 0, // 0 DC
      //   action_cmd_time_byte: 0, // 0 DC
      // });
      // actionGrpForServer.push({
      //   action_type_id: 7,
      //   action_cmd_index_byte: 0, // 0 DC
      //   action_cmd_time_byte: 0, // 0 DC
      // });
      // actionGrpForServer.push({
      //   action_type_id: 8,
      //   action_cmd_index_byte: 0, // 0 DC
      //   action_cmd_time_byte: 0, // 0 DC
      // });
      // console.log('weekDays:', weekDays);
      let payload = new Uint8Array([
        0, //start condition type
        0, //end condition type
        ...fromDatePacket,
        ...toDatePacket,
        ...fromTime,
        ...toTime,
        weekDays,
        4, // ations len
        0, // execution type (0: pararel, 1: sequential)
        5, //speed type
        selectedHoodLevel, //speed value
        0,
        8, //light state type
        selectedLightLevel, //light state value
        0,
        7, // light color type
        hoodColorLevelValue, //light color calue
        0,
        6, // light dimmer type
        hoodDimmerValue, // light dimmer value
        0,
      ]);
      // console.log('payload:', payload);
      resolve(payload);
    });
  };
  const scheduleHandler = () => {
    if (startDateInMs.current > endDateInMs.current) {
      setScheduleNameModal(false);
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
    // console.log('startDateInMs.current:', startDateInMs.current);
    // console.log('endDateInMs.current:', endDateInMs.current);
    // console.log('fromTimeInMs.current:', fromTimeInMs.current);
    // console.log('toTimeInMs.current:', toTimeInMs.current);
    // console.log('selectedDays.length:', selectedDays.length);
    if (
      startDateInMs.current &&
      endDateInMs.current &&
      fromTimeInMs.current &&
      toTimeInMs.current &&
      selectedDays.length != 0
    ) {
      setScheduleNameModal(false);
      setBtnLoading(true);
      createSchedulePayload()
        .then(payload => {
          if (!props.route.params.actionType) {
            createScheduleOnDevice(payload);
          } else {
            editeExistedProgram(payload);
          }
        })
        .catch();
    } else {
      setScheduleNameModal(false);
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
  const createScheduleOnDevice = extraPayload => {
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.ADD_SCHEDULE,
      2,
    );
    // console.log('peri:', peripheral.current);
    // console.log('sharedKey.current:', sharedKey.current);
    // console.log('props.legacyUserId:', props.legacyUserId);
    // console.log('payload:', payload);
    // console.log('extraPayload:', extraPayload);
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
        // console.log('add schedule response %', res);
        bleProtocol.disconnect();
        // setScheduleOnServer(res.scheduleLocalId);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              setScheduleOnServer(null, res.scheduleLocalId);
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
      .catch(error => {
        // console.log('add scgedule error:', error);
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
        bleProtocol.disconnect();
      });
  };
  const setScheduleOnServer = (newAccessToken, scheduleLocalId) => {
    // console.log('selectedHoodLevel:', selectedHoodLevel);
    // console.log('hoodDimmerValue:', hoodDimmerValue);
    // console.log('hoodColorLevelValue:', hoodColorLevelValue);
    // console.log('selectedLightLevel:', selectedLightLevel);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let initialFromTime = new Date(fromTimeInMs.current);
    let fromHour = initialFromTime.getHours();
    let fromMinutes = initialFromTime.getMinutes();

    let initialToTime = new Date(toTimeInMs.current);
    let toHour = initialToTime.getHours();
    let toMinutes = initialToTime.getMinutes();
    let scheduleObj = {
      schedule_type_id: 0, // 0 local 1 online
      schedule_local_id: scheduleLocalId,
      schedule_name: scheduleName,
      is_fixed: false,
      is_enable: false,
      start_condition_type_id: 0, // 0 time 1 state
      end_condition_type_id: 0, // 0 time 1 state 2 null
      schedule_time: {
        from_date: startDateInMs.current,
        to_date: endDateInMs.current,
        from_day_time: fromHour * 60 + fromMinutes, // based on minutes ( 0 means 00:00 and 780 means 13:00)
        to_day_time: toHour * 60 + toMinutes, // based on minutes ( 0 means 00:00 and 780 means 13:00)
        week_days: selectedDays,
      },
      start_state_type_id: null,
      start_state_type_value: null,
      end_state_type_id: null,
      end_state_type_value: null,
      actions: {
        actions_count: 4,
        execution_type: 0, // 0 parallel, 1 sequential
        actions_array: [
          {
            action_type_id: 5,
            action_cmd_index_byte: selectedHoodLevel,
            action_cmd_time_byte: 0,
          },
          {
            action_type_id: 6,
            action_cmd_index_byte: hoodDimmerValue,
            action_cmd_time_byte: 0,
          },
          {
            action_type_id: 7,
            action_cmd_index_byte: hoodColorLevelValue,
            action_cmd_time_byte: 0,
          },
          {
            action_type_id: 8,
            action_cmd_index_byte: selectedLightLevel,
            action_cmd_time_byte: 0,
          },
        ],
      },
    };
    // console.log('hoodColorLevelValue:', hoodColorLevelValue);
    // console.log('hoodDimmerValue:', hoodDimmerValue);
    // console.log('schedule obj send to the server:', JSON.stringify(scheduleObj));
    AddSchedule(token, props.route.params.actionGrpId, scheduleObj)
      .then(response => {
        // console.log('add schedule on server res:', response);
        if (response.statusCode == '200') {
          setBtnLoading(false);
          Toast.show({
            type: 'HoomSuccess',
            text1:
              props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          props.navigation.pop(1);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                setScheduleOnServer(
                  response.data.access_token,
                  scheduleLocalId,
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
              setBtnLoading(false);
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
        // console.log('add schedule on server err:', error);
        setBtnLoading(false);
      });
  };
  const addNameForSchedule = () => {
    return (
      <Blur_Modal_New
        visible={scheduleNameModal}
        onClcoseClick={() => {
          setScheduleNameModal(false);
        }}
        iconName={'rename-box'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexLightGreen}
        content={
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
                  {Constants.TXTS[props.language].setNameForSchedule}
                </Text>
                <Input
                  autoComplete={'name-family'}
                  canvaStyle={{width: wp(65), height: wp(18)}}
                  style={styles.editNameInputStyle}
                  rtl={props.language == 0 ? true : false}
                  editableInput={true}
                  txtFocus={true}
                  placeholderTextColor={Types.COLORS.hexLightGrey}
                  placeholder={Constants.TXTS[props.language].scheduleName}
                  keyboardType="email-address"
                  font={Types.FONTS[props.language]}
                  returnKeyType="done"
                  selectionColor={Types.COLORS.hexDarkBlue}
                  onChangeText={name => {
                    setScheduleName(name);
                  }}
                  value={scheduleName}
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
                    // marginBottom: wp(3),
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  onPress={() => {
                    if (scheduleName) {
                      scheduleHandler();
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
              </View>
            </View>
          </View>
        }
      />
    );
  };
  const editeExistedProgram = extraPayload => {
    // ScheduleState == add schedule
    // extrapayload byte = 0 existed scheduleId like add
    // response confirm
    // API editSchedule
    // input obj API
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.EDIT_SCHEDULE,
      2,
    );
    let extraPayloadWithId = new Uint8Array([
      props.route.params.initialValues.schedule_local_id,
      ...extraPayload,
    ]);
    // console.log('extraPayload for edit:', extraPayloadWithId);
    bleProtocol
      .phoenixDoTheJob(
        peripheral.current,
        sharedKey.current,
        PhoenixBleTypes.MESSAGE_TYPE.PLAINDATA,
        props.legacyUserId,
        PhoenixBleTypes.COMMAND_ID.REQUESTDATA,
        payload,
        extraPayloadWithId,
        null,
        null,
        null,
      )
      .then(res => {
        // console.log('add schedule response %', res);
        bleProtocol.disconnect();
        // setScheduleOnServer(res.scheduleLocalId);
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              editeExistedProgramFromServer(null);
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
      .catch(error => {
        // console.log('add scgedule error:', error);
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
        bleProtocol.disconnect();
      });
  };
  const deleteExistedProgram = () => {
    setDeleteBtnLoading(true);
    // ScheduleState == add schedule
    // extrapayload byte = 0 existed scheduleId just one byte
    // response confirm
    // API DeleteSchedule
    // input scheduleId API
    // console.log(
    //   'delete schedule id:',
    //   props.route.params.initialValues.schedule_local_id,
    // );
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      PhoenixBleTypes.COMMAND_ID.DELETE_SCHEDULE,
      2,
    );
    let extraPayload = new Uint8Array([
      props.route.params.initialValues.schedule_local_id,
    ]);
    // console.log('schedule state extra payload:', extraPayload);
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
        // console.log('change schedule state response %', res);
        bleProtocol.disconnect();
        MessageHandler.MessageCreator(res.status, props.language)
          .then(messageObj => {
            if (messageObj.status) {
              deleteExistedProgramFromServer();
            } else {
              setDeleteBtnLoading(false);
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
            setDeleteBtnLoading(false);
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
        // console.log('chnage schedule state error:', error);
        bleProtocol.disconnect();
        setDeleteBtnLoading(false);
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
  const deleteExistedProgramFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(() => {
        DeleteSchedule(
          token,
          props.route.params.actionGrpId,
          props.route.params.initialValues.schedule_local_id,
        )
          .then(response => {
            if (response.statusCode == '200') {
              Toast.show({
                type: 'HoomSuccess',
                text1:
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              setDeleteBtnLoading(false);
              props.navigation.pop(1);
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    deleteExistedProgramFromServer(response.data.access_token);
                  }
                })
                .catch(error => {
                  setDeleteBtnLoading(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].somethingWrong,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                  // console.log('err in get token', err);
                });
            } else {
              setDeleteBtnLoading(false);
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
          .catch();
      })
      .catch(() => {
        setDeleteBtnLoading(false);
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
  const editeExistedProgramFromServer = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let initialFromTime = new Date(fromTimeInMs.current);
    let fromHour = initialFromTime.getHours();
    let fromMinutes = initialFromTime.getMinutes();

    let initialToTime = new Date(toTimeInMs.current);
    let toHour = initialToTime.getHours();
    let toMinutes = initialToTime.getMinutes();
    let scheduleObj = {
      schedule_local_id: props.route.params.initialValues.schedule_local_id,
      schedule_name: scheduleName,
      start_condition_type_id: 0, // 0 time 1 state
      end_condition_type_id: 0, // 0 time 1 state 2 null
      schedule_time: {
        from_date: startDateInMs.current,
        to_date: endDateInMs.current,
        from_day_time: fromHour * 60 + fromMinutes, // based on minutes ( 0 means 00:00 and 780 means 13:00)
        to_day_time: toHour * 60 + toMinutes, // based on minutes ( 0 means 00:00 and 780 means 13:00)
        week_days: selectedDays,
      },
      start_state_type_id: null,
      start_state_type_value: null,
      end_state_type_id: null,
      end_state_type_value: null,
      actions: {
        actions_count: 4,
        execution_type: 0, // 0 parallel, 1 sequential
        actions_array: [
          {
            action_type_id: 5,
            action_cmd_index_byte: selectedHoodLevel,
            action_cmd_time_byte: 0,
          },
          {
            action_type_id: 6,
            action_cmd_index_byte: hoodDimmerValue,
            action_cmd_time_byte: 0,
          },
          {
            action_type_id: 7,
            action_cmd_index_byte: hoodColorLevelValue,
            action_cmd_time_byte: 0,
          },
          {
            action_type_id: 8,
            action_cmd_index_byte: selectedLightLevel,
            action_cmd_time_byte: 0,
          },
        ],
      },
    };
    // console.log('props.route.params.actionGrpId: ', props.route.params.actionGrpId);
    // console.log('scheduleObj: ', scheduleObj);
    PingAPI()
      .then(() => {
        EditSchedule(token, props.route.params.actionGrpId, scheduleObj)
          .then(response => {
            // console.log('edit response:', response);
            if (response.statusCode == '200') {
              Toast.show({
                type: 'HoomSuccess',
                text1:
                  props.language == 0
                    ? response.message.fa
                    : response.message.en,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              setBtnLoading(false);
              props.navigation.pop(1);
            } else if (response.statusCode == '401') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    editeExistedProgramFromServer(response.data.access_token);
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
                  // console.log('err in get token', err);
                });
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
          .catch();
      })
      .catch(() => {
        setBtnLoading(false);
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
  return (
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
            +persianStartDate.current.split('/')[0],
            +persianStartDate.current.split('/')[1],
            +persianStartDate.current.split('/')[2],
          ]}
        />
      </Modalize>
      <Modalize
        scrollViewProps={{horizontal: true}}
        tapGestureEnabled={false}
        panGestureEnabled={false}
        ref={modalizeEndRef}
        adjustToContentHeight={true}
        modalStyle={styles.persianModalWrapper}
        childrenStyle={styles.persianDatePickerContainer}>
        <PersianDatePicker
          startYear={1400}
          endYear={1500}
          font={Types.FONTS[props.language]}
          onConfirm={res => handleOnConfirmDatePicker(res)}
          defaultValue={[
            +persianEndDate.current.split('/')[0],
            +persianEndDate.current.split('/')[1],
            +persianEndDate.current.split('/')[2],
          ]}
        />
      </Modalize>
      <ScrollView contentContainerStyle={styles.container} style={{flex: 1}}>
        <View style={[styles.remoteWrapper]}>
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
              {Constants.TXTS[props.language].hoodSpeedTxt}
            </Text>
            <Switch
              reverse={props.language == 0 ? true : false}
              isOn={isEnabled}
              onSwitchClick={toggleSwitch}
              size="large"
            />
          </View>
          <View
            style={[
              styles.speedIcontWrapper,
              {
                flexDirection: props.language ? 'row' : 'row-reverse',
              },
            ]}>
            {speedItemsArray.current.map((item, index) => {
              let isSelected = item.id == selectedHoodLevel;
              return (
                <TouchableOpacity
                  key={item.id.toString()}
                  onPress={() => {
                    if (isEnabled) {
                      if (item.id === 0) toggleSwitch();
                      setSelectedHoodLevel(item.id);
                    }
                  }}
                  style={styles.iconWrapper}>
                  <IconM
                    name={item.name}
                    size={wp(8)}
                    color={
                      isSelected
                        ? Types.COLORS.hexDarkGreen
                        : Types.COLORS.hexLightGrey
                    }
                  />
                  <Text
                    style={[
                      styles.speedStateTxt,
                      {
                        fontFamily: Types.FONTS[props.language],
                        color: isSelected
                          ? Types.COLORS.hexDarkGreen
                          : Types.COLORS.hexLightGrey,
                      },
                    ]}>
                    {speedItemsArray.current[item.id].title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <View style={[styles.hoodLightContainer]}>
          <View
            style={[
              styles.lightTxtWrapper,
              {
                flexDirection: props.language ? 'row' : 'row-reverse',
              },
            ]}>
            <Text
              style={[
                styles.remoteTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].hoodLightTxt}
            </Text>
            <Switch
              reverse={props.language == 0 ? true : false}
              isOn={lightIsEnabled}
              onSwitchClick={toggleLightSwitch}
              size="large"
            />
          </View>
          <View style={[styles.lightIcontWrapper]}>
            <View
              style={[
                styles.lightStateWrapper,
                {
                  flexDirection: props.language ? 'row' : 'row-reverse',
                },
              ]}>
              {lightState.current.map((lightItem, index) => {
                let isSelected = lightItem.id == selectedLightLevel;
                return (
                  <TouchableOpacity
                    key={lightItem.id.toString()}
                    style={[styles.iconWrapper]}
                    onPress={() => {
                      if (lightIsEnabled) {
                        if (lightItem.id === 0) toggleLightSwitch();
                        setSelectedLightLevel(lightItem.id);
                      }
                    }}>
                    <Image
                      source={lightItem.name[0]}
                      resizeMode={'contain'}
                      style={styles.lightIcon}
                    />
                    <Text
                      style={[
                        styles.lightTxt,
                        {
                          fontFamily: Types.FONTS[props.language],
                          color: isSelected
                            ? Types.COLORS.rgbLightGold
                            : Types.COLORS.hexLightGrey,
                        },
                      ]}>
                      {lightState.current[lightItem.id].title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View
              style={[
                styles.hoodMotorHeader,
                {
                  flexDirection: !props.language ? 'row' : 'row-reverse',
                },
              ]}>
              <IconF
                name={'sun'}
                size={wp(6)}
                color={Types.COLORS.hexDarkBlue}
                style={{marginHorizontal: wp(2)}}
              />
              <Text
                style={[
                  styles.speedTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].lightColor}
              </Text>
            </View>
            <CubeSlider
              gradient
              gradientArray={[
                Types.COLORS.hexWhite2,
                Types.COLORS.hexHoodYellow,
              ]}
              step={1}
              minValue={0}
              maxValue={255}
              style={{marginBottom: wp(2)}}
              onValueChange={value => {
                // console.log('on value change:', value);
                setHoodColorLevelValue(value);
              }}
              value={hoodColorLevelValue}
            />
            <View
              style={[
                styles.hoodMotorHeader,
                {
                  flexDirection: !props.language ? 'row' : 'row-reverse',
                },
              ]}>
              <IconF
                name={'sun'}
                size={wp(6)}
                color={Types.COLORS.hexDarkBlue}
                style={{marginHorizontal: wp(2)}}
              />
              <Text
                style={[
                  styles.speedTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].dimmer}
              </Text>
            </View>
            <CubeSlider
              gradient
              gradientArray={[
                Types.COLORS.hexLightGrey,
                Types.COLORS.hexSuperLightGray,
              ]}
              step={1}
              minValue={10}
              maxValue={100}
              // style={{marginVertical: wp(2)}}
              onValueChange={value => {
                // console.log('on value change:', value);
                setHoodDimmerValue(value);
              }}
              value={hoodDimmerValue}
            />
          </View>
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
            {Constants.TXTS[props.language].setTimeSpan}
          </Text>
        </View>
        <View style={styles.startEndContainer}>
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
        <View style={styles.recurringContainer}>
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
        {props.route.params.actionType ? (
          <NeuMorphButton
            innerStyle={styles.BtnIconStyle}
            gradientArray={[
              Types.COLORS.hexRedGradient1,
              Types.COLORS.hexRedGradient2,
            ]}
            text={Constants.TXTS[props.language].deleteSchedule}
            text2={''}
            customTxtStyle={{
              // color: Types.COLORS.black,
              size: wp(4),
              x: wp(30),
              y: wp(6),
            }}
            itemSelected={true}
            loadingStyle={styles.loadingStyle}
            // textstyle={{
            //   fontSize: wp(4),
            //   color: Types.COLORS.hexWhite2,
            //   fontFamily: Types.FONTS[props.language],
            // }}
            // buttonText={Constants.TXTS[props.language].deleteSchedule}
            loading={deleteBtnLoading}
            onPress={deleteExistedProgram}
          />
        ) : null}
        <NeuMorphButton
          innerStyle={styles.BtnIconStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          text={
            props.route.params.actionType
              ? Constants.TXTS[props.language].editSchedule
              : Constants.TXTS[props.language].addSchedule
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
          //   props.route.params.actionType
          //     ? Constants.TXTS[props.language].editSchedule
          //     : Constants.TXTS[props.language].addSchedule
          // }
          loadingStyle={styles.loadingStyle}
          loading={btnLoading}
          onPress={() => setScheduleNameModal(true)}
        />
        {startDateModal()}
        {endDateModal()}
        {fromTimeModalWrapper()}
        {toTimeModalWrapper()}
        {addNameForSchedule()}
      </ScrollView>
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {picture, firstName, legacyUserId, refreshToken, accessToken} =
    state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;
  const {actionGroupArray} = state.ActionGroupReducer;

  return {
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
};
export default connect(mapStateToProps, mapDispatchToProps)(SchedulingHood);
const styles = StyleSheet.create({
  BtnIconStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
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
  editNameInputStyle: {alignSelf: 'center', height: wp(18), width: wp(65)},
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
    // backgroundColor: 'blue',
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.7),
    textAlign: 'center',
  },
  hoodLightContainer: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    // flexDirection: 'row',
    height: wp(85),
    justifyContent: 'center',
    marginBottom: wp(5),
    // paddingHorizontal: wp(5),
    width: wp(100),
    // backgroundColor: 'red',
  },
  hoodMotorHeader: {
    alignItems: 'center',
    height: '10%',
    justifyContent: 'flex-start',
    width: '95%',
    marginBottom: wp(2),
    // flexDirection: 'row',
    // backgroundColor: 'red',
  },
  iconWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(15),
    justifyContent: 'space-between',
    width: wp(15),
  },
  lightIcon: {
    height: wp(13),
    width: wp(13),
  },
  lightIcontWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    height: '70%',
    width: '90%',
  },
  lightStateWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '33%',
    justifyContent: 'center',
    // backgroundColor: 'red',
    marginBottom: wp(5),
    // backgroundColor: 'red',
  },
  lightTxt: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
    paddingTop: wp(2),
  },
  lightTxtWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: wp(3),
    justifyContent: 'space-between',
    // backgroundColor: 'yellow',
    height: '12%',
    width: '90%',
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
    justifyContent: 'space-between',
    // backgroundColor: 'yellow',
    height: '30%',
    width: '90%',
  },
  remoteWrapper: {
    alignItems: 'center',
    borderBottomWidth: 0.7,
    borderColor: Types.COLORS.hexLightGrey,
    // flexDirection: 'row',
    height: wp(35),
    justifyContent: 'center',
    marginBottom: wp(5),
    // paddingHorizontal: wp(5),
    width: wp(100),
    // backgroundColor: 'red',
  },
  scrollContainer: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  selectedEndDate: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  selectedStartDate: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  speedIcontWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'blue',
    flexDirection: 'row',
    height: '70%',
    width: '90%',
  },
  speedStateTxt: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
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
    marginBottom: wp(5),
    width: wp(100),
    // backgroundColor: 'red',
  },
  startEndTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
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
  timeSpanTxt: {
    color: Types.COLORS.hexLightGrey,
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
