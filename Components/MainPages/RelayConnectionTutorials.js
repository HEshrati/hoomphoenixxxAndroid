import React, {useState, useEffect, useRef} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import {wp, hp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import Toast from 'react-native-toast-message';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Icon from 'react-native-vector-icons/Feather';
import {NeuMorphButton, Absolute_Modal} from '../Common';
import {GetTokenAPI, GetInstallationTypes} from '../utils/PhoenixServer';
const RelayConnectionTutorials = props => {
  // console.log('relay connection tutorial props:', props.route.params);
  const [modalmodels, setModalModels] = useState(false);
  const [modalbrands, setModalbrands] = useState(false);
  const installationList = useRef();
  const [modelSelected, setModelSelected] = useState(null);
  const [brandSelected, setBrandSelected] = useState(null);
  // console.log('zone redux:', props.zoneArray);
  useEffect(() => {
    getInstallationData(null);
  }, []);
  const getInstallationData = newAccessToken => {
    let token = newAccessToken == null ? props.accessToken : newAccessToken;
    GetInstallationTypes(token, props.route.params.tutorialId)
      .then(response => {
        // console.log('installation data:', JSON.stringify(response.data));
        if (response.statusCode == '200') {
          installationList.current = response.data.brands;
        } else if (response.statusCode == '401') {
          GetTokenAPI(props.refreshToken)
            .then(response => {
              // console.log('response in get token', response);
              // loadingModuleRef.current.makeInvisible();
              if (response.statusCode == '200') {
                props.updateAccessToken(response.data.access_token);
                getInstallationData(response.data.access_token);
              }
            })
            .catch(error => {});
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
      .catch(error => {});
  };
  const handleContinue = () => {
    props.navigation.navigate('SetRelayMode', props.route.params);
  };
  const modelModal = () => {
    return (
      <Absolute_Modal
        visible={modalmodels}
        onOutsideClickHandler={() => {
          setModalModels(false);
        }}
        wrapperStyle={
          props.language ? styles.enModelStyle : styles.faModelStyle
        }
        content={
          <View style={styles.modelWrapper}>
            <ScrollView
              contentContainerStyle={{
                width: wp(50),
              }}>
              {brandSelected
                ? brandSelected.models.map((item, index) => (
                    <TouchableOpacity
                      key={index.toString()}
                      style={styles.modalBtn}
                      onPress={() => {
                        setModelSelected(item);
                        setModalModels(false);
                      }}>
                      <Text
                        style={[
                          styles.btnTxt,
                          {fontFamily: Types.FONTS[props.language]},
                        ]}>
                        {props.language
                          ? item.model_title.en
                          : item.model_title.fa}
                      </Text>
                    </TouchableOpacity>
                  ))
                : null}
            </ScrollView>
          </View>
        }
      />
    );
  };
  const brandModal = () => {
    return (
      <Absolute_Modal
        visible={modalbrands}
        onOutsideClickHandler={() => {
          setModalbrands(false);
        }}
        wrapperStyle={
          props.language ? styles.enBrandStyle : styles.faBrandStyle
        }
        content={
          <View style={styles.modelWrapper}>
            <ScrollView
              contentContainerStyle={{
                width: wp(50),
              }}>
              {installationList.current
                ? installationList.current.map((item, index) => (
                    <TouchableOpacity
                      key={index.toString()}
                      style={styles.modalBtn}
                      onPress={() => {
                        setBrandSelected(item);
                        setModalbrands(false);
                      }}>
                      <Text
                        style={[
                          styles.btnTxt,
                          {fontFamily: Types.FONTS[props.language]},
                        ]}>
                        {props.language
                          ? item.brand_title.en
                          : item.brand_title.fa}
                      </Text>
                    </TouchableOpacity>
                  ))
                : null}
            </ScrollView>
          </View>
        }
      />
    );
  };
  return (
    <View style={styles.container}>
      {!props.language ? (
        <Text
          style={[styles.txtStyle, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].selectBrandModel +
            Constants.TXTS[props.language].relayConnectionHeader[
              props.route.params.tutorialId
            ] +
            Constants.TXTS[props.language].selectBrandModel2}
        </Text>
      ) : (
        <Text
          style={[styles.txtStyle, {fontFamily: Types.FONTS[props.language]}]}>
          {Constants.TXTS[props.language].selectBrandModel +
            Constants.TXTS[props.language].relayConnectionHeader[
              props.route.params.tutorialId
            ]}
        </Text>
      )}
      <View style={styles.btnTopContainer}>
        <NeuMorphButton
          onPress={() => setModalModels(true)}
          pressableView={true}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          text={
            modelSelected
              ? props.language
                ? modelSelected.model_title.en
                : modelSelected.model_title.fa
              : Constants.TXTS[props.language].selectModel
          }
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(4),
            x: wp(9),
            y: wp(5),
          }}
          itemSelected={false}
          innerStyle={{
            width: wp(38),
            height: wp(15),
            backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
        />
        <NeuMorphButton
          onPress={() => setModalbrands(true)}
          pressableView={true}
          gradientArray={[
            Types.COLORS.hexWhiteNeuBgGradient1,
            Types.COLORS.hexWhiteNeuBgGradient2,
          ]}
          text={
            brandSelected
              ? props.language
                ? brandSelected.brand_title.en
                : brandSelected.brand_title.fa
              : Constants.TXTS[props.language].selectBrand
          }
          text2={''}
          customTxtStyle={{
            color: Types.COLORS.black,
            size: wp(4),
            x: wp(9),
            y: wp(5),
          }}
          itemSelected={false}
          innerStyle={{
            width: wp(38),
            height: wp(15),
            backgroundColor: Types.COLORS.hexWhiteNeuBg,
          }}
        />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.imgWrapper}>
          {modelSelected ? (
            <Image
              style={styles.imgStyle}
              source={{uri: modelSelected.model_wiring_img}}
              resizeMode={'contain'}
            />
          ) : (
            <View style={styles.emptyBrandWrapper}>
              <Text
                style={[
                  styles.btnTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                  },
                ]}>
                {Constants.TXTS[props.language].pleaseSelectBrand}
              </Text>
              <Icon
                name={'help-circle'}
                color={Types.COLORS.hexLightGreen}
                size={wp(15)}
              />
            </View>
          )}
        </View>
        <View style={styles.imgWrapper}>
          <Image
            style={styles.imgStyle}
            source={Constants.IMAGES.hoomThreeRelayConnections[0]}
            resizeMode={'contain'}
          />
        </View>
      </ScrollView>
      <View style={styles.btnContainer}>
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          onPress={handleContinue}
          text={Constants.TXTS[props.language].gotIt}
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
          // buttonText={Constants.TXTS[props.language].gotIt}
        />
      </View>
      {modelModal()}
      {brandModal()}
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
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(RelayConnectionTutorials);
const styles = StyleSheet.create({
  btnContainer: {
    height: wp(30),
    justifyContent: 'center',
    width: wp(100),
    // backgroundColor: 'red',
  },
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(85),
  },
  btnTopContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: wp(20),
    justifyContent: 'space-around',
    width: wp(90),
  },
  btnTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  container: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'flex-start',
    // padding: wp(5),
  },
  emptyBrandWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    height: '100%',
    justifyContent: 'space-around',
    width: '80%',
  },
  enBrandStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: wp(3),
    bottom: 0,
    elevation: wp(0.5),
    height: wp(55),
    justifyContent: 'flex-start',
    left: wp(2),
    position: 'absolute',
    right: 0,
    top: hp(24),
    width: wp(50),
  },
  enModelStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: wp(3),
    bottom: 0,
    elevation: wp(0.5),
    height: wp(55),
    justifyContent: 'flex-start',
    left: wp(46),
    position: 'absolute',
    right: 0,
    top: hp(24),
    width: wp(50),
  },
  faBrandStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: wp(3),
    bottom: 0,
    elevation: wp(0.5),
    height: wp(55),
    justifyContent: 'flex-start',
    left: wp(46),
    position: 'absolute',
    right: 0,
    top: hp(24),
    width: wp(50),
  },
  faModelStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite,
    borderRadius: wp(3),
    bottom: 0,
    elevation: wp(0.5),
    height: wp(55),
    justifyContent: 'flex-start',
    left: wp(2),
    position: 'absolute',
    right: 0,
    top: hp(24),
    width: wp(50),
  },
  imgStyle: {
    borderRadius: wp(3),
    height: '100%',
    width: '100%',
  },
  imgWrapper: {
    borderColor: Types.COLORS.hexLightGreen,
    borderRadius: wp(3),
    borderStyle: 'dashed',
    borderWidth: 1,
    height: '49%',
    overflow: 'hidden',
    width: wp(85),
  },
  modalBtn: {
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: Types.COLORS.hexLightGrey,
    height: wp(10),
    justifyContent: 'center',
    width: '100%',
  },
  modelWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  scrollContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flex: 1,
    justifyContent: 'space-around',
  },
  txtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    marginVertical: wp(3),
    maxWidth: wp(80),
  },
});
