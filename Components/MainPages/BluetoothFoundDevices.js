import React, {useEffect, useRef, useState} from 'react';
import {Text, View, BackHandler, StyleSheet, FlatList} from 'react-native';
import {wp} from '../Common/styles/CustomStyle';
import * as Types from '../utils/Types';
import {connect} from 'react-redux';
import * as Constants from '../utils/Constants';
import {DeviceList, NeuMorphButton, Blur_Modal_New} from '../Common';
import {updateAccessToken} from '../Redux/Actions/ProfileActions';
import Toast from 'react-native-toast-message';

const BluetoothFoundDevices = props => {
  const bluetoothFoundDevicesArray = useRef(
    props.route.params.foundedDevicesList,
  );
  // console.log('arr of founded devices:', bluetoothFoundDevices);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [errorModalVis, setErrorModalVis] = useState(false);
  const isLocked = useRef(false);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      _handleBackButtonOnClick,
    );

    return () => backHandler.remove();
  }, []);
  const _handleBackButtonOnClick = () => {
    props.navigation.pop(1);
  };
  const handleConfirm = () => {
    if (selectedId != null) {
      let discontinuedTypes = ['hoom', 'roma'];
      let isDiscontinued = discontinuedTypes.some(types =>
        selectedName.substr(0, 4).includes(types),
      );
      if (!isDiscontinued) {
        props.navigation.navigate('SelectedDevice', {
          macId: selectedId,
          isLocked: isLocked.current,
        });
      } else {
        Toast.show({
          type: 'HoomError',
          text1: Constants.ERRORS[props.language].hooparkDiscontinue,
          props: {
            rtl: props.language == 0 ? true : false,
            font: props.language,
          },
        });
      }
    } else {
      setErrorModalVis(true);
    }
  };
  const nearOrFarReturner = rssi => {
    let absRssi = Math.abs(rssi);
    if (absRssi < 60) {
      return Constants.TXTS[props.language].rssiTxts1;
    } else if (absRssi >= 60 && absRssi <= 70) {
      return Constants.TXTS[props.language].rssiTxts2;
    } else if (absRssi >= 71 && absRssi <= 85) {
      return Constants.TXTS[props.language].rssiTxts3;
    } else if (absRssi > 85) {
      return Constants.TXTS[props.language].rssiTxts4;
    }
  };
  const deviceName = preName => {
    switch (preName) {
      case '3REL':
        return Constants.TXTS[props.language].threeRelName;
      case '1REL':
        return Constants.TXTS[props.language].oneRelName;
      case 'LOCK':
        return Constants.TXTS[props.language].smartLockName;
      case 'CHOD':
        return Constants.TXTS[props.language].canCubeHood;
    }
  };
  const errorModal = () => {
    return (
      <Blur_Modal_New
        visible={errorModalVis}
        onClcoseClick={() => {
          setErrorModalVis(false);
        }}
        onOutsideClickHandler={() => {
          setErrorModalVis(false);
        }}
        iconName={'close-thick'}
        iconSize={wp(9)}
        iconColor={Types.COLORS.hexRedBadge}
        // innerCircleStyle={{borderColor: Types.COLORS.hexRed}}
        content={
          <View style={styles.errModalWrapper}>
            <Text
              style={[
                styles.errTxtStyle,
                {fontFamily: Types.FONTS[props.language]},
              ]}>
              {Constants.TXTS[props.language].selectADev}
            </Text>
          </View>
        }
      />
    );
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
          {Constants.TXTS[props.language].selectDeviceFromList}
        </Text>
      </View>
      <FlatList
        style={styles.listStyle}
        data={bluetoothFoundDevicesArray.current}
        renderItem={({item, index}) => {
          // console.log('item:', item);
          const isSelected = item.id === selectedId ? true : false;
          return (
            <DeviceList
              onDeviceListPress={() => {
                setSelectedId(item.id);
                setSelectedName(item.name);
                isLocked.current = item.lock;
              }}
              language={props.language}
              distanceTxt={nearOrFarReturner(item.rssi)}
              selected={isSelected}
              deviceName={deviceName(item.name.substr(0, 4).toUpperCase())}
              deviceMac={item.id}
              isLocked={item.lock}
            />
          );
        }}
        extraData={selectedId}
        keyExtractor={item => item.id}
      />
      <NeuMorphButton
        innerStyle={styles.btnStyle}
        gradientArray={[
          Types.COLORS.hexLightGreenGradient3,
          Types.COLORS.hexLightGreenGradient4,
        ]}
        onPress={handleConfirm}
        text={Constants.TXTS[props.language].confirm}
        text2={''}
        customTxtStyle={{
          size: wp(4),
          x: wp(32),
          y: wp(7),
        }}
        itemSelected={true}
        // textstyle={{
        //   fontSize: wp(4),
        //   color: Types.COLORS.hexWhite2,
        //   fontFamily: Types.FONTS[props.language],
        // }}
        // buttonText={Constants.TXTS[props.language].confirm}
      />
      {errorModal()}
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
)(BluetoothFoundDevices);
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
  },
  errModalWrapper: {
    alignItems: 'center',
    height: wp(55),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
    width: wp(90),
  },
  errTxtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4.5),
  },
  listStyle: {flex: 0.5},
  txtStyle: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  txtWrapper: {
    alignItems: 'center',
    height: wp(20),
    width: wp(85),
    // flex: 0.2,
  },
});
