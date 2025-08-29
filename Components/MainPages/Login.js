import React, {useState, useEffect, useRef} from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Keyboard,
  Linking,
  Image,
  ActivityIndicator,
} from 'react-native';
import * as Types from '../utils/Types';
import JailMonkey from 'jail-monkey';
import {IconButton, Input, NeuMorphButton, NeuMorphDivider} from '../Common';
import * as Constants from '../utils/Constants';
import {wp, hp} from '../Common/styles/CustomStyle';
import {PingAPI, LoginAPI, LoginByGoogle} from '../utils/PhoenixServer';
import {connect} from 'react-redux';
import DeviceInfo from 'react-native-device-info';
import Toast from 'react-native-toast-message';
import {
  updateEmail,
  updatePhoneNumber,
  updatePrivateKey,
  updatePublicKey,
  updateAccessToken,
  updateRefreshToken,
  updateUserId,
  updateDisplayName,
  updateFirstName,
  updateLastName,
  updatePicture,
  updateLegacyUserId,
} from '../Redux/Actions/ProfileActions';
import {updateLanguage} from '../Redux/Actions/UserSettingsActions';
let deviceInfoServer = null;
let manufacturer = null;
const Login = props => {
  const [language, setLanguage] = useState(0);
  let font = Types.FONTS[language];
  let emailTxtInput = null;
  let numberTxtInput = null;
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [chooseLan, setChooseLan] = useState(true);
  const [useEmail, setUseEmail] = useState(false);
  const [googleBtnLoading, setGoogleBtnLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginType, setShowLoginType] = useState(true);
  const tmpPhone = useRef('');
  const tmpEmail = useRef('');
  const tmpLanguage = useRef(0);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setShowLoginType(false);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setShowLoginType(true);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);
  useEffect(() => {
    getDeviceInfo();
  }, []);
  const getDeviceInfo = () => {
    DeviceInfo.getManufacturer().then(manu => {
      manufacturer = manu;
    });
  };

  const goToLogin = () => {
    checkSuspiciousDevice()
      .then(response => {
        setChooseLan(false);
      })
      .catch(error => {
        props.navigation.navigate('SuspiciousDevice', {
          guiltyEvidence: error,
        });
      });
  };

  const login = () => {
    setLoginLoading(true);
    if (useEmail) {
      tmpPhone.current = '';
      setPhone('');
    } else {
      tmpEmail.current = '';
      setEmail('');
    }
    if (useEmail && email === '') {
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[language].enterEmail,
        props: {
          rtl: language == 0 ? true : false,
          font: language,
        },
      });
      setLoginLoading(false);
      return;
    } else if (phone === '' && !useEmail) {
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[language].enterPhone,
        props: {
          rtl: language == 0 ? true : false,
          font: language,
        },
      });
      setLoginLoading(false);
      return;
    }
    let userSettings = {
      sms_on: false,
    };
    deviceInfoServer = {
      os: DeviceInfo.getSystemName(),
      manufacturer: manufacturer,
      device_id: DeviceInfo.getDeviceId(),
      device_model: DeviceInfo.getModel(),
    };
    let OSVersion = DeviceInfo.getSystemVersion();
    PingAPI()
      .then(res => {
        LoginAPI(
          tmpLanguage.current,
          tmpEmail.current,
          tmpPhone.current,
          0,
          deviceInfoServer,
          userSettings,
          0,
          OSVersion,
          Types.APP_VERSION[1],
        )
          .then(loginResponse => {
            if (loginResponse.statusCode == '200') {
              Toast.show({
                type: 'HoomSuccess',
                text1:
                  language == 0
                    ? loginResponse.message.fa
                    : loginResponse.message.en,
                props: {
                  rtl: language == 0 ? true : false,
                  font: language,
                },
              });
              props.updateEmail(tmpEmail.current);
              props.updatePhoneNumber(tmpPhone.current);
              setLoginLoading(false);
              props.navigation.navigate('ConfirmOTP', {
                deviceInfoServer: deviceInfoServer,
                newUser: loginResponse.data.new_user,
              });
              Keyboard.dismiss();
              if (emailTxtInput !== null) emailTxtInput.clear();
              if (numberTxtInput !== null) numberTxtInput.clear();
            } else {
              Toast.show({
                type: 'HoomError',
                text1:
                  language == 0
                    ? loginResponse.message.fa
                    : loginResponse.message.en,
                props: {
                  rtl: language == 0 ? true : false,
                  font: language,
                },
              });
              setLoginLoading(false);
            }
          })
          .catch(error => {
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[language].loginError,
              props: {
                rtl: language == 0 ? true : false,
                font: language,
              },
            });
            setLoginLoading(false);
          });
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[language].networkError,
          props: {
            rtl: language == 0 ? true : false,
            font: language,
          },
        });
        setLoginLoading(false);
      });
  };

  const changeEntranceMode = () => {
    setUseEmail(!useEmail);
  };
  const languageChanged = item => {
    setLanguage(item);
    tmpLanguage.current = item;
    props.updateLanguage(item);
    goToLogin();
  };

  useEffect(() => {
    let listener = Linking.addEventListener('url', handleTmpAccess);

    return () => {
      listener.remove();
    };
  }, []);

  const handleTmpAccess = res => {
    let idx = res.url.indexOf('=');
    let message = res.url.slice(idx + 1);
    let tempAccess = message.split('&')[0];
    let tmp = message.split('&')[1];
    let newUser = tmp.split('=')[1];
    if (res) {
      loginByGoogleHandle(tempAccess, newUser);
    } else {
      Toast.show({
        type: 'HoomError',
        text1: Constants.ERRORS[language].errorInCommunication,
        props: {
          rtl: language == 0 ? true : false,
          font: language,
        },
      });
    }
  };
  const loginByGoogleHandle = (tempAccess, newUser) => {
    deviceInfoServer = {
      os: DeviceInfo.getSystemName(),
      manufacturer: manufacturer,
      device_id: DeviceInfo.getDeviceId(),
      device_model: DeviceInfo.getModel(),
    };
    let OSVersion = DeviceInfo.getSystemVersion();
    LoginByGoogle(
      tmpLanguage.current,
      0,
      deviceInfoServer,
      0,
      tempAccess,
      OSVersion,
      Types.APP_VERSION[1],
    )
      .then(res => {
        if (res.statusCode == '200') {
          setGoogleBtnLoading(false);
          props.updateAccessToken(res.data.access_token);
          props.updateRefreshToken(res.data.refresh_token);
          props.updateUserId(res.data.user_id);
          props.updateFirstName(res.data.profile.first_name);
          props.updateDisplayName(res.data.profile.display_name);
          props.updateLastName(res.data.profile.last_name);
          props.updateEmail(res.data.profile.email_address);
          props.updatePicture(res.data.profile.avatar);
          props.updateLegacyUserId(res.data.legacy_user_id);
          props.updatePublicKey(res.data.pub);
          if (newUser == 'true') {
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
            text1: language == 0 ? res.message.fa : res.message.en,
            props: {
              rtl: language == 0 ? true : false,
              font: language,
            },
          });
          setGoogleBtnLoading(false);
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[language].loginError,
          props: {
            rtl: language == 0 ? true : false,
            font: language,
          },
        });
        setGoogleBtnLoading(false);
      });
  };

  const openLink = url => {
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[language].errorInCommunication,
          props: {
            rtl: language == 0 ? true : false,
            font: language,
          },
        });
      }
    });
  };

  const loginWithGoogle = () => {
    setGoogleBtnLoading(true);
    PingAPI()
      .then(res => {
        Linking.canOpenURL(Constants.URL.googleLogin).then(supported => {
          if (supported) {
            Linking.openURL(Constants.URL.googleLogin);
          } else {
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[language].errorInCommunication,
              props: {
                rtl: language == 0 ? true : false,
                font: language,
              },
            });
            setGoogleBtnLoading(false);
          }
        });
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[language].networkError,
          props: {
            rtl: language == 0 ? true : false,
            font: language,
          },
        });
        setGoogleBtnLoading(false);
      });
  };
const checkSuspiciousDevice = () => {
  return new Promise((resolve, reject) => {
    try {
      // همیشه Root/Jailbreak رو چک کن
      if (JailMonkey.isJailBroken()) {
        return reject(Constants.TXTS[tmpLanguage.current].suspiciousTxts[0]);
      }

      // فقط توی نسخه‌ی release ADB و Debug Mode رو چک کن
      if (!__DEV__) {
        if (JailMonkey.AdbEnabled()) {
          return reject(Constants.TXTS[tmpLanguage.current].suspiciousTxts[1]);
        }

        JailMonkey.isDebuggedMode()
          .then(value => {
            if (value) {
              throw Constants.TXTS[tmpLanguage.current].suspiciousTxts[2];
            } else {
              return DeviceInfo.isEmulator();
            }
          })
          .then(isEmulator => {
            if (isEmulator) {
              reject(Constants.TXTS[tmpLanguage.current].suspiciousTxts[4]);
            } else {
              resolve(true);
            }
          })
          .catch(err => {
            reject(err);
          });
      } else {
        // در حالت dev بدون خطا اجازه بده
        resolve(true);
      }
    } catch (err) {
      reject(err);
    }
  });
};

  if (chooseLan) {
    return (
      <View style={styles.ElementsWrapper}>
        <View style={styles.typoWrapper}>
          <Image
            source={Constants.IMAGES.hoomTypo[2]}
            resizeMode={'contain'}
            style={styles.img}
          />
        </View>
        <View style={styles.languageWrapper}>
          <View
            style={[styles.textOrLineWrapper, {justifyContent: 'flex-end'}]}>
            <NeuMorphButton
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              onPress={_ => languageChanged(0)}
              text={Constants.TXTS[0].language}
              text2={''}
              customTxtStyle={{
                color: Types.COLORS.black,
                size: wp(5),
                x: wp(12),
                y: wp(7),
              }}
              itemSelected={true}
              pressableView={true}
              innerStyle={{
                width: wp(45),
                height: wp(20),
                backgroundColor: Types.COLORS.hexWhiteNeuBg,
              }}
            />
          </View>
          <View
            style={[styles.textOrLineWrapper, {justifyContent: 'flex-start'}]}>
            <NeuMorphButton
              onPress={_ => languageChanged(1)}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              text={Constants.TXTS[1].language}
              text2={''}
              customTxtStyle={{
                color: Types.COLORS.black,
                size: wp(4),
                x: wp(12),
                y: wp(7),
              }}
              itemSelected={true}
              pressableView={true}
              innerStyle={{
                width: wp(45),
                height: wp(20),
                backgroundColor: Types.COLORS.hexWhiteNeuBg,
              }}
            />
          </View>
        </View>
        <View style={[styles.socialMediaWrapper, {flexDirection: 'row'}]}>
          <IconButton
            onIconClick={() => openLink(Constants.SHORT_LINKS.instagramLink)}
            iconName="instagram"
            style={{marginHorizontal: wp(3)}}
            iconColor={Types.COLORS.hexDarkBlue}
            iconSize={wp(7)}
          />
          <IconButton
            onIconClick={() => openLink(Constants.SHORT_LINKS.twitterLink)}
            iconName="twitter"
            style={{marginHorizontal: wp(3)}}
            iconColor={Types.COLORS.hexDarkBlue}
            iconSize={wp(7)}
          />
        </View>
      </View>
    );
  } else {
    return (
      <View style={styles.ElementsWrapper}>
        <View style={styles.typoWrapper2}>
          <Image
            source={Constants.IMAGES.hoomTypo[tmpLanguage.current]}
            resizeMode={'contain'}
            style={styles.img}
          />
        </View>
        <View style={styles.loginFieldWrapper}>
          {useEmail ? (
            <>
              <View style={styles.txtWrapper}>
                <Text
                  style={[  // Fixed: Changed = to ,
                    styles.inputHeaderTxt,
                    {
                      textAlign: props.language == 1 ? 'left' : 'right',
                      alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].email}
                </Text>
              </View>
              <Input
                autoComplete={'email'}
                type={''}
                rtl={language == 0 ? true : false}
                canvaStyle={{width: wp(85), height: wp(18)}}
                style={styles.inputStyle}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                placeholderTextColor={Types.COLORS.hexLightGrey}
                placeholder={Constants.TXTS[language].email}
                editableInput={true}
                txtFocus={true}
                keyboardType="email-address"
                font={font}
                returnKeyType="done"
                selectionColor={Types.COLORS.hexDarkBlue}
                onChangeText={email => {
                  tmpEmail.current = email;
                  setEmail(email);
                }}
                value={email}
                iconName="mail"
                iconSize={wp(7)}
                iconColor={Types.COLORS.hexDarkGreen}
              />
            </>
          ) : (
            <>
              <View style={styles.txtWrapper}>
                <Text
                  style={[  // Fixed: Changed = to ,
                    styles.inputHeaderTxt,
                    {
                      textAlign: props.language == 1 ? 'left' : 'right',
                      alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                      fontFamily: Types.FONTS[props.language],
                    },
                  ]}>
                  {Constants.TXTS[props.language].number}
                </Text>
              </View>
              <Input
                autoComplete={'tel'}
                type={''}
                rtl={language == 0 ? true : false}
                canvaStyle={{width: wp(85), height: wp(18)}}
                style={styles.inputStyle}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                placeholderTextColor={Types.COLORS.hexLightGrey}
                placeholder={Constants.TXTS[language].number}
                editableInput={true}
                txtFocus={true}
                keyboardType="numeric"
                font={font}
                returnKeyType="done"
                selectionColor={Types.COLORS.hexDarkBlue}
                onChangeText={phone => {
                  tmpPhone.current = phone;
                  setPhone(phone);
                }}
                value={phone}
                iconName="phone"
                iconSize={wp(7)}
                iconColor={Types.COLORS.hexDarkGreen}
              />
            </>
          )}
          <NeuMorphButton
            innerStyle={styles.btnStyle}
            gradientArray={[
              Types.COLORS.hexLightGreenGradient3,
              Types.COLORS.hexLightGreenGradient4,
            ]}
            text={Constants.TXTS[language].login}
            text2={''}
            customTxtStyle={{
              size: wp(4),
              x: wp(32),
              y: wp(7),
            }}
            itemSelected={true}
            loadingStyle={styles.loadingStyle}
            loading={loginLoading}
            onPress={login}
          />
          {showLoginType ? (
            <View style={styles.changeLoginMethod}>
              <TouchableOpacity
                onPress={changeEntranceMode}
                activeOpacity={0.5}
                style={[
                  styles.loginWithTextWrapper,
                  {flexDirection: language == 0 ? 'row-reverse' : 'row'},
                ]}>
                <Text style={[styles.loginWithText, {fontFamily: font}]}>
                  {Constants.TXTS[language].changeLoginMode}{' '}
                </Text>
                <Text
                  style={[
                    styles.loginWithText,
                    {
                      fontFamily: font,
                      fontWeight: language == 1 ? 'bold' : 'normal',
                      color: Types.COLORS.hexDarkGreen,
                    },
                  ]}>
                  {useEmail
                    ? Constants.TXTS[language].message
                    : Constants.TXTS[language].email}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
          <NeuMorphDivider
            x={wp(2)}
            y={wp(2)}
            width={wp(76)}
            height={wp(1)}
            r={wp(2)}
          />
          <NeuMorphButton
            innerStyle={styles.btnStyle}
            text={Constants.TXTS[language].googleLogin}
            text2={''}
            customTxtStyle={{
              width: wp(50),
              size: wp(3.8),
              x: language ? wp(20) : wp(14),
              y: wp(7),
            }}
            itemSelected={true}
            gradientArray={[
              Types.COLORS.hexDarkBlueGradient2,
              Types.COLORS.hexDarkBlueGradient1,
            ]}
            loadingStyle={styles.loadingStyle}
            onPress={loginWithGoogle}
            loading={googleBtnLoading}
            svg={require('../../assets/images/Icons/Material/google.svg')}
            iconStyle={{
              x: language ? wp(12) : wp(51),
              y: wp(6),
              width: wp(6),
              height: wp(6),
              color: Types.COLORS.hexWhite2,
            }}
          />
        </View>
        <View style={[styles.socialMediaWrapper, {flexDirection: 'row'}]}>
          <IconButton
            onIconClick={() => openLink(Constants.SHORT_LINKS.instagramLink)}
            iconName="instagram"
            style={{marginHorizontal: wp(3)}}
            iconColor={Types.COLORS.hexDarkBlue}
            iconSize={wp(7)}
          />
          <IconButton
            onIconClick={() => openLink(Constants.SHORT_LINKS.twitterLink)}
            iconName="twitter"
            style={{marginHorizontal: wp(3)}}
            iconColor={Types.COLORS.hexDarkBlue}
            iconSize={wp(7)}
          />
        </View>
      </View>
    );
  }
};

const mapStateToProps = state => {
  const {email, phoneNumber, publicKey} = state.ProfileReducer;
  const {theme, language} = state.UserSettingsReducer;

  return {email, phoneNumber, language, theme, publicKey};
};
const mapDispatchToProps = {
  updateEmail,
  updateDisplayName,
  updatePhoneNumber,
  updateLanguage,
  updatePrivateKey,
  updatePublicKey,
  updateAccessToken,
  updateRefreshToken,
  updateUserId,
  updateFirstName,
  updateLastName,
  updatePicture,
  updateLegacyUserId,
};
export default connect(mapStateToProps, mapDispatchToProps)(Login);

const styles = StyleSheet.create({
  ElementsWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  changeLoginMethod: {
    alignItems: 'center',
    alignSelf: 'center',
    height: wp(10),
    justifyContent: 'center',
    marginVertical: wp(5),
    width: '80%',
  },
  choosLangText: {
    color: Types.COLORS.hexWhite2,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textShadowColor: Types.COLORS.hexDarkBlue,
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: wp(2),
  },
  img: {
    height: '50%',
    width: '60%',
  },
  indicatorStyle: {
    alignSelf: 'center',
    left: wp(47),
    position: 'absolute',
    top: hp(18.5),
  },
  indicatorStyle2: {
    alignSelf: 'center',
    left: wp(47),
    position: 'absolute',
    top: hp(42.5),
  },
  inputHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    paddingBottom: wp(1),
    paddingLeft: wp(1),
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    marginBottom: wp(5),
    width: wp(85),
  },
  languageWrapper: {
    alignItems: 'center',
    height: hp(40),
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
  loginFieldWrapper: {
    alignItems: 'center',
    height: hp(50),
    justifyContent: 'flex-start',
    width: '100%',
  },
  loginWithText: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(4),
  },
  loginWithTextWrapper: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    marginHorizontal: 35,
    width: wp(70),
  },
  socialMediaWrapper: {
    alignItems: 'flex-end',
    height: hp(20),
    justifyContent: 'center',
    paddingBottom: hp(5),
    width: '100%',
  },
  textOrLineWrapper: {
    alignItems: 'center',
    height: wp(10),
    justifyContent: 'center',
  },
  txtWrapper: {
    alignSelf: 'center',
    width: wp(75),
  },
  typoWrapper: {
    alignItems: 'center',
    height: hp(40),
    justifyContent: 'center',
    width: wp(100),
  },
  typoWrapper2: {
    alignItems: 'center',
    height: hp(30),
    justifyContent: 'center',
    width: wp(100),
  },
});