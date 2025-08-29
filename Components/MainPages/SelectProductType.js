import React, {useEffect, useRef, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
// import {WebView} from 'react-native-webview';
// import Video from 'react-native-video';
import {Shadow, RoundedRect, Canvas, Blur} from '@shopify/react-native-skia';
import {SwipeListView} from 'react-native-swipe-list-view';
import {wp} from '../Common/styles/CustomStyle';
import Toast from 'react-native-toast-message';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {Settings_List, Seperator, NeuMorphButton} from '../Common';
import QRCodeScanner from 'react-native-qrcode-scanner';
import {
  GetDeviceInfoByQR,
  GetAllDeviceTypesAPI,
  GetTokenAPI,
  PingAPI,
  SiteRegister,
} from '../utils/PhoenixServer';
import {usefulStuffChecker} from '../utils/tools';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import {Blur_Modal_New} from '../Common';
let ownerInfo = {};
const SelectProductType = props => {
  const [deviceTypeArr, setDeviceTypeArr] = useState([]);
  const [scanModal, setScanModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  let checkBluetoothState = new usefulStuffChecker();
  const [scanLoading, setScanLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const swipeListRef = useRef();
  const selectedUser = useRef();
  const qrData = useRef('');
  useEffect(() => {
    getDeviceType();
  }, []);
  const getDeviceType = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetAllDeviceTypesAPI(token)
      .then(response => {
        // console.log('res:', response);
        if (response.statusCode == '200') {
          setIsFetching(false);
          let tmpArray = response.data.device_types;
          tmpArray.map((data, idx) => (data['key'] = `${idx}`));
          // console.log('tmparr:', tmpArray);
          setDeviceTypeArr(tmpArray);
          // console.log('tmp arr:', deviceTypeArr);
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getDeviceType(response.data.access_token);
              }
            })
            .catch(_ => {
              setIsFetching(false);
              Toast.show({
                type: 'HoomError',
                text1: Constants.ERRORS[props.language].networkError,
                props: {
                  rtl: props.language == 0 ? true : false,
                  font: props.language,
                },
              });
              // console.log('err in get token', err);
            });
        } else {
          setIsFetching(false);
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
        // console.log('err:', err);
        setIsFetching(false);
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
  const onSuccess = e => {
    // console.log('succ', e.data);
    qrData.current = e.data;
    getDeviceInfo();
  };
  const getDeviceInfo = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetDeviceInfoByQR(token, qrData.current)
      .then(response => {
        // console.log('response qr match:', response);
        if (response.statusCode == '200') {
          setScanModal(false);
          setScanLoading(false);
          if (
            response.data.device_info.status.is_installed &&
            ((response.data.device_info.owner_info.phone_number != '' &&
              response.data.device_info.owner_info.phone_number ==
                props.phoneNumber) ||
              (response.data.device_info.owner_info.email_address != '' &&
                response.data.device_info.owner_info.email_address ==
                  props.email))
          ) {
            PingAPI()
              .then(res => {
                props.navigation.navigate('Devices');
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
          } else if (
            response.data.device_info.status.is_installed &&
            ((response.data.device_info.owner_info.phone_number != '' &&
              response.data.device_info.owner_info.phone_number !=
                props.phoneNumber) ||
              (response.data.device_info.owner_info.email_address != '' &&
                response.data.device_info.owner_info.email_address !=
                  props.email))
          ) {
            ownerInfo = {
              firstName: response.data.device_info.owner_info.first_name,
              lastName: response.data.device_info.owner_info.last_name,
              displayName: response.data.device_info.owner_info.display_name,
              phoneNumber: response.data.device_info.owner_info.phone_number,
              email: response.data.device_info.owner_info.email_address,
              pic: response.data.device_info.model_info.pic,
              actionGroupsArr: response.data.action_groups,
            };
            props.navigation.navigate('SelectedDeviceLocked', ownerInfo);
          } else {
            checkBluetoothState.checkBluetoothState(res => {
              if (res) {
                props.navigation.navigate('SelectedDevice', {
                  macId: response.data.device_info.ble_mac,
                  isLocked: false,
                });
              } else {
                Toast.show({
                  type: 'HoomError',
                  text1: Constants.ERRORS[props.language].blueError,
                  props: {
                    rtl: props.language == 0 ? true : false,
                    font: props.language,
                  },
                });
              }
            });
          }
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getDeviceInfo(response.data.access_token);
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
          setScanModal(false);
          setScanLoading(false);
        }
      })
      .catch(error => {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].networkError,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
        // console.log('err in qr match:', error);
      });
  };
  const goToDeviceModels = id => {
    props.navigation.navigate('SelectProductModel', {deviceIdType: id});
  };
  const handleSkip = id => {
    PingAPI()
      .then(res => {
        props.navigation.navigate('SearchingDevice', {deviceType: 'All'});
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
  const handleQRScan = () => {
    PingAPI()
      .then(res => {
        setScanModal(true);
        setScanLoading(true);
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
  const listEmptyComponent = () => {
    return (
      <View style={styles.errWrapper}>
        <Text style={styles.networkErrTxt}>
          {Constants.TXTS[props.language].netErr}
        </Text>
      </View>
    );
  };
  const scanQRModal = () => {
    return (
      <Blur_Modal_New
        visible={scanModal}
        onClcoseClick={() => {
          setScanModal(false);
          setScanLoading(false);
        }}
        onOutsideClickHandler={() => {
          setScanModal(false);
          setScanLoading(false);
        }}
        iconName={'qrcode-scan'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.scanModalWrapper}>
            <QRCodeScanner
              onRead={onSuccess}
              showMarker={true}
              markerStyle={styles.markerScanStyle}
              containerStyle={styles.cameraContainer}
              cameraStyle={styles.cameraStyle}
            />
          </View>
        }
      />
    );
  };
  const onRefreshList = () => {
    setIsFetching(true);
    getDeviceType();
  };
  const handleSwipeRow = (data, rowMap) => {
    if (rowMap[data.item.key].isOpen) {
      rowMap[data.item.key].closeRow();
    } else {
      rowMap[data.item.key].manuallySwipeRow(wp(-30));
    }
  };
  const autoLoginForBuy = siteURL => {
    let url =
      'https://www.smarthoom.com/' +
      '?rest_route=' +
      '/simple-jwt-login/v1/autologin' +
      '&JWT=' +
      props.accessToken +
      '&redirectUrl=' +
      siteURL +
      '&phoenix_id=' +
      props.legacyUserId;
    // console.log('url:', url);
    PingAPI()
      .then(res => {
        // console.log('ping:', res);
        Linking.canOpenURL(url).then(supported => {
          // console.log('supported:', supported);
          if (supported) {
            setIsLoading(false);
            Linking.openURL(url);
          } else {
            setIsLoading(false);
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
      })
      .catch(_ => {
        setIsLoading(false);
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
  const registerForBuy = typeId => {
    setIsLoading(true);
    SiteRegister(props.email, props.phoneNumber, props.displayName)
      .then(response => {
        // console.log('res site register:', response);
        if (response.status == '201') {
          autoLoginForBuy(Constants.SITE_URL.shop[typeId]);
        } else if (
          response.status == '400' &&
          response.data.code.toString().includes('exists')
        ) {
          autoLoginForBuy(Constants.SITE_URL.shop[typeId]);
        } else {
          setIsLoading(false);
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
        setIsLoading(false);
        // console.log('err:', err);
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
  const openLink = url => {
    setIsLoading(true);
    PingAPI()
      .then(res => {
        // console.log('ping:', res);
        Linking.canOpenURL(url).then(supported => {
          // console.log('supported:', supported);
          if (supported) {
            setIsLoading(false);
            Linking.openURL(url);
          } else {
            setIsLoading(false);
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
      })
      .catch(_ => {
        setIsLoading(false);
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
      <View
        style={[
          styles.txtWrapper,
          {flexDirection: props.language == 1 ? 'row' : 'row-reverse'},
        ]}>
        <Text
          style={[styles.txtStyle, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].selectDeviceType}
        </Text>
      </View>
      <SwipeListView
        showsVerticalScrollIndicator={false}
        onRefresh={onRefreshList}
        refreshing={isFetching}
        style={styles.listStyle}
        useFlatList={true}
        data={deviceTypeArr}
        swipeRowStyle={{backgroundColor: Types.COLORS.transparent}}
        ListEmptyComponent={listEmptyComponent}
        renderItem={(rowData, rowMap) => (
          <Settings_List
            rtl={false}
            style={styles.deviceTypeWrapper}
            titleStyle={{fontSize: wp(4), color: Types.COLORS.hexDarkGreen}}
            descStyle={{fontSize: wp(3), color: Types.COLORS.hexDarkBlue}}
            font={Types.FONTS[props.language]}
            fromServer={true}
            title={
              props.language == 0
                ? rowData.item.device_type_name.fa
                : rowData.item.device_type_name.en
            }
            desc={
              props.language == 0
                ? rowData.item.description.fa
                : rowData.item.description.en
            }
            img={rowData.item.pic}
            onListClick={() => {
              selectedUser.current = rowData;
              swipeListRef.current = rowMap;
              handleSwipeRow(rowData, rowMap);
            }}
          />
        )}
        renderHiddenItem={(rowData, rowMap) => (
          <View style={styles.rowBackContainer}>
            <Canvas
              style={[
                styles.inner,
                {backgroundColor: Types.COLORS.transparent},
              ]}>
              <RoundedRect
                x={wp(1)}
                y={wp(1)}
                width={styles.inner.width - wp(2)}
                height={styles.inner.height - wp(2)}
                r={wp(3)}
                color={Types.COLORS.hexWhiteNeuBg}>
                <Blur blur={1} />
                <Shadow
                  dx={3}
                  dy={3}
                  blur={2}
                  color={Types.COLORS.hexLightGrey2}
                />
                <Shadow
                  dx={-3}
                  dy={-3}
                  blur={2}
                  color={Types.COLORS.hexWhite2}
                />
              </RoundedRect>
            </Canvas>
            <TouchableOpacity
              style={styles.hiddenRow}
              onPress={() => goToDeviceModels(rowData.item.device_type_id)}>
              <Text
                style={[
                  styles.rowHiddenTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {Constants.TXTS[props.language].startActivation}
              </Text>
            </TouchableOpacity>
            <Canvas
              style={[
                styles.innerBottom,
                {backgroundColor: Types.COLORS.transparent},
              ]}>
              <RoundedRect
                x={wp(1)}
                y={wp(1)}
                width={styles.innerBottom.width - wp(2)}
                height={styles.innerBottom.height - wp(2)}
                r={wp(3)}
                color={Types.COLORS.hexWhiteNeuBg}>
                <Blur blur={1} />
                <Shadow
                  dx={3}
                  dy={3}
                  blur={2}
                  color={Types.COLORS.hexLightGrey2}
                />
                <Shadow
                  dx={-3}
                  dy={-3}
                  blur={2}
                  color={Types.COLORS.hexWhite2}
                />
              </RoundedRect>
            </Canvas>
            <TouchableOpacity
              style={styles.hiddenRow}
              onPress={() => openLink(rowData.item.url)}>
              {/* onPress={() => registerForBuy(rowData.item.device_type_id)}> */}
              {!isLoading ? (
                <Text
                  style={[
                    styles.rowHiddenTxt,
                    {fontFamily: Types.FONTS[props.language]},
                  ]}>
                  {Constants.TXTS[props.language].buyNow}
                </Text>
              ) : (
                <ActivityIndicator
                  size="small"
                  style={{alignSelf: 'center'}}
                  color={Types.COLORS.hexDarkBlue}
                />
              )}
            </TouchableOpacity>
          </View>
        )}
        rightOpenValue={wp(-30)}
        disableRightSwipe={true}
        closeOnScroll={true}
        removeClippedSubviews={true} //Added for performance
      />
      <Seperator
        title={Constants.TXTS[props.language].or}
        titleStyle={{fontFamily: Types.FONTS[props.language]}}
      />
      {/* <View style={styles.qrWrapper}>
        <Image
          style={styles.qrCodeImg}
          source={Constants.IMAGES.backgrounds.qrCode}
        />
      </View> */}
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        text={Constants.TXTS[props.language].scanQR}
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
        // buttonText={Constants.TXTS[props.language].scanQR}
        loading={scanLoading}
        // imgStyle={{width: wp(7), height: wp(7)}}
        // imgUrl={Constants.IMAGES.backgrounds.scanIcon}
        onPress={handleQRScan}
      />
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexDarkBlueGradient2,
          Types.COLORS.hexDarkBlueGradient1,
        ]}
        onPress={handleSkip}
        text={Constants.TXTS[props.language].skip}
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
        // buttonText={Constants.TXTS[props.language].skip}
      />
      {scanQRModal()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;
  const {
    accessToken,
    refreshToken,
    email,
    phoneNumber,
    displayName,
    legacyUserId,
  } = state.ProfileReducer;
  return {
    legacyUserId,
    theme,
    language,
    accessToken,
    refreshToken,
    email,
    phoneNumber,
    displayName,
  };
};
const mapDispatchToProps = {
  updateAccessToken,
};
export default connect(mapStateToProps, mapDispatchToProps)(SelectProductType);
const styles = StyleSheet.create({
  btnStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  cameraContainer: {
    alignItems: 'center',
    height: wp(100),
    justifyContent: 'center',
    left: wp(5),
    position: 'absolute',
    width: wp(80),
    // backgroundColor: 'red'
  },
  cameraStyle: {height: wp(70), width: wp(70)},
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  deviceTypeWrapper: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(35),
    width: wp(85),
    // elevation: wp(1),
  },
  errWrapper: {
    alignItems: 'center',
    height: wp(20),
    justifyContent: 'center',
    marginTop: wp(10),
    width: wp(60),
  },
  hiddenRow: {
    alignItems: 'center',
    height: '49%',
    justifyContent: 'center',
    width: '99%',
  },
  inner: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    bottom: wp(14),
    height: wp(15),
    justifyContent: 'center',
    position: 'absolute',
    width: wp(26),
  },
  innerBottom: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(3),
    height: wp(15),
    justifyContent: 'center',
    position: 'absolute',
    top: wp(14),
    width: wp(26),
  },
  listStyle: {
    marginVertical: wp(2),
    // backgroundColor: 'red'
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
  markerScanStyle: {
    borderColor: Types.COLORS.hexLightGreen,
    borderRadius: wp(5),
  },
  networkErrTxt: {
    color: Types.COLORS.hexRedBadge,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    textAlign: 'center',
  },
  rowBackContainer: {
    alignItems: 'center',
    borderRadius: wp(3),
    height: wp(28),
    justifyContent: 'center',
    left: wp(60),
    position: 'absolute',
    top: wp(4),
    width: wp(25),
    // elevation: wp(1),
    // backgroundColor: '#fff',
  },
  rowHiddenTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
  },
  scanModalWrapper: {
    alignItems: 'center',
    height: wp(120),
    justifyContent: 'center',
  },
  txtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  txtWrapper: {
    alignItems: 'center',
    height: wp(15),
    width: wp(85),
    // backgroundColor: 'red',
  },
});
