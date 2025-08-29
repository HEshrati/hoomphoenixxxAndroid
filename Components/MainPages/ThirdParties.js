import React, {useEffect, useState, useRef} from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import Toast from 'react-native-toast-message';
import {
  GetDeviceInfoByDeviceId,
  GetTokenAPI,
  SyncDeviceWithThirdParties,
  PingAPI,
} from '../utils/PhoenixServer';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {Settings_List, Blur_Modal_New, NeuMorphButton} from '../Common';
import {Utils, B64} from '../utils/BleLayers/BleUtils';
import BleProtocol from '../utils/BleProtocol3.js';
import * as BlueTypes from '../utils/PhoenixTypes';
import crc from 'crc';
import nacl from 'tweetnacl';
import {RSA} from 'react-native-rsa-native';
let bleProtocol = new BleProtocol();

const ThirdParties = props => {
  // console.log('third parties props:', props.route.params);
  const [thirdParties, setThirdParties] = useState([]);
  const [integrationModal, setIntegrationModal] = useState(false);
  const [modalState, setModalState] = useState(0);
  const [hasThirdParty, setHasThirdParty] = useState(true);
  const authId = useRef(null);
  const thirdPartyPub = useRef(null);
  const ownerSharedKey = useRef(null);
  useEffect(() => {
    PingAPI()
      .then(res => {
        getThirdParties();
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
  }, []);

  const getThirdParties = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetDeviceInfoByDeviceId(token, props.route.params.deviceId)
      .then(response => {
        // console.log('res in get device info:', response.data.device_info);
        if (response.statusCode == '200') {
          setThirdParties(response.data.device_info.available_tps);
          if (response.data.device_info.available_tps.length == 0) {
            // console.log(
            //   'response in get token',
            //   response.data.device_info.available_tps.length,
            // );
            setHasThirdParty(false);
          }
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getThirdParties(response.data.access_token);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1: props.language == 0 ? response.message.fa : response.message.en,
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
  const listEmptyComponent = () => {
    return (
      <View>
        <ActivityIndicator
          size="large"
          style={{alignSelf: 'center'}}
          color={Types.COLORS.hexDarkBlue}
        />
      </View>
    );
  };
  const activationHandler = () => {
    setModalState(1);
    addThirdPartyBluetooth();
  };
  const addThirdPartyBluetooth = () => {
    // console.log('props.devicesArray', props.devicesArray);
    let payload = Utils.unsignedIntegerToByteArrayWithoutReverse(
      BlueTypes.COMMAND_ID.PUBLICKEY,
      2,
    );
    const idx = props.devicesArray
      .map(item => item.deviceId)
      .indexOf(props.route.params.deviceId);
    let peripheral = props.devicesArray[idx].peripheral;
    ownerSharedKey.current = props.devicesArray[idx].sharedKey;
    // console.log('redux item', props.devicesArray[idx]);
    // console.log('index', idx);
    createCipherPacket()
      .then(res => {
        // console.log('nonce:', res.nonce);
        let authData = new Uint8Array([...res.cipherData, ...res.nonce]);
        // console.log('auth data:', authData);
        bleProtocol
          .phoenixDoTheJob(
            peripheral,
            null,
            BlueTypes.MESSAGE_TYPE.PLAINDATA,
            authId.current,
            BlueTypes.COMMAND_ID.REQUESTDATA,
            payload,
            null,
            BlueTypes.PROCEDURE_ID.AUTH_INVITE,
            props.legacyUserId,
            authData,
          )
          .then(res => {
            bleProtocol.disconnect(() => {
              // console.log('disconnected!');
            });
            // console.log('ble main res:', res.sharedKey);
            let b64tmpSharedKey = new B64().byteArrayToBase64(res.sharedKey);
            // update sharedKey and isAuth
            sharedKeyEncryption(b64tmpSharedKey);
          })
          .catch(error => {
            // console.log('ble main err222222:', err);
            setModalState(3);
            setTimeout(() => {
              setIntegrationModal(false);
              setModalState(0);
            }, 2000);
          });
      })
      .catch(() => {
        setModalState(3);
        setTimeout(() => {
          setIntegrationModal(false);
          setModalState(0);
        }, 2000);
      });
  };
  const sharedKeyEncryption = sharedKey => {
    // console.log(
    //   'sharedKey, thirdPartyPub.current',
    //   sharedKey,
    //   thirdPartyPub.current,
    // );
    RSA.encrypt(sharedKey, thirdPartyPub.current)
      .then(encrypted => {
        // console.log('cipher:', encrypted);
        addThirdParty(null, encrypted);
      })
      .catch(error => {
        // console.log('err in encrypted:', err);
        setModalState(3);
        setTimeout(() => {
          setIntegrationModal(false);
          setModalState(0);
        }, 2000);
      });
  };
  const createCipherPacket = () => {
    return new Promise((resolve, reject) => {
      let parentId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        props.legacyUserId,
        3,
      );
      let clientType = Utils.unsignedIntegerToByteArrayWithoutReverse(0, 1);
      let invitedUserId = Utils.unsignedIntegerToByteArrayWithoutReverse(
        authId.current,
        3,
      );
      let accessRole = Utils.unsignedIntegerToByteArrayWithoutReverse(3, 1);
      let localId = Utils.unsignedIntegerToByteArrayWithoutReverse(1, 2); //dont care
      let status = Utils.unsignedIntegerToByteArrayWithoutReverse(7, 1);
      let AuthData = new Uint8Array([
        ...parentId,
        ...clientType,
        ...invitedUserId,
        ...accessRole,
        ...localId,
        ...status,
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
      // console.log('shared key:', ownerSharedKey.current);
      let sharedKeyByteArray = new B64().base64ToByteArray(
        ownerSharedKey.current,
      );
      // console.log('sharedKeyByteArray:', sharedKeyByteArray);
      let tmpSharedKey = new Uint8Array([...sharedKeyByteArray]);
      let cipherPData = nacl.secretbox(PData, nonce, tmpSharedKey);
      // console.log('cipherPData:', cipherPData);
      resolve({cipherData: cipherPData, nonce: nonce});
    });
  };
  const addThirdParty = (newAccessToken, cipherSharedKey) => {
    // console.log('third party shared key:', cipherSharedKey);
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    SyncDeviceWithThirdParties(
      token,
      props.route.params.deviceId,
      cipherSharedKey,
      [],
      authId.current,
    )
      .then(response => {
        // console.log('res in sync third party:', response.data);
        if (response.statusCode == '200') {
          setModalState(2);
          setTimeout(() => {
            setIntegrationModal(false);
            setModalState(0);
            getThirdParties();
          }, 2000);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                addThirdParty(response.data.access_token, cipherSharedKey);
              }
            })
            .catch(error => {
              // console.log('err in get token', err);
              setModalState(3);
              setTimeout(() => {
                setIntegrationModal(false);
                setModalState(0);
              }, 2000);
            });
        } else {
          Toast.show({
            type: 'HoomError',
            text1: props.language == 0 ? response.message.fa : response.message.en,
            props: {
              rtl: props.language == 0 ? true : false,
              font: props.language,
            },
          });
        }
      })
      .catch(error => {
        // console.log('err:', err);
        setModalState(3);
        setTimeout(() => {
          setIntegrationModal(false);
          setModalState(0);
        }, 2000);
      });
  };
  const integrationInfoModal = () => {
    return (
      <Blur_Modal_New
        visible={integrationModal}
        onClcoseClick={() => {
          setIntegrationModal(false);
        }}
        onOutsideClickHandler={() => {
          setIntegrationModal(false);
        }}
        iconName={'puzzle-plus-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          modalState == 0 ? (
            <View style={styles.IntegrationWrapper}>
              <Text
                style={[
                  styles.IntegrationTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].thirdPartyModalTxt}
              </Text>
              <View style={styles.modalBtnWrapper}>
                <NeuMorphButton
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    // alignSelf: 'center',
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  onPress={() => {
                    setIntegrationModal(false);
                  }}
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
                  innerStyle={{
                    width: wp(40),
                    height: wp(18),
                    // alignSelf: 'center',
                    backgroundColor: Types.COLORS.hexWhite,
                  }}
                  onPress={activationHandler}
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
                  //   // padding: wp(0.5),
                  //   color: Types.COLORS.hexWhite2,
                  //   fontFamily: Types.FONTS[props.language],
                  // }}
                  // buttonText={Constants.TXTS[props.language].yes}
                />
              </View>
            </View>
          ) : modalState == 1 ? (
            <View style={styles.activationMsgWrapper}>
              <Text
                style={[
                  styles.activationMsgTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].thirdPArtyActivation}
              </Text>
              <ActivityIndicator
                size="large"
                style={{alignSelf: 'center', paddingTop: wp(4)}}
                color={Types.COLORS.hexDarkBlue}
              />
            </View>
          ) : modalState == 2 ? (
            <View style={styles.activationMsgWrapper}>
              <Text
                style={[
                  styles.activationMsgTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].thirdPartySucc}
              </Text>
            </View>
          ) : (
            <View style={styles.activationMsgWrapper}>
              <Text
                style={[
                  styles.activationMsgTxtStyle,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].errorOcc}
              </Text>
            </View>
          )
        }
      />
    );
  };
  if (hasThirdParty) {
    return (
      <View style={styles.container}>
        <FlatList
          style={styles.listStyle}
          showsVerticalScrollIndicator={false}
          data={thirdParties}
          ListEmptyComponent={listEmptyComponent}
          renderItem={({item}) => (
            <Settings_List
              // gradientArray={[
              //   Types.COLORS.hexWhiteNeuBgGradient1,
              //   Types.COLORS.hexWhiteNeuBgGradient2,
              // ]}
              rtl={false}
              style={styles.deviceTypeWrapper}
              titleStyle={styles.titleStyle}
              imgStyle={styles.imageStyle}
              font={Types.FONTS[props.language]}
              fromServer={true}
              title={
                props.language == 0
                  ? item.profile.display_name.fa
                  : item.profile.display_name.en
              }
              body={Constants.TXTS[props.language].integrationCode}
              bodyStyle={styles.bodyStyle}
              desc={
                item.integration_code
                  ? item.integration_code
                  : Constants.TXTS[props.language].inActive
              }
              descStyle={styles.description}
              img={item.profile.avatar}
              extraIcons={true}
              isActive={item.is_active}
              isMerged={item.is_mergerd}
              onListClick={() => {
                setIntegrationModal(true);
                authId.current = item.tp_id;
                thirdPartyPub.current = item.public_key;
              }}
            />
          )}
          keyExtractor={item => item.profile._id}
        />
        {integrationInfoModal()}
      </View>
    );
  } else {
    return (
      <View style={styles.container}>
        <Text
          style={[
            styles.thirdPartyOptionTxt,
            {fontFamily: Types.FONTS[props.language]},
          ]}>
          {Constants.TXTS[props.language].thirdPartyOption}
        </Text>
      </View>
    );
  }
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {accessToken, refreshToken, legacyUserId} = state.ProfileReducer;
  const {devicesArray} = state.DeviceReducer;

  return {
    theme,
    language,
    accessToken,
    refreshToken,
    devicesArray,
    legacyUserId,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(ThirdParties);
const styles = StyleSheet.create({
  IntegrationTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(5),
    marginBottom: wp(4),
    textAlign: 'center',
  },
  IntegrationWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  activationMsgTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  activationMsgWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  bodyStyle: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.3),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'center',
  },
  description: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkBlue,
    fontSize: wp(3.5),
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(25),
    width: wp(85),
    // elevation: wp(1),
  },
  imageStyle: {height: wp(15), resizeMode: 'contain', width: wp(15)},
  listStyle: {height: wp(20), paddingVertical: wp(3)},
  modalBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
  thirdPartyOptionTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  titleStyle: {
    alignSelf: 'center',
    color: Types.COLORS.hexDarkGreen,
    fontSize: wp(4.4),
  },
});
