import React, {useEffect, useState, useRef} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import IconI from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/Feather';
import {NeuMorphButton} from '../Common';
import Toast from 'react-native-toast-message';
import {AvailableAccessTimeTypes, GetTokenAPI} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';

const SelectAccessTime = props => {
  // console.log('selecting access time page:', props.route.params.users);
  const [btnSelected, setBtnSelected] = useState();
  const [calculatedAmount, setCalculatedAmount] = useState('');
  const [loading, setLoading] = useState(true);
  // const selectedBtn = useRef();
  const defaultAccessTimes = useRef();
  const isMonitized = useRef();
  const availableKeys = useRef();
  useEffect(() => {
    getAccessTimeTypes();
    // console.log('showImg:', showImg.current);
  }, []);
  const getAccessTimeTypes = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    AvailableAccessTimeTypes(token, props.route.params.actionGrpId)
      .then(response => {
        if (response.statusCode == '200') {
          // console.log(
          //   'response get access time type:',
          //   JSON.stringify(response.data.is_monetized),
          // );
          defaultAccessTimes.current = response.data.access_time_types;
          isMonitized.current = response.data.is_monetized;
          availableKeys.current = response.data.available_user_counts;
          // console.log('default arr:', defaultAccessTimes.current[0]);
          setBtnSelected(defaultAccessTimes.current[0]);
          // console.log('btn selected', btnSelected);
          setLoading(false);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getAccessTimeTypes(response.data.access_token);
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
        // console.log('err in qr match:', error);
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
  useEffect(() => {
    if (btnSelected && props.route.params.users.length != 0) {
      let price =
        btnSelected.price *
        (props.route.params.users.length - availableKeys.current);
      let peiceWithCurrency = props.language
        ? price + ' Toman '
        : price + ' تومان ';
      setCalculatedAmount(peiceWithCurrency);
    }
  }, [btnSelected]);
  const continueHandle = () => {
    // console.log('selectedBtn', btnSelected.label);
    if (btnSelected.access_time_type_id == 4) {
      props.navigation.navigate('SetCustomSchedule', {
        isMonitized: isMonitized.current,
        edit: props.route.params.edit,
        pop: props.route.params.pop,
        accessTimeType: 4,
        startDateInMs: 0,
        endDateInMs: 0,
        userType: props.route.params.userType,
        users: props.route.params.users,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
        accessTypeId: btnSelected.access_time_type_id,
      });
    } else if (btnSelected.access_time_type_id == 3) {
      let date = new Date();
      let startDateToMs = date.getTime();
      // console.log('start ms:', startDateToMs);
      var tomorrow = new Date(date.getTime() + 24 * 60 * 60 * 1000);
      let endDateToMs = tomorrow.getTime();
      // console.log('end ms:', endDateToMs);
      props.navigation.navigate('SetCustomSchedule', {
        isMonitized: isMonitized.current,
        edit: props.route.params.edit,
        pop: props.route.params.pop,
        accessTimeType: 0,
        startDateInMs: startDateToMs,
        endDateInMs: endDateToMs,
        userType: props.route.params.userType,
        users: props.route.params.users,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
        accessTypeId: btnSelected.access_time_type_id,
      });
    } else if (btnSelected.access_time_type_id == 2) {
      let date = new Date();
      let startDateToMs = date.getTime();
      // console.log('start ms:', startDateToMs);
      var tomorrow = new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000);
      let endDateToMs = tomorrow.getTime();
      // console.log('end ms:', endDateToMs);
      props.navigation.navigate('SetCustomSchedule', {
        isMonitized: isMonitized.current,
        edit: props.route.params.edit,
        pop: props.route.params.pop,
        accessTimeType: 1,
        startDateInMs: startDateToMs,
        endDateInMs: endDateToMs,
        userType: props.route.params.userType,
        users: props.route.params.users,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
        accessTypeId: btnSelected.access_time_type_id,
      });
    } else if (btnSelected.access_time_type_id == 1) {
      let date = new Date();
      let startDateToMs = date.getTime();
      // console.log('start ms:', startDateToMs);
      var tomorrow = new Date(date.getTime() + 365 * 24 * 60 * 60 * 1000);
      let endDateToMs = tomorrow.getTime();
      // console.log('end ms:', endDateToMs);
      props.navigation.navigate('SetCustomSchedule', {
        isMonitized: isMonitized.current,
        edit: props.route.params.edit,
        pop: props.route.params.pop,
        accessTimeType: 2,
        startDateInMs: startDateToMs,
        endDateInMs: endDateToMs,
        userType: props.route.params.userType,
        users: props.route.params.users,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
        accessTypeId: btnSelected.access_time_type_id,
      });
    } else if (btnSelected.access_time_type_id == 0) {
      props.navigation.navigate('SetCustomSchedule', {
        isMonitized: isMonitized.current,
        edit: props.route.params.edit,
        pop: props.route.params.pop,
        accessTimeType: 3,
        startDateInMs: 1,
        endDateInMs: 1,
        userType: props.route.params.userType,
        users: props.route.params.users,
        actionGrpId: props.route.params.actionGrpId,
        protocolType: props.route.params.protocolType,
        accessTypeId: btnSelected.access_time_type_id,
      });
    }
  };
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.imgWrapper}>
          <NeuMorphButton
            isDisable={false}
            pressableView={false}
            text={
              props.language
                ? `${Constants.TXTS[props.language].persons} ${
                    props.route.params.users.length
                  }`
                : `${props.route.params.users.length} ${
                    Constants.TXTS[props.language].persons
                  }`
            }
            text2={''}
            customTxtStyle={{
              color: Types.COLORS.black,
              size: wp(4),
              x: wp(9),
              y: wp(27),
            }}
            svg={require('../../assets/images/Icons/Material/account-supervisor-circle-outline.svg')}
            iconStyle={{
              x: wp(9),
              y: wp(4),
              width: wp(20),
              height: wp(20),
            }}
            itemSelected={false}
            innerStyle={{
              width: wp(38),
              height: wp(38),
              backgroundColor: Types.COLORS.hexWhiteNeuBg,
            }}
          />
        </View>
        <Text
          style={[
            styles.connectionErrTxt,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].pleaseWait}
        </Text>
        <ActivityIndicator
          size="large"
          style={{alignSelf: 'center'}}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  } else {
    return (
      <View style={styles.container}>
        <View style={styles.imgWrapper}>
          <NeuMorphButton
            isDisable={false}
            pressableView={false}
            text={
              props.language
                ? `${Constants.TXTS[props.language].persons} ${
                    props.route.params.users.length
                  }`
                : `${props.route.params.users.length} ${
                    Constants.TXTS[props.language].persons
                  }`
            }
            text2={''}
            customTxtStyle={{
              color: Types.COLORS.black,
              size: wp(4),
              x: wp(9),
              y: wp(27),
            }}
            svg={require('../../assets/images/Icons/Material/account-supervisor-circle-outline.svg')}
            iconStyle={{
              x: wp(9),
              y: wp(4),
              width: wp(20),
              height: wp(20),
            }}
            itemSelected={false}
            innerStyle={{
              width: wp(38),
              height: wp(38),
              backgroundColor: Types.COLORS.hexWhiteNeuBg,
            }}
          />
        </View>
        <ScrollView>
          <View style={styles.radioBtnWrapper}>
            {defaultAccessTimes.current.map(item => {
              const isBtnSelected = item.id === btnSelected.id;
              return (
                // <NeuMorphButton
                //   key={item.id}
                //   onPress={() => setBtnSelected(item)}
                //   gradientArray={[
                //     Types.COLORS.hexWhiteNeuBgGradient1,
                //     Types.COLORS.hexWhiteNeuBgGradient2,
                //   ]}
                //   isDisable={false}
                //   pressableView={true}
                //   innerStyle={{
                //     width: wp(85),
                //     height: wp(18),
                //     backgroundColor: Types.COLORS.hexWhiteNeuBg,
                //     alignItems: 'center',
                //     flexDirection: props.language == 1 ? 'row' : 'row-reverse',
                //   }}>
                <TouchableOpacity
                  style={[
                    styles.btnContainer,
                    {
                      flexDirection:
                        props.language ? 'row' : 'row-reverse',
                    },
                  ]}
                  key={item.id}
                  onPress={() => setBtnSelected(item)}>
                  <View
                    style={[
                      styles.timeSelectionTxtWr5apper,
                      {
                        alignItems: props.language ? 'flex-start' : 'flex-end',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.radioBtnTxt,
                        {fontFamily: Types.FONTS[props.language]},
                      ]}>
                      {props.language == 0
                        ? item.access_time_type_title.fa
                        : item.access_time_type_title.en}
                    </Text>
                  </View>
                  {isBtnSelected ? (
                    <IconI
                      name={'radio-button-on'}
                      size={wp(7)}
                      color={Types.COLORS.hexDarkGreen}
                    />
                  ) : (
                    <IconI
                      name={'radio-button-off'}
                      size={wp(7)}
                      color={Types.COLORS.hexDarkGreen}
                    />
                  )}
                  {/* </NeuMorphButton> */}
                </TouchableOpacity>
              );
            })}
          </View>
          <View
            style={[
              styles.costWrapper,
              {
                flexDirection: props.language ? 'row' : 'row-reverse',
              },
            ]}>
            <Text
              style={[
                styles.costTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].calculatedBillDesc}
            </Text>
            <Text
              style={[
                styles.costTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {calculatedAmount}
            </Text>
          </View>
          <NeuMorphButton
            innerStyle={styles.btnStyle}
            gradientArray={[
              Types.COLORS.hexLightGreenGradient3,
              Types.COLORS.hexLightGreenGradient4,
            ]}
            onPress={continueHandle}
            text={Constants.TXTS[props.language].continueTxt}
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
            // buttonText={Constants.TXTS[props.language].continueTxt}
          />
        </ScrollView>
      </View>
    );
  }
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken} = state.ProfileReducer;

  return {theme, language, accessToken, refreshToken};
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(SelectAccessTime);
const styles = StyleSheet.create({
  accessNumbersWrapper: {
    alignItems: 'center',
    height: wp(13),
    justifyContent: 'center',
    width: wp(35),
  },
  btnContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    elevation: wp(1),
    height: wp(15),
    marginBottom: wp(3),
    borderRadius: wp(3),
    justifyContent: 'space-around',
    width: wp(85),
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  connectionErrTxt: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
    paddingVertical: wp(5),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
    marginVertical: wp(3),
  },
  costTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
  },
  costWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    width: wp(80),
  },
  imgWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(40),
    justifyContent: 'center',
    width: wp(100),
    // backgroundColor: 'red',
  },
  radioBtnTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
  },
  radioBtnWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    height: wp(110),
    justifyContent: 'center',
    marginHorizontal: wp(3),
    width: wp(100),
    // backgroundColor: 'red',
    // paddingVertical: wp(4),
  },
  timeSelectionTxtWr5apper: {
    width: '80%',
  },
  totalAccessTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
});
