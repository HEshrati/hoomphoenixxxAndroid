import React, {useState, useEffect} from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  View,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import * as Types from '../utils/Types';
import Toast from 'react-native-toast-message';
let width = Dimensions.get('window').width;
import {wp, hp} from '../Common/styles/CustomStyle';
import * as Constants from '../utils/Constants';
import {NeuMorphButton} from '../Common';
import {connect} from 'react-redux';
import {
  updateAccessToken,
  updateRefreshToken,
  updateUserId,
  updatePublicKey,
  updateFirstName,
  updateDisplayName,
  updateLastName,
  updateEmail,
  updatePicture,
  updateLegacyUserId,
} from '../Redux/Actions/ProfileActions';
import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from 'react-native-confirmation-code-field';
import {PingAPI, ConfirmOTPAPI, ResendOTPAPI} from '../utils/PhoenixServer';

const ConfirmOTP = props => {
  const newUser = props.route.params.newUser;
  const deviceInfoServer = props.route.params.deviceInfoServer;
  const [value, setValue] = useState('');
  const ref = useBlurOnFulfill({value, cellCount: 5});
  const [timeToWaiting, setTimeToWaiting] = useState(true);
  const [prop, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });
  let font = Types.FONTS[props.language];
  const [counter, setCounter] = useState(60);
  const [resendLoading, setResendLoading] = useState(false);

  useEffect(() => {
    const timer =
      counter > 0 && setInterval(() => setCounter(counter - 1), 1000);
    if (counter == 0) {
      setTimeToWaiting(false);
      // setResendDisable(false);
    }
    return () => {
      clearInterval(timer);
    };
  }, [counter]);

  useEffect(() => {
    if (value.length == 5) {
      Keyboard.dismiss();
      confirmation();
    }
  }, [value]);

  const confirmation = () => {
    PingAPI()
      .then(res => {
        ConfirmOTPAPI(props.email, props.phoneNumber, value, deviceInfoServer)
          .then(res => {
            // console.log('res in confirm OTP:', res.data.pub);
            if (res['statusCode'] == '200') {
              props.updateAccessToken(res['data']['access_token']);
              props.updateRefreshToken(res['data']['refresh_token']);
              props.updateUserId(res.data.user_id);
              // props.updateLoginState(true);
              props.updateFirstName(res.data.profile.first_name);
              props.updateDisplayName(res.data.profile.display_name);
              props.updateLastName(res.data.profile.last_name);
              props.updateEmail(res.data.profile.email_address);
              props.updatePicture(res.data.profile.avatar);
              props.updateLegacyUserId(res.data.legacy_user_id);
              props.updatePublicKey(res.data.pub);
              if (newUser) {
                props.navigation.navigate('EditProfile', {
                  cipherData: res.data.cipher_key,
                });
              } else {
                props.navigation.navigate('Passphrase', {
                  cipherData: res.data.cipher_key,
                });
              }
            } else {
              Toast.show({
                type: 'HoomError',
                text1: props.language == 0 ? res.message.fa : res.message.en,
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
              text1: Constants.ERRORS[props.language].confirmOTPError,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
            // console.log('err in confirm OTP:', err);
          });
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
  };

  const resendFunction = () => {
    setResendLoading(true);
    PingAPI()
      .then(res => {
        ResendOTPAPI(props.email, props.phoneNumber, deviceInfoServer, 0)
          .then(res => {
            // console.log('res in resend:', res);
            if (res['statusCode'] == '200') {
              setResendLoading(false);
              setTimeToWaiting(true);
              setCounter(60);
              setValue('');
              Toast.show({
                type: 'HoomSuccess',
                text1: props.language == 1 ? res.message.en : res.message.fa,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            } else {
              setResendLoading(false);
              Toast.show({
                type: 'HoomError',
                text1: props.language == 1 ? res.message.en : res.message.fa,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }
          })
          .catch(_ => {
            setResendLoading(false);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].resendCodeError,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
            // console.log('err in resend OTP:', err);
          });
      })
      .catch(_ => {
        // console.log('err in ping:', err);
        setResendLoading(false);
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

  const getBack = () => {
    props.navigation.pop(1);
  };
  const greenProgressMaker = () => {
    return wp((counter * 79) / 60);
  };
  return (
    <View style={styles.container}>
      <View style={styles.sendCodeWrapper}>
        <View
          style={[
            styles.sendCodeWrapperchild,
            {flexDirection: props.language == 0 ? 'row' : 'row-reverse'},
          ]}>
          <Text
            style={[
              styles.buttonText,
              {
                fontFamily: font,
                color: Types.COLORS.hexLightGreenGradient4,
                fontSize:
                  props.phoneNumber !== '' ? width * 0.05 : width * 0.035,
              },
            ]}>
            {props.phoneNumber === '' ? props.email : props.phoneNumber}
          </Text>
          <Text
            style={[
              styles.buttonText,
              {
                fontFamily: font,
                color: Types.COLORS.hexDarkBlue,
              },
            ]}>
            {Constants.TXTS[props.language].resendingCode}
          </Text>
        </View>
        <View style={styles.textWrapper}>
          <Text
            style={[
              styles.buttonText,
              {fontFamily: font, color: Types.COLORS.hexDarkBlue},
            ]}>
            {Constants.TXTS[props.language].resendingCode2}
          </Text>
        </View>
      </View>
      <View style={styles.codeinputWrapper}>
        <CodeField
          ref={ref}
          {...prop}
          value={value}
          onChangeText={setValue}
          cellCount={5}
          rootStyle={styles.codeFieldRoot}
          keyboardType="number-pad"
          autoFocus={true}
          textContentType="oneTimeCode"
          renderCell={({index, symbol, isFocused}) => (
            <Text
              key={index}
              style={[styles.cell, isFocused && styles.focusCell]}
              onLayout={getCellOnLayoutHandler(index)}>
              {symbol || (isFocused ? <Cursor /> : ' ')}
            </Text>
          )}
        />
      </View>
      <View style={styles.viewbuttonswrapper}>
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexDarkBlueGradient2,
            Types.COLORS.hexDarkBlueGradient1,
          ]}
          onPress={getBack}
          text={Constants.TXTS[props.language].back}
          text2={''}
          customTxtStyle={{
            size: wp(4),
            x: wp(32),
            y: wp(7),
          }}
          itemSelected={true}
          // textstyle={{
          //   color: Types.COLORS.hexWhite2,
          //   fontFamily: font,
          // }}
          // buttonText={Constants.TXTS[props.language].back}
        />
        {timeToWaiting ? (
          <View style={styles.timerContainer}>
            <View style={[styles.progress, {width: greenProgressMaker()}]} />
            <Text
              style={[
                styles.timerTxt,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {' '}
              {'00 : ' + (counter < 10 ? '0' : '') + counter}
            </Text>
          </View>
        ) : (
          <NeuMorphButton
            innerStyle={styles.sendBtnStyle}
            gradientArray={[
              Types.COLORS.hexLightGreenGradient3,
              Types.COLORS.hexLightGreenGradient4,
            ]}
            text={Constants.TXTS[props.language].sendAgain}
            text2={''}
            customTxtStyle={{
              size: wp(4),
              x: wp(32),
              y: wp(7),
            }}
            itemSelected={true}
            loadingStyle={styles.loadingStyle}
            // textstyle={{
            //   color: Types.COLORS.hexWhite2,
            //   // padding: wp(0.5),
            //   fontFamily: font,
            // }}
            // buttonText={Constants.TXTS[props.language].sendAgain}
            loading={resendLoading}
            onPress={resendFunction}
          />
        )}
      </View>
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {email, phoneNumber, publicKey} = state.ProfileReducer;

  return {theme, language, email, phoneNumber, publicKey};
};
const mapDispatchToProps = {
  updateAccessToken,
  updateRefreshToken,
  updateUserId,
  updateFirstName,
  updateDisplayName,
  updateLastName,
  updatePublicKey,
  updateEmail,
  updatePicture,
  updateLegacyUserId,
};
export default connect(mapStateToProps, mapDispatchToProps)(ConfirmOTP);

const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  buttonText: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: width * 0.044,
  },
  cell: {
    backgroundColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(5),
    fontSize: wp(5),
    height: wp(15),
    lineHeight: wp(15),
    marginLeft: wp(1),
    overflow: 'hidden',
    textAlign: 'center',
    width: wp(15),
  },
  codeFieldRoot: {
    // marginTop: wp(2),
    justifyContent: 'center',
  },
  codeinputWrapper: {
    alignItems: 'center',
    height: wp(30),
    justifyContent: 'space-around',
    width: wp(100),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  focusCell: {
    backgroundColor: Types.COLORS.hexWhite2,
    borderColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(5),
    borderWidth: 1,
  },
  indicatorStyle2: {
    alignSelf: 'center',
    left: wp(47),
    position: 'absolute',
    top: hp(63.5),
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
  progress: {
    backgroundColor: Types.COLORS.hexDarkGreen,
    height: wp(13),
    position: 'absolute',
  },
  sendBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexLightGreen,
    height: wp(18),
    width: wp(85),
  },
  sendCodeWrapper: {
    alignItems: 'center',
    height: wp(35),
    justifyContent: 'center',
    width: wp(100),
  },
  sendCodeWrapperchild: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '20%',
    justifyContent: 'center',
    width: width,
  },
  textWrapper: {
    alignItems: 'center',
    height: '20%',
    justifyContent: 'center',
    width: width,
  },
  timerContainer: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(3),
    elevation: wp(1),
    height: wp(13),
    justifyContent: 'center',
    marginTop: wp(2),
    marginVertical: wp(5),
    overflow: 'hidden',
    width: wp(82),
    // marginVertical: 0,
    // alignItems: 'stretch',
  },
  timerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
  },
  viewbuttonswrapper: {
    alignItems: 'center',
    height: wp(60),
    justifyContent: 'flex-start',
    width: wp(100),
  },
});
