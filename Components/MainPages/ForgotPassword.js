import React, {useState, useRef} from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {GetTokenAPI, ForgotPasswordAPI, PingAPI} from '../utils/PhoenixServer';
import {updateLoginState} from '../Redux/Actions/UserSettingsActions';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {NeuMorphButton, Input} from '../Common';
import {RSA} from 'react-native-rsa-native';
import Toast from 'react-native-toast-message';
import {
  updatePrivateKey,
  updatePublicKey,
  updateCipherPassword,
} from '../Redux/Actions/ProfileActions';
import {
  BarPasswordStrengthDisplay,
} from 'react-native-password-strength-meter';
let secretKey = 'WMZ5yfUtEjnzpFXoZZvTzGeSaSyUOeMb';
import Aes from 'react-native-aes-crypto';
import {JSHmac, CONSTANTS} from 'react-native-hash';

let variations = {
  digits: /\d/,
  lower: /[a-z]/,
  upper: /[A-Z]/,
  nonWords: /\W/,
};

// تابع سفارشی برای محاسبه قدرت رمز عبور
const scorePassword = (password, minLength = 5, maxLength = 100, variations) => {
  let score = 0;

  if (!password) return 0;

  // بررسی طول رمز عبور
  if (password.length >= minLength) {
    score += 10;
  }
  if (password.length >= 8) {
    score += 15;
  }
  if (password.length >= 12) {
    score += 15;
  }

  // بررسی انواع کاراکترها
  if (variations.digits && variations.digits.test(password)) {
    score += 15;
  }
  if (variations.lower && variations.lower.test(password)) {
    score += 15;
  }
  if (variations.upper && variations.upper.test(password)) {
    score += 15;
  }
  if (variations.nonWords && variations.nonWords.test(password)) {
    score += 15;
  }

  return Math.min(score, 100);
};

const ForgotPassword = props => {
  const [passphrase, setPassphrase] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const [isWreak, setIsWeak] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const tmpPublic = useRef();

  const generateKey = async (password, salt, cost, length) => {
    let key = await Aes.pbkdf2(password, salt, cost, length);
    return key;
  };

  const createCipherPassword = () => {
    // console.log('inside encrypt pass:', passphrase);
    // console.log('inside encrypt public:', tmpPublic.current);
    return new Promise((resolve, reject) => {
      RSA.encrypt(passphrase, tmpPublic.current)
        .then(encryptedPassphrase => {
          // console.log('encrypted pass:', encryptedPassphrase);
          resolve(encryptedPassphrase);
        })
        .catch();
    });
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

  const generateRSAKey = async () => {
    try {
      const keys = await RSA.generate();
      //   console.log('4096 private:', keys.private); // the private key
      //   console.log('4096 public:', keys.public); // the public key
      props.updatePrivateKey(keys.private);
      props.updatePublicKey(keys.public);
      tmpPublic.current = keys.public;
      return keys;
    } catch (err) {
      //   console.log('err in RSA:', err);
      return err;
    }
  };

  const confirmHandle = () => {
    setIsWrong(false);
    setIsWeak(false);
    setBtnLoading(true);

    // استفاده از تابع سفارشی scorePassword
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
                // console.log('aes key:', aesKey);
                // if (!props.route.params.cipherData) {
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
                        sendPass(null, hashPassphrase, keys.public, cipherKey);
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
                      text1: Constants.ERRORS[props.language].generateKeyError,
                      props: {
                        rtl: props.language == 0 ? true : false,
                        font: props.language,
                      },
                    });
                    setBtnLoading(false);
                    // console.log('generating RSA key err:', err);
                  });
                // } else {
                //   setBtnLoading(false);
                //   Toast.show({
                //     type: 'HoomError',
                //     text1: Constants.ERRORS[props.language].somethingWrong,
                //     props: {
                //       rtl: props.language == 0 ? true : false,
                //       font: props.language,
                //     },
                //   });
                // }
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

  const sendPass = (newAccessToken, hashPass, publikKey, cipherKey) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    PingAPI()
      .then(res => {
        ForgotPasswordAPI(token, hashPass, publikKey, cipherKey)
          .then(res => {
            // console.log('sende pass res:', res);
            if (res.statusCode == '200') {
              //   props.updatePrivateKey(decryptedPrivateKey);
              createCipherPassword()
                .then(cipherPass => {
                  props.updateCipherPassword(cipherPass);
                  setBtnLoading(false);
                  props.updateLoginState(true);
                  props.navigation.navigate('WelcomePage');
                })
                .catch();
            } else if (res.message == 'jwt expired') {
              GetTokenAPI(props.refreshToken)
                .then(response => {
                  // console.log('response in get token', response);
                  if (response.statusCode == '200') {
                    props.updateAccessToken(response.data.access_token);
                    sendPass(
                      response.data.access_token,
                      hashPass,
                      publikKey,
                      cipherKey,
                    );
                  }
                })
                .catch(_ => {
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
            // console.log('err in send pass:', err);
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

  return (
    <View style={styles.container}>
      <View style={styles.txtWrapper}>
        <Text
          style={[
            styles.headerTxt,
            {
              alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
              fontFamily: Types.FONTS[props.language],
              textAlign: props.language == 1 ? 'left' : 'right',
            },
          ]}>
          {Constants.TXTS[props.language].newPassphrase1}
        </Text>
        <Text
          style={[
            styles.headerDescTxt,
            {
              alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
              fontFamily: Types.FONTS[props.language],
              textAlign: props.language == 1 ? 'left' : 'right',
            },
          ]}>
          {Constants.TXTS[props.language].enterNewPassphraseDesc}
        </Text>
      </View>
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
      </View>
      <Input
        autoComplete={'password-new'}
        type={'password'}
        importantAuto={'yes'}
        rtl={props.language == 0 ? true : false}
        canvaStyle={{width: wp(85), height: wp(18)}}
        style={styles.inputStyle}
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
        <View style={{marginBottom: wp(7), paddingHorizontal: wp(7)}}>
          <BarPasswordStrengthDisplay width={wp(80)} password={passphrase} />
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
        canvaStyle={{width: wp(85), height: wp(18)}}
        style={styles.inputStyle}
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
        <View style={{marginBottom: wp(1), paddingHorizontal: wp(10)}}>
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
        <View style={{marginBottom: wp(1), paddingHorizontal: wp(10)}}>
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
        loadingStyle={styles.loadingStyle}
        // textstyle={{
        //   fontSize: wp(4),
        //   color: Types.COLORS.hexWhite2,
        //   fontFamily: Types.FONTS[props.language],
        // }}
        // buttonText={Constants.TXTS[props.language].confirm}
        loading={btnLoading}
        onPress={confirmHandle}
      />
    </View>
  );
};

const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken} = state.ProfileReducer;
  return {theme, language, accessToken, refreshToken};
};

const mapDispatchToProps = {
  updateAccessToken,
  updateLoginState,
  updatePrivateKey,
  updatePublicKey,
  updateCipherPassword,
};

export default connect(mapStateToProps, mapDispatchToProps)(ForgotPassword);

const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
  },
  headerDescTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.8),
    paddingBottom: wp(10),
    paddingLeft: wp(2),
    textAlign: 'left',
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(5),
    paddingLeft: wp(2),
    paddingVertical: wp(5),
    textAlign: 'left',
  },
  inputHeaderTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    paddingBottom: wp(2),
    paddingLeft: wp(2),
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
    width: wp(85),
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
  txtWrapper: {
    alignSelf: 'center',
    width: wp(75),
  },
});