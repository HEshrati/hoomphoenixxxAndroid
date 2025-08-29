import React, {useState, useCallback, useRef} from 'react';
import {Text, View, StyleSheet, ScrollView} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {AnimatedButton, Input, Blur_Modal_New, NeuMorphButton} from '../Common';
const SelectAccessPoint = props => {
  // console.log('wifi list arr:', props.route.params.wifiListArray);
  const [password, setPassword] = useState('');
  const [SSID, setSSID] = useState('');
  const [emptyPass, setEmptyPass] = useState('');
  const wifiSSID = useRef('');
  const wifiMac = useRef('');
  const updatePassword = useCallback(pass => {
    setPassword(pass);
  }, []);
  const emptyPasswordModal = () => {
    return (
      <Blur_Modal_New
        visible={emptyPass}
        onClcoseClick={() => {
          setEmptyPass(false);
        }}
        onOutsideClickHandler={() => {
          setEmptyPass(false);
        }}
        iconName={'lock-open-alert-outline'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexDarkBlue}
        content={
          <View style={styles.emptyPassWrapper}>
            <Text
              style={[
                styles.emptyPassHeader,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].emptyModemPassAlert}
            </Text>
            <View style={styles.modalBtnWrapper}>
              <NeuMorphButton
                innerStyle={{
                  width: wp(40),
                  height: wp(18),
                  // alignSelf: 'center',
                  backgroundColor: Types.COLORS.hexWhite,
                }}
                onPress={() => setEmptyPass(false)}
                gradientArray={[
                  Types.COLORS.hexWhiteNeuBgGradient1,
                  Types.COLORS.hexWhiteNeuBgGradient2,
                ]}
                text={Constants.TXTS[props.language].cancel}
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
                // buttonText={Constants.TXTS[props.language].cancel}
              />
              <NeuMorphButton
                innerStyle={{
                  width: wp(40),
                  height: wp(18),
                  // alignSelf: 'center',
                  backgroundColor: Types.COLORS.hexWhite,
                }}
                onPress={handleDeviceInfo}
                gradientArray={[
                  Types.COLORS.hexLightGreenGradient3,
                  Types.COLORS.hexLightGreenGradient4,
                ]}
                text={Constants.TXTS[props.language].continueTxt}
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
                //   color: Types.COLORS.hexDarkGreen,
                //   // padding: wp(0.5),
                //   fontFamily: Types.FONTS[props.language],
                // }}
                // buttonText={Constants.TXTS[props.language].continueTxt}
              />
            </View>
          </View>
        }
      />
    );
  };
  const handleDeviceInfo = () => {
    props.navigation.navigate('WifiActivation', {
      wifiPass: password,
      wifiSSID: wifiSSID.current,
      wifiMac: wifiMac.current,
      device: props.route.params.device,
    });
  };
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.headerTxtWrapper,
          {justifyContent: props.language == 0 ? 'flex-end' : 'flex-start'},
        ]}>
        <Text
          style={[styles.headerTxt, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].enterPassAP}
        </Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {props.route.params.wifiListArray.map((item, index) => {
          // console.log('inside map:', item.SSID);
          if (item.SSID != Constants.TXTS[props.language].addNetHeader) {
            return (
              <AnimatedButton
                key={index}
                canvaStyle={styles.btnStyle}
                style={{
                  marginHorizontal: wp(9),
                  // backgroundColor: Types.COLORS.hexWhiteNeuBg,
                }}
                textstyle={{
                  fontSize: wp(4),
                  color: Types.COLORS.hexDarkBlue,
                  fontFamily: Types.FONTS[props.language],
                }}
                dataLen={3}
                rtl={props.language == 0 ? true : false}
                packageName={'Feather'}
                iconname={'wifi'}
                iconsize={wp(6)}
                iconcolor={Types.COLORS.hexDarkGreen}
                buttonText={item.SSID}>
                <View style={styles.enterPassWrapper}>
                  <Input
                    autoComplete={'username'}
                    canvaStyle={{width: wp(77), height: wp(18)}}
                    style={styles.inputStyle}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    rtl={props.language == 0 ? true : false}
                    editableInput={true}
                    txtFocus={true}
                    placeholderTextColor={Types.COLORS.hexLightGrey}
                    placeholder={Constants.TXTS[props.language].passphrase}
                    keyboardType="default"
                    font={Types.FONTS[props.language]}
                    returnKeyType="done"
                    selectionColor={Types.COLORS.hexDarkBlue}
                    onChangeText={pass => {
                      updatePassword(pass);
                      wifiSSID.current = item.SSID;
                      wifiMac.current = item.BSSID;
                    }}
                    hasInputBtn={true}
                    inputBtnPress={() => {
                      if (wifiSSID.current) {
                        handleDeviceInfo();
                      } else {
                        setEmptyPass(true);
                      }
                    }}
                    iconName="lock"
                    iconSize={wp(6)}
                    iconColor={Types.COLORS.hexDarkGreen}
                  />
                </View>
              </AnimatedButton>
            );
          } else {
            return (
              <AnimatedButton
                key={index}
                canvaStyle={styles.btnStyle}
                style={{
                  marginHorizontal: wp(9),
                  // backgroundColor: Types.COLORS.hexWhiteNeuBg,
                }}
                textstyle={{
                  fontSize: wp(4),
                  color: Types.COLORS.hexDarkBlue,
                  fontFamily: Types.FONTS[props.language],
                }}
                dataLen={6}
                rtl={props.language == 0 ? true : false}
                packageName={'Feather'}
                iconname={'plus-circle'}
                iconsize={wp(6)}
                iconcolor={Types.COLORS.hexDarkGreen}
                buttonText={item.SSID}>
                <View style={styles.addNetWrapper}>
                  <Input
                    autoComplete={'username'}
                    canvaStyle={{width: wp(77), height: wp(18)}}
                    style={styles.inputStyle}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    rtl={props.language == 0 ? true : false}
                    editableInput={true}
                    txtFocus={true}
                    placeholderTextColor={Types.COLORS.hexLightGrey}
                    placeholder={Constants.TXTS[props.language].enterSsid}
                    keyboardType="default"
                    font={Types.FONTS[props.language]}
                    returnKeyType="done"
                    selectionColor={Types.COLORS.hexDarkBlue}
                    onChangeText={SSID => {
                      setSSID(SSID);
                      wifiSSID.current = SSID;
                    }}
                    hasInputBtn={false}
                    iconName="wifi"
                    iconSize={wp(6)}
                    iconColor={Types.COLORS.hexDarkGreen}
                  />
                  <Input
                    autoComplete={'username'}
                    canvaStyle={{width: wp(77), height: wp(18)}}
                    style={styles.inputStyle}
                    gradientArray={[
                      Types.COLORS.hexWhiteNeuBgGradient1,
                      Types.COLORS.hexWhiteNeuBgGradient2,
                    ]}
                    rtl={props.language == 0 ? true : false}
                    editableInput={true}
                    txtFocus={true}
                    placeholderTextColor={Types.COLORS.hexLightGrey}
                    placeholder={Constants.TXTS[props.language].passphrase}
                    keyboardType="default"
                    font={Types.FONTS[props.language]}
                    returnKeyType="done"
                    selectionColor={Types.COLORS.hexDarkBlue}
                    onChangeText={pass => {
                      updatePassword(pass);
                      wifiMac.current = item.BSSID;
                    }}
                    hasInputBtn={true}
                    inputBtnPress={() => {
                      if (password) {
                        handleDeviceInfo();
                      } else {
                        setEmptyPass(true);
                      }
                    }}
                    iconName="lock"
                    iconSize={wp(6)}
                    iconColor={Types.COLORS.hexDarkGreen}
                  />
                </View>
              </AnimatedButton>
            );
          }
        })}
      </ScrollView>
      {emptyPasswordModal()}
    </View>
  );
};
const mapStateToProps = state => {
  const {theme, language} = state.UserSettingsReducer;

  return {theme, language};
};
export default connect(mapStateToProps)(SelectAccessPoint);
const styles = StyleSheet.create({
  addNetWrapper: {
    alignItems: 'center',
    height: wp(56),
    justifyContent: 'center',
    width: wp(78),
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  container: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
  },
  emptyPassHeader: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[1],
    fontSize: wp(3.8),
    marginBottom: wp(2),
    textAlign: 'center',
  },
  emptyPassWrapper: {
    alignItems: 'center',
    height: wp(70),
    justifyContent: 'space-around',
    padding: wp(8),
    width: wp(90),
  },
  enterPassWrapper: {
    alignItems: 'center',
    height: wp(28),
    justifyContent: 'center',
    width: wp(78),
  },
  headerTxt: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  headerTxtWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(35),
    paddingHorizontal: wp(5),
    width: wp(100),
    // backgroundColor: 'red'
  },
  inputStyle: {
    alignSelf: 'center',
    height: wp(18),
    // marginBottom: wp(5),
    width: wp(77),
  },
  modalBtnWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(14),
    justifyContent: 'space-around',
    width: wp(90),
    // backgroundColor: 'red'
  },
});
