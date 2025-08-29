import React, {useEffect, useState, useRef, useContext} from 'react';
import {
  Text,
  View,
  StyleSheet,
  BackHandler,
  ScrollView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import Icon from 'react-native-vector-icons/AntDesign';
import Toast from 'react-native-toast-message';
import {format} from 'date-fns';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import {updateLoginState} from '../Redux/Actions/UserSettingsActions';
import DatePicker from 'react-native-date-picker';
import moment from 'jalali-moment';
import {
  RegisterUserProfileAPI,
  GetTokenAPI,
  SendPassword,
  PingAPI,
} from '../utils/PhoenixServer';
import * as Constants from '../utils/Constants';
import {
  Input,
  NeuMorphButton,
  Blur_Modal_New,
  PersianDatePicker,
  ListButtons,
} from '../Common';
// import sha256 from 'fast-sha256';
import {JSHmac, CONSTANTS} from 'react-native-hash';
import {RSA} from 'react-native-rsa-native';
import Aes from 'react-native-aes-crypto';
let secretKey = 'WMZ5yfUtEjnzpFXoZZvTzGeSaSyUOeMb';
import {
  BarPasswordStrengthDisplay,
  scorePassword,
} from 'react-native-password-strength-meter';
import {
  updatePrivateKey,
  updatePublicKey,
  updateCipherPassword,
  updateDisplayName,
  updateBirthday,
  updateGenderId,
  updateAccessToken,
} from '../Redux/Actions/ProfileActions';
import AuthContext from './AppContext';
let variations = {
  digits: /\d/,
  lower: /[a-z]/,
  upper: /[A-Z]/,
  nonWords: /\W/,
};
import {Modalize} from 'react-native-modalize';

const EditProfile = props => {
  let font = Types.FONTS[props.language];
  const [passphrase, setPassphrase] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [tmpBirthDate, setTmpBirthDate] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const [isWreak, setIsWeak] = useState(false);
  const tmpPublic = useRef();
  const [displayName, setDisplayName] = useState(
    props.displayName ? props.displayName : '',
  );
  const [selectedDate, setSelectedDate] = useState(0);
  const genderList = useRef({0: ['زن', 'مرد'], 1: ['Female', 'Male']});
  const [genderModalVis, setGenderModalVis] = useState(false);
  const [birthdayPicker, setBirthdayPicker] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [date, setDate] = useState(new Date());
  const [genderSelected, setGenderSelected] = useState(0);
  const {Main} = useContext(AuthContext);
  const modalizeRef = useRef(null);
  const defaultDay = useRef([1371, 6, 14]);

  useEffect(() => {
    BackHandler.addEventListener('hardwareBackPress', _handleBackButtonOnClick);
    return () =>
      BackHandler.removeEventListener(
        'hardwareBackPress',
        _handleBackButtonOnClick,
      );
  }, []);

  const _handleBackButtonOnClick = () => true;

  const genderModal = () => {
    return (
      <Blur_Modal_New
        visible={genderModalVis}
        onClcoseClick={() => {
          setGenderModalVis(false);
        }}
        onOutsideClickHandler={() => {
          setGenderModalVis(false);
        }}
        iconName={'gender-male-female'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.genderWrapper}>
            {/* <Text style={[styles.genderHeaderTxt, {fontFamily: font}]}>
              {Constants.TXTS[props.language].selectGender}
            </Text> */}
            <FlatList
              data={genderList.current[props.language]}
              style={{height: wp(45), flexGrow: 0}}
              keyExtractor={item => item.toString()}
              renderItem={({item, index}) => {
                // console.log('gender:', item);
                // console.log('index:', index);
                const active = index === genderSelected;
                return (
                  <TouchableOpacity
                    style={[
                      styles.genderSelected,
                      index == 1
                        ? {
                            borderTopWidth: 1,
                            borderColor: Types.COLORS.hexDarkBlue,
                          }
                        : null,
                    ]}
                    onPress={() => setGenderSelected(index)}>
                    <Text
                      style={[styles.txtGenderSelected, {fontFamily: font}]}>
                      {item}
                    </Text>
                    {active ? (
                      <View style={styles.activeSign}>
                        <Icon
                          name={'checkcircle'}
                          size={wp(6)}
                          color={Types.COLORS.hexDarkGreen}
                        />
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              }}
            />
            <NeuMorphButton
              innerStyle={styles.selectBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              itemSelected={true}
              text={Constants.TXTS[props.language].select}
              text2={''}
              customTxtStyle={{
                size: wp(4),
                x: wp(30),
                y: wp(6),
              }}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: font,
              // }}
              // buttonText={Constants.TXTS[props.language].select}
              onPress={() => {
                setGenderModalVis(false);
                props.updateGenderId(genderSelected);
                // get_user_gender(genderSelected);
              }}
            />
          </View>
        }
      />
    );
  };
  const birthdayModal = () => {
    return (
      <Blur_Modal_New
        visible={birthdayPicker}
        onClcoseClick={() => {
          setBirthdayPicker(false);
        }}
        onOutsideClickHandler={() => {
          setBirthdayPicker(false);
        }}
        iconName={'calendar-month-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.genderWrapper}>
            <DatePicker
              date={date}
              onDateChange={setDate}
              androidVariant={'nativeAndroid'}
              mode={'date'}
              textColor={Types.COLORS.hexDarkBlue}
              locale={'en'}
              // fadeToColor={'black'}
            />
            <NeuMorphButton
              innerStyle={styles.selectBtnStyle}
              gradientArray={[
                Types.COLORS.hexLightGreenGradient3,
                Types.COLORS.hexLightGreenGradient4,
              ]}
              itemSelected={true}
              text={Constants.TXTS[props.language].select}
              text2={''}
              customTxtStyle={{
                size: wp(4),
                x: wp(30),
                y: wp(6),
              }}
              // textstyle={{
              //   fontSize: wp(4),
              //   color: Types.COLORS.hexWhite2,
              //   fontFamily: font,
              // }}
              // buttonText={Constants.TXTS[props.language].select}
              onPress={() => {
                setBirthdayPicker(false);
                let formatted = format(date, 'yyyy/MM/dd');
                setTmpBirthDate(formatted);
                let dateToMS = date.getTime();
                props.updateBirthday(dateToMS);
                setSelectedDate(dateToMS);
              }}
            />
          </View>
        }
      />
    );
  };
  const generateRSAKey = async () => {
    try {
      const keys = await RSA.generate();
      // console.log('4096 private:', keys.private); // the private key
      // console.log('4096 public:', keys.public); // the public key
      props.updatePrivateKey(keys.private);
      props.updatePublicKey(keys.public);
      tmpPublic.current = keys.public;
      return keys;
    } catch (err) {
      // console.log('err in RSA:', err);
      return err;
    }
  };
  const generateKey = async (password, salt, cost, length) => {
    let key = await Aes.pbkdf2(password, salt, cost, length);
    return key;
  };
  const encryptData = (privateKey, aeskey) => {
    return Aes.randomKey(16).then(iv => {
      return Aes.encrypt(privateKey, aeskey, iv, 'aes-256-cbc').then(
        cipher => ({
          cipher,
          iv,
        }),
      );
    });
  };
  const confirmHandle = newAccessToken => {
    setIsWrong(false);
    setIsWeak(false);
    setBtnLoading(true);
    const score = scorePassword(passphrase, 5, 100, variations);
    if (score >= 30) {
      if (passphrase == confirmPass) {
        // console.log('acc token', props.accessToken);
        // let hashPassphrase = sha256.hmac(passphrase, secretKey);
        JSHmac(passphrase, secretKey, CONSTANTS.HmacAlgorithms.HmacMD5)
          .then(hashPassphrase => {
            // console.log('hash pass:', hashPassphrase);
            // console.log('passphrase:', passphrase);
            // console.log('secretKey:', secretKey);
            generateKey(passphrase, secretKey, 5000, 256)
              .then(aesKey => {
                // console.log('props.route.params.cipherData:', props.route.params.cipherData);
                if (!props.route.params.cipherData) {
                  generateRSAKey()
                    .then(keys => {
                      // console.log('generated private key:', keys.private);
                      encryptData(keys.private, aesKey)
                        .then(response => {
                          // console.log(
                          //   'encryption response:',
                          //   response.cipher,
                          //   response.iv,
                          // );
                          let cipherKey = {
                            cipher_data: response.cipher,
                            iv: response.iv,
                          };
                          updateProfile(
                            null,
                            hashPassphrase,
                            keys.public,
                            cipherKey,
                          );
                        })
                        .catch(_ => {
                          Toast.show({
                            type: 'HoomError',
                            text1:
                              Constants.ERRORS[props.language].encryptingError,
                            props: {
                              rtl: props.language == 0 ? true : false,
                              font: props.language,
                            },
                          });
                          setBtnLoading(false);
                          // console.log('err in encryption:', err);
                        });
                    })
                    .catch(_ => {
                      Toast.show({
                        type: 'HoomError',
                        text1:
                          Constants.ERRORS[props.language].generateKeyError,
                        props: {
                          rtl: props.language == 0 ? true : false,
                          font: props.language,
                        },
                      });
                      setBtnLoading(false);
                      // console.log('generating RSA key err:', err);
                    });
                } else {
                  // console.log('miay inja????');
                  setBtnLoading(false);
                  Toast.show({
                    type: 'HoomError',
                    text1: Constants.ERRORS[props.language].somethingWrong,
                    props: {
                      rtl: props.language == 0 ? true : false,
                      font: props.language,
                    },
                  });
                }
              })
              .catch(_ => {
                setBtnLoading(false);
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].generateKeyError,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
                // console.log('err in aes generator:', err);
              });
          })
          .catch(e => {
            // console.log('error in generating hash:', e);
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
      } else {
        setBtnLoading(false);
        setIsWrong(true);
      }
    } else {
      setBtnLoading(false);
      setIsWrong(false);
      setIsWeak(true);
    }
  };
  const updateProfile = (
    newAccessToken,
    hashPassphrase,
    publicKey,
    cipherKey,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    let settings = {
      theme_id: 0,
      language_id: props.language,
      sms_on: true,
      email_on: false,
      notif_on: false,
    };
    // let b64Hash = new B64().string(hashPassphrase);
    // console.log('birthdate:', selectedDate);
    // console.log('gender:', genderSelected);
    PingAPI()
      .then(res => {
        RegisterUserProfileAPI(
          settings,
          null,
          null,
          genderSelected,
          selectedDate,
          displayName,
          null,
          hashPassphrase,
          publicKey,
          cipherKey,
          token,
        )
          .then(res => {
            // console.log('res in update profile:', res);
            if (res.statusCode == '200') {
              sendPass();
            } else if (res.message == 'jwt expired') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  // console.log('response in get token', response);
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    updateProfile(
                      response.data.access_token,
                      hashPassphrase,
                      publicKey,
                      cipherKey,
                    );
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
                text1: props.language == 0 ? res.message.fa : res.message.en,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
            }
          })
          .catch(_ => {
            setBtnLoading(false);
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].updateProfileErr,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
            // console.log('err in update profile');
          });
      })
      .catch(_ => {
        // console.log('err in ping:', err);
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
  const createCipherPassword = () => {
    return new Promise((resolve, reject) => {
      RSA.encrypt(passphrase, tmpPublic.current)
        .then(encryptedPassphrase => {
          resolve(encryptedPassphrase);
        })
        .catch();
    });
  };
  const sendPass = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    SendPassword(token, 0, passphrase)
      .then(res => {
        if (res.statusCode == '200') {
          createCipherPassword()
            .then(cipherPass => {
              props.updateCipherPassword(cipherPass);
              props.updateDisplayName(displayName);
              props.updateLoginState(true);
              setBtnLoading(false);
              Main();
            })
            .catch();
        } else if (res.message == 'jwt expired') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                sendPass(response.data.access_token);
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
            text1: props.language == 0 ? res.message.fa : res.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(() => {
        setBtnLoading(false);
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].sendingPassErr,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      });
  };
  const handleDatePicker = () => {
    if (props.language == 0) {
      onOpen();
    } else {
      setBirthdayPicker(true);
    }
  };
  const onOpen = () => {
    modalizeRef.current?.open();
  };
  const handleOnConfirmDatePicker = res => {
    // console.log('full year after submit:', res);
    defaultDay.current[0] = res.year;
    // console.log('year parsed~~~~~~~:', res.year);
    // console.log('type of year parsed~~~~~~~:', typeof res.year);
    // console.log('year after submit:', defaultDay.current[0]);
    defaultDay.current[1] = res.month;
    // console.log('month after submit:', defaultDay.current[1]);
    defaultDay.current[2] = res.day;
    // console.log('day after submit:', defaultDay.current[2]);
    let formatedDate = moment
      .from(res.value.value, 'fa', 'YYYY/MM/DD')
      .format('YYYY/MM/DD');

    setTmpBirthDate(res.value.value);
    let intialDate = new Date(formatedDate);
    let persianMS = intialDate.getTime();
    props.updateBirthday(persianMS);
    setSelectedDate(persianMS);
    // console.log('date in MS:', persianMS);
    modalizeRef.current?.close();
  };
  return (
    <View style={styles.container}>
      <Modalize
        scrollViewProps={{horizontal: true}}
        tapGestureEnabled={false}
        panGestureEnabled={false}
        ref={modalizeRef}
        adjustToContentHeight={true}
        modalStyle={styles.persianModalWrapper}
        childrenStyle={styles.persianDatePickerContainer}>
        <PersianDatePicker
          startYear={1330}
          endYear={1402}
          font={font}
          onConfirm={res => handleOnConfirmDatePicker(res)}
          defaultValue={defaultDay.current}
        />
      </Modalize>
      <View style={styles.textDescWrapper}>
        <Text
          style={[
            styles.desc,
            {fontFamily: font, color: Types.COLORS.hexDarkGreen},
          ]}>
          {Constants.TXTS[props.language].hiThere}
        </Text>
        <Text style={[styles.titr, {fontFamily: font}]}>
          {Constants.TXTS[props.language].welcome}
        </Text>
        <Text style={[styles.desc, {fontFamily: font}]}>
          {Constants.TXTS[props.language].compeleteProfile}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* <View style={styles.inputWrappers}> */}
        <View style={styles.txtWrapper}>
          <Text
            style={[
              styles.inputHeaderTxt,
              {
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {`${Constants.TXTS[props.language].displayName} *`}
          </Text>
        </View>
        <Input
          autoComplete={'username'}
          type={''}
          rtl={props.language == 0 ? true : false}
          placeholderTextColor={Types.COLORS.hexLightGrey}
          canvaStyle={{width: wp(88), height: wp(18)}}
          style={styles.inputStyle}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          placeholder={Constants.TXTS[props.language].displayName}
          editableInput={true}
          txtFocus={true}
          keyboardType="default"
          font={font}
          returnKeyType="done"
          selectionColor={Types.COLORS.hexDarkBlue}
          onChangeText={displayName => {
            setDisplayName(displayName);
          }}
          value={displayName}
          iconName="user"
          iconSize={wp(6)}
          iconColor={Types.COLORS.hexDarkGreen}
        />
        <View style={styles.txtWrapper}>
          <Text
            style={[
              styles.inputHeaderTxt,
              {
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {`${Constants.TXTS[props.language].newPassphrase1} *`}
          </Text>
          <Text
            style={[
              styles.inputHeaderTxt1,
              {
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {Constants.TXTS[props.language].newPassphrase12}
          </Text>
        </View>
        <Input
          autoComplete={'password-new'}
          type={'password'}
          importantAuto={'yes'}
          rtl={props.language == 0 ? true : false}
          canvaStyle={{width: wp(88), height: wp(18)}}
          style={styles.secondInputStyle}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          placeholderTextColor={Types.COLORS.hexLightGrey}
          placeholder={Constants.TXTS[props.language].newPassphrase1}
          editableInput={true}
          txtFocus={true}
          keyboardType="default"
          font={Types.FONTS[props.language]}
          returnKeyType="done"
          selectionColor={Types.COLORS.hexDarkBlue}
          onChangeText={pass => {
            setPassphrase(pass);
          }}
          value={passphrase}
          iconName="shield"
          iconSize={wp(7)}
          iconColor={Types.COLORS.hexDarkGreen}
        />
        {passphrase != '' ? (
          <View style={{marginBottom: wp(5)}}>
            <BarPasswordStrengthDisplay width={wp(80)} password={passphrase} />
          </View>
        ) : (
          <View style={{marginBottom: wp(5)}} />
        )}
        <View style={styles.txtWrapper}>
          <Text
            style={[
              styles.inputHeaderTxt,
              {
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {`${Constants.TXTS[props.language].confirmPassphrase} *`}
          </Text>
          <Text
            style={[
              styles.inputHeaderTxt1,
              {
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {Constants.TXTS[props.language].confirmPassphrase1}
          </Text>
        </View>
        <Input
          autoComplete={'password-new'}
          type={'password'}
          importantAuto={'yes'}
          rtl={props.language == 0 ? true : false}
          canvaStyle={{width: wp(88), height: wp(18)}}
          style={styles.secondInputStyle}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          placeholderTextColor={Types.COLORS.hexLightGrey}
          placeholder={Constants.TXTS[props.language].confirmPassphrase}
          editableInput={true}
          txtFocus={true}
          keyboardType="default"
          font={Types.FONTS[props.language]}
          returnKeyType="done"
          selectionColor={Types.COLORS.hexDarkBlue}
          onChangeText={confirmPass => {
            setConfirmPass(confirmPass);
          }}
          value={confirmPass}
          iconName="shield"
          iconSize={wp(7)}
          iconColor={Types.COLORS.hexDarkGreen}
        />
        {isWrong ? (
          <View style={{marginBottom: wp(1)}}>
            <Text
              style={[
                styles.inputHeaderTxt,
                {
                  paddingTop: wp(2),
                  color: Types.COLORS.hexRedBadge,
                  textAlign: props.language == 1 ? 'left' : 'right',
                  alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                  fontFamily: Types.FONTS[props.language],
                },
              ]}>
              {Constants.TXTS[props.language].dosntMatch}
            </Text>
          </View>
        ) : isWreak ? (
          <View style={{marginBottom: wp(1)}}>
            <Text
              style={[
                styles.inputHeaderTxt,
                {
                  paddingTop: wp(2),
                  color: Types.COLORS.hexRedBadge,
                  textAlign: props.language == 1 ? 'left' : 'right',
                  alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                  fontFamily: Types.FONTS[props.language],
                },
              ]}>
              {Constants.TXTS[props.language].weakPassword}
            </Text>
          </View>
        ) : (
          <View style={{marginBottom: wp(10)}} />
        )}
        <View style={styles.txtWrapper}>
          <Text
            style={[
              styles.inputHeaderTxt,
              {
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {`${Constants.TXTS[props.language].gender}`}
          </Text>
        </View>
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(3.5),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          hasTxt={true}
          selectedTxt={genderList.current[props.language][genderSelected]}
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'gender-male-female'}
          iconsize={wp(7)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].gender}
          onbuttonclick={() => setGenderModalVis(true)}
        />
        <View style={[styles.txtWrapper, {marginTop: wp(7)}]}>
          <Text
            style={[
              styles.inputHeaderTxt,
              {
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {`${Constants.TXTS[props.language].birthday}`}
          </Text>
        </View>
        <ListButtons
          style={styles.btnStyle}
          textstyle={{
            fontSize: wp(3.5),
            // padding: wp(0.5),
            color: Types.COLORS.hexDarkBlue,
            fontFamily: Types.FONTS[props.language],
          }}
          hasTxt={true}
          selectedTxt={
            tmpBirthDate
              ? tmpBirthDate
              : Constants.TXTS[props.language].selectBirthday
          }
          rtl={props.language == 0 ? true : false}
          packageName={'Material'}
          iconname={'calendar-month-outline'}
          iconsize={wp(7)}
          iconcolor={Types.COLORS.hexDarkGreen}
          buttonText={Constants.TXTS[props.language].birthday}
          onbuttonclick={handleDatePicker}
        />
        <View style={{margin: wp(5)}} />
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          text={Constants.TXTS[props.language].confirm}
          text2={''}
          customTxtStyle={{
            // color: Types.COLORS.black,
            size: wp(4),
            x: wp(32),
            y: wp(7),
          }}
          itemSelected={true}
          // textstyle={{
          //   fontSize: wp(4),
          //   color: Types.COLORS.hexWhite2,
          //   fontFamily: font,
          // }}
          // buttonText={Constants.TXTS[props.language].confirm}
          loading={btnLoading}
          loadingStyle={styles.loadingStyle}
          onPress={() => confirmHandle(null)}
        />
      </ScrollView>
      {genderModal()}
      {birthdayModal()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {email, displayName, genderId, birthday, accessToken, refreshToken} =
    state.ProfileReducer;

  return {
    theme,
    language,
    displayName,
    email,
    genderId,
    birthday,
    accessToken,
    refreshToken,
  };
};
const mapDispatchToProps = {
  updateCipherPassword,
  updateLoginState,
  updateDisplayName,
  updateGenderId,
  updateBirthday,
  updateAccessToken,
  updatePrivateKey,
  updatePublicKey,
};
export default connect(mapStateToProps, mapDispatchToProps)(EditProfile);
const styles = StyleSheet.create({
  activeSign: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '100%',
    justifyContent: 'flex-end',
    paddingHorizontal: wp(8),
    width: '70%',
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  desc: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    lineHeight: wp(7),
  },
  genderSelected: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(17),
    justifyContent: 'space-between',
    paddingHorizontal: wp(8),
    width: wp(90),
    // backgroundColor: 'grey',
    // marginVertical: wp(1),
    // paddingVertical: wp(5),
  },
  genderWrapper: {
    alignItems: 'center',
    height: wp(85),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(15),
    width: wp(90),
  },
  inputHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    // paddingBottom: wp(2),
    // paddingLeft: wp(2),
  },
  inputHeaderTxt1: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3),
    paddingBottom: wp(2),
    paddingLeft: wp(2),
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    marginBottom: wp(5),
    width: wp(88),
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
  scroll: {alignItems: 'center', flexGrow: 1, justifyContent: 'center'},
  secondInputStyle: {
    alignSelf: 'center',
    height: wp(18),
    width: wp(88),
  },
  selectBtnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(80),
  },
  textDescWrapper: {
    marginVertical: wp(7),
    paddingHorizontal: wp(5),
    // backgroundColor: 'grey'
  },
  titr: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(7),
  },
  txtGenderSelected: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  txtWrapper: {
    width: wp(80),
    // backgroundColor: 'red'
  },
});
