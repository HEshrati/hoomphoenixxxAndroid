import React, {useState, useRef} from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import Toast from 'react-native-toast-message';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {NeuMorphButton, Input} from '../Common';
import {updateLoginState} from '../Redux/Actions/UserSettingsActions';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {
  AuthPassphrase,
  GetTokenAPI,
  CreateNewSession,
  PingAPI,
} from '../utils/PhoenixServer';
// import sha256 from 'fast-sha256';
import {JSHmac, CONSTANTS} from 'react-native-hash';
import {RSA} from 'react-native-rsa-native';
import Aes from 'react-native-aes-crypto';
let secretKey = 'WMZ5yfUtEjnzpFXoZZvTzGeSaSyUOeMb';
import {
  updatePrivateKey,
  updatePublicKey,
  updateCipherPassword,
} from '../Redux/Actions/ProfileActions';
const Passphrase = props => {
  // console.log('props.route.params.cipherData:', props.route.params.cipherData);
  const [passphrase, setPassphrase] = useState('');
  const mustUpdate = useRef(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [isWrong, setIsWrong] = useState(false);
  const tmpPublicKey = useRef(props.publicKey);
  const createCipherPassword = () => {
    // console.log('props.publicKey in passphrase:', tmpPublicKey.current);
    // console.log('passphrase before encryption:', passphrase);
    return new Promise((resolve, reject) => {
      RSA.encrypt(passphrase, tmpPublicKey.current)
        .then(encryptedPassphrase => {
          // console.log('encrypted pass:', encryptedPassphrase);
          resolve(encryptedPassphrase);
        })
        .catch();
    });
  };
  const enterPassHandler = () => {
    setIsWrong(false);
    setConfirmLoading(true);
    if (passphrase) {
      // console.log('pass before hash:', passphrase);
      // let hashPassphrase = sha256.hmac(passphrase, secretKey);
      PingAPI()
        .then(res => {
          JSHmac(passphrase, secretKey, CONSTANTS.HmacAlgorithms.HmacMD5)
            .then(hashPassphrase => {
              // console.log('hash:', hashPassphrase);
              // console.log('passphrase:', passphrase);
              AuthPass(null, hashPassphrase)
                .then(res => {
                  // console.log('response in auth pas:', res);
                  if (res) {
                    generateKey(passphrase, secretKey, 5000, 256)
                      .then(aesKey => {
                        // console.log('mustUpdate.current:', mustUpdate.current);
                        // console.log('pub key:', props.publicKey);
                        if (!props.publicKey || mustUpdate.current) {
                          handleNewSession(aesKey, hashPassphrase);
                        } else {
                          // console.log('aes key:', aesKey);
                          // console.log(
                          //   'cipher data:',
                          //   props.route.params.cipherData,
                          // );
                          if (props.route.params.cipherData) {
                            Aes.decrypt(
                              props.route.params.cipherData.cipher_data,
                              aesKey,
                              props.route.params.cipherData.iv,
                              'aes-256-cbc',
                            )
                              .then(decryptedPrivateKey => {
                                // console.log(
                                //   'decryptedPrivateKey:',
                                //   decryptedPrivateKey,
                                // );
                                createCipherPassword()
                                  .then(cipherPass => {
                                    // console.log('encrypted pass redux:', cipherPass);
                                    props.updateCipherPassword(cipherPass);
                                    props.updatePrivateKey(decryptedPrivateKey);
                                    setConfirmLoading(false);
                                    props.updateLoginState(true);
                                    props.navigation.navigate('WelcomePage');
                                  })
                                  .catch();
                              })
                              .catch(error => {
                                Toast.show({
                                  type: 'HoomError',
                                  text1:
                                    Constants.ERRORS[props.language].aesError,
                                  props: {
                                    rtl: props.language == 0 ? true : false,
                                    font: props.language,
                                  },
                                });
                                setConfirmLoading(false);
                                // console.log('err in decryptedPrivateKey:', err);
                              });
                          }
                        }
                      })
                      .catch(error => {
                        Toast.show({
                          type: 'HoomError',
                          text1:
                            Constants.ERRORS[props.language].generateKeyError,
                          props: {
                            rtl: props.language == 0 ? true : false,
                            font: props.language,
                          },
                        });
                        setConfirmLoading(false);
                        // console.log('err in aes key:', err);
                      });
                  }
                })
                .catch(error => {
                  setConfirmLoading(false);
                  // console.log('err in auth pass:', err);
                });
            })
            .catch(e => {
              // console.log('error in generating hash:', e);
              setConfirmLoading(false);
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
          // console.log('err in ping:', err);
          setConfirmLoading(false);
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
      setConfirmLoading(false);
      setIsWrong(true);
    }
  };
  const generateKey = async (password, salt, cost, length) => {
    let key = await Aes.pbkdf2(password, salt, cost, length);
    return key;
  };
  const handleNewSession = (aesKey, hashPassphrase) => {
    // console.log('aes key in ghandle new session:', aesKey);
    generateRSAKey()
      .then(keys => {
        // console.log('generated private key:', keys.private);
        encryptData(keys.private, aesKey)
          .then(response => {
            // console.log('encryption response:', response.cipher, response.iv);
            let cipherKey = {
              cipher_data: response.cipher,
              iv: response.iv,
            };
            updateProfile(null, hashPassphrase, keys.public, cipherKey);
          })
          .catch(error => {
            Toast.show({
              type: 'HoomError',
              text1: Constants.ERRORS[props.language].encryptingError,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
            setConfirmLoading(false);
            // console.log('err in encryption:', err);
          });
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].generateKeyError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        setConfirmLoading(false);
        // console.log('generating RSA key err:', err);
      });
  };
  const generateRSAKey = async () => {
    try {
      const keys = await RSA.generate();
      // console.log('4096 private:', keys.private); // the private key
      // console.log('4096 public:', keys.public); // the public key
      props.updatePrivateKey(keys.private);
      props.updatePublicKey(keys.public);
      tmpPublicKey.current = keys.public;

      return keys;
    } catch (err) {
      // Toast.error('Something went wrong');
      // console.log('err in RSA:', err);
      return err;
    }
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
  const updateProfile = (
    newAccessToken,
    hashPassphrase,
    publicKey,
    cipherKey,
  ) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // let b64Hash = new B64().byteArrayToBase64(hashPassphrase);
    let settings = {
      theme_id: 0,
      language_id: props.language,
      sms_on: null,
      email_on: null,
      notif_on: null,
    };
    CreateNewSession(
      settings,
      null,
      null,
      null,
      null,
      null,
      null,
      hashPassphrase,
      publicKey,
      cipherKey,
      token,
    )
      .then(res => {
        // console.log('res in update profile:', res);
        if (res.statusCode == '200') {
          createCipherPassword()
            .then(cipherPass => {
              // console.log('encrypted pass redux:', cipherPass);
              props.updateCipherPassword(cipherPass);
              setConfirmLoading(false);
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
                updateProfile(
                  response.data.access_token,
                  hashPassphrase,
                  publicKey,
                  cipherKey,
                );
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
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
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].updateProfileErr,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        // console.log('err in update profile', err);
      });
  };
  const AuthPass = (newAccessToken, hashPass) => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    // let b64Hash = new B64().byteArrayToBase64(hashPass);
    // console.log('hash:', hashPass);
    return new Promise((resolve, reject) => {
      AuthPassphrase(token, hashPass)
        .then(res => {
          // console.log('res in auth pass:', res);
          if (res.statusCode == '200') {
            mustUpdate.current = res.data.must_update;
            resolve(true);
          } else if (res.message == 'jwt expired') {
            GetTokenAPI(props.refreshToken)
              .then(response => {
                // console.log('response in get token', response);
                if (response.statusCode == '200') {
                  props.updateAccessToken(response.data.access_token);
                  return AuthPass(response.data.access_token, hashPass);
                }
              })
              .catch(err => {
                reject(err);
                // console.log('err in get token', err);
              });
          } else {
            Toast.show({
              type: 'HoomError',
              text1: props.language == 0 ? res.message.fa : res.message.en,
              props: {
                rtl: props.language == 0 ? true : false,
                font: props.language,
              },
            });
            reject(res.message);
          }
        })
        .catch(err => {
          Toast.show({
            type: 'HoomError',
            text1: Constants.ERRORS[props.language].authPassErr,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
          reject(err);
          // console.log('err in update profile');
        });
    });
  };
  const forgotPassHandler = () => {
    props.navigation.navigate('ForgotPassword');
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
          {Constants.TXTS[props.language].enterPassphrase}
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
          {Constants.TXTS[props.language].enterPassphraseDesc}
        </Text>
        <Text
          style={[
            styles.inputHeaderTxt,
            {
              textAlign: props.language == 1 ? 'left' : 'right',
              alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
              fontFamily: Types.FONTS[props.language],
            },
          ]}>
          {Constants.TXTS[props.language].enterPassphrase}
        </Text>
      </View>
      <Input
        autoComplete={'password'}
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
        placeholder={Constants.TXTS[props.language].enterPassphrase}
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
      <View style={styles.txtWrapper}>
        {isWrong ? (
          <Text
            style={[
              styles.inputHeaderTxt,
              {
                color: Types.COLORS.hexRedBadge,
                textAlign: props.language == 1 ? 'left' : 'right',
                alignSelf: props.language == 1 ? 'flex-start' : 'flex-end',
                fontFamily: Types.FONTS[props.language],
              },
            ]}>
            {Constants.TXTS[props.language].dosntMatch}
          </Text>
        ) : null}
      </View>
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        text={Constants.TXTS[props.language].confirmChanged}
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
        // buttonText={Constants.TXTS[props.language].confirmChanged}
        onPress={enterPassHandler}
        loading={confirmLoading}
      />
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexRedGradient1,
          Types.COLORS.hexRedGradient2,
        ]}
        onPress={forgotPassHandler}
        text={Constants.TXTS[props.language].forgotPass}
        text2={''}
        customTxtStyle={{
          // color: Types.COLORS.black,
          width: wp(50),
          size: wp(4),
          x: wp(18),
          y: wp(6),
        }}
        itemSelected={true}
        // textstyle={{
        //   fontSize: wp(4),
        //   fontFamily: Types.FONTS[props.language],
        //   color: Types.COLORS.hexWhite2,
        // }}
        // buttonText={Constants.TXTS[props.language].forgotPass}
      />
    </View>
  );
};
const mapStateToProps = state => {
  const {language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, publicKey} = state.ProfileReducer;
  return {
    language,
    accessToken,
    refreshToken,
    publicKey,
  };
};
const mapDispatchToProps = {
  updateCipherPassword,
  updateLoginState,
  updateAccessToken,
  updatePrivateKey,
  updatePublicKey,
};
export default connect(mapStateToProps, mapDispatchToProps)(Passphrase);
const styles = StyleSheet.create({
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
    // padding: wp(10),
  },
  headerDescTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
    paddingBottom: wp(10),
    paddingLeft: wp(2),
    textAlign: 'left',
  },
  headerTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(5.5),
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
    width: wp(80),
  },
});
