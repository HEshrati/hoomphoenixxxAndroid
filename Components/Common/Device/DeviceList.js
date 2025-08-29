/* eslint-disable prettier/prettier */
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import {wp, GardeniaColor, GardeniaFont, hp} from '../../styles/CustomStyle';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import * as Constants from '../../utils/Constants';
import { SelectingDeviceBtn } from '../Button/SelectingDeviceBtn';
// import {G_input} from '../Input/G_input';
// import Collapsible from 'react-native-collapsible';

const DeviceList = props => {
  const {
    distanceTxt,
    deviceMac,
    deviceName,
    selected,
    onDeviceListPress,
    isLocked,
    language,
    activeTextBox,
    text,
    setText,
    wrongPass,
  } = props;
  // const activeTextBoxReturner = () => {
  //   if (activeTextBox) {
  //     return (
  //       <Collapsible collapsed={!selected}>
  //         <View style={{padding: wp(3), height: hp(14), marginTop: wp(1)}}>
  //           <G_input
  //             // containerStyle = {{height:hp(13)}}
  //             imgUrl={require('../../../../assets/images/icons/Lock.png')}
  //             label={'Password'}
  //             placeholder={'enter ' + deviceName + ' wifi password :)'}
  //             value={text}
  //             onChangeText={(t) => setText(t)}
  //             error={wrongPass}
  //             errorText={'Please Enter ' + deviceName + ' password correctly'}
  //           />
  //         </View>
  //       </Collapsible>
  //     );
  //   } else {
  //     return null;
  //   }
  // };
  return (
    // <View>
      // <TouchableOpacity
      //   style={[
      //     styles.container,
      //     selected ? {backgroundColor: Types.COLORS.hexSuperLightGray} : null,
      //   ]}
      //   onPress={onDeviceListPress}>
      <SelectingDeviceBtn
        isDisable={false}
        pressableView={true}
        onPress={onDeviceListPress}
        innerStyle={styles.innerBtnStyle}>
        <View style={styles.checkboxWrapper}>
          <View
            style={[
              styles.checkBox,
              selected ? {backgroundColor: Types.COLORS.hexDarkGreen} : null,
            ]}>
            {selected ? (
              <Icon name="check" size={wp(3)} color={'#fff'} />
            ) : null}
          </View>
        </View>
        <View style={styles.nameAndMac}>
          <Text style={styles.deviceName}>{deviceName}</Text>
          <Text style={styles.deviceMac}>Mac: {deviceMac}</Text>
        </View>
        <View style={styles.signalWrapper}>
          <View style={styles.signalWrapperTop}>
            <Icon
              name="access-point"
              size={wp(5)}
              color={
                distanceTxt == Constants.TXTS[language].rssiTxts4 ||
                distanceTxt == Constants.TXTS[language].rssiTxts3
                  ? Types.COLORS.hexRedBadge
                  : Types.COLORS.hexDarkGreen
              }
            />
            <Text
              style={[
                styles.signal,
                {
                  color:
                    distanceTxt == Constants.TXTS[language].rssiTxts4 ||
                    distanceTxt == Constants.TXTS[language].rssiTxts3
                      ? Types.COLORS.hexRedBadge
                      : Types.COLORS.hexDarkGreen,
                },
              ]}>
              {distanceTxt}
            </Text>
          </View>
          <View style={styles.signalWrapperBot}>
            {isLocked ? (
              <Icon
                name="lock-outline"
                size={wp(4)}
                color={Types.COLORS.hexRedBadge}
              />
            ) : (
              <Icon
                name="lock-open-variant-outline"
                size={wp(4)}
                color={Types.COLORS.hexDarkGreen}
              />
            )}
          </View>
        </View>
        </SelectingDeviceBtn>
      // </TouchableOpacity>
  );
};
export {DeviceList};
const styles = StyleSheet.create({
  checkBox: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexLightGrey,
    borderRadius: wp(1),
    height: wp(5),
    justifyContent: 'center',
    width: wp(5),
  },
  checkboxWrapper: {
    alignItems: 'center',
    flex: 2,
    justifyContent: 'center',
  },
  deviceMac: {
    color: Types.COLORS.hexgrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  deviceName: {
    alignSelf: 'flex-start',
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
  },
  innerBtnStyle: {
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    flexDirection: 'row',
    height: wp(22),
    width: wp(90),
  },
  nameAndMac: {
    flex: 10,
  },
  signal: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(2.5),
    marginLeft: wp(1),
    position: 'relative',
    // top: -wp(0.5),
  },
  signalWrapper: {
    alignItems: 'center',
    flex: 3,
    justifyContent: 'center',
    // flexDirection: 'row',
    // backgroundColor: 'red',
  },
  signalWrapperBot: {
    alignItems: 'center',
    flex: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    // backgroundColor: 'yellow',
  },
  signalWrapperTop: {
    alignItems: 'center',
    flex: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingRight: wp(2),
    // backgroundColor: 'blue',
  },
});
