import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {NeuMorphButton} from '../Button/NeuMorphButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import IconE from 'react-native-vector-icons/Entypo';
import * as Constants from '../../utils/Constants';

const Permission_Dialog = props => {
  const {onGrantAccessClick, language, txtState, onCancelAccessClick} = props;
  //   console.log('language:', language);
  return (
    <View style={{paddingVertical: wp(10)}}>
      <View style={styles.issueWrapper}>
        <IconE name="location-pin" size={wp(12)} color={Types.COLORS.black} />
        {/* <Image
          style={styles.issueImg}
          source={Constants.IMAGES.backgrounds.successPermission}
        /> */}
        <Text style={[styles.issueText, {fontFamily: Types.FONTS[language]}]}>
          {Constants.TXTS[props.language].permissionHeader}
        </Text>
      </View>
      <View style={styles.descWrapper}>
        <Text style={[styles.desc, {fontFamily: Types.FONTS[language]}]}>
          {Constants.TXTS[props.language].permissionsTxt}
        </Text>
      </View>
      <View style={styles.guideLineLists}>
        <View
          style={[
            styles.glistWrapper,
            {
              borderBottomWidth: 1,
              flexDirection: language == 1 ? 'row' : 'row-reverse',
            },
          ]}>
          <Icon name="bluetooth" size={wp(6)} color={Types.COLORS.black} />
          <Text style={[styles.glistText, {fontFamily: Types.FONTS[language]}]}>
            {Constants.TXTS[props.language].permissionsDesc}
          </Text>
        </View>
      </View>
      <View style={styles.guideLineLists}>
        <View
          style={[
            styles.glistWrapper,
            {
              borderBottomWidth: 1,
              flexDirection: language == 1 ? 'row' : 'row-reverse',
            },
          ]}>
          <Icon
            name="bluetooth-connect"
            size={wp(6)}
            color={Types.COLORS.black}
          />
          <Text style={[styles.glistText, {fontFamily: Types.FONTS[language]}]}>
            {Constants.TXTS[props.language].permissionsDesc2}
          </Text>
        </View>
      </View>
      <View style={{padding: wp(5)}}>
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexLightGreenGradient3,
            Types.COLORS.hexLightGreenGradient4,
          ]}
          onPress={onGrantAccessClick}
          text={Constants.TXTS[props.language].grantAccessTxt}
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
          //   fontFamily: Types.FONTS[language],
          //   color: Types.COLORS.hexWhite2,
          // }}
          // buttonText={Constants.TXTS[props.language].grantAccessTxt}
        />
      </View>
      <View style={{padding: wp(5), paddingTop: wp(1), paddingBottom: wp(1)}}>
        <NeuMorphButton
          innerStyle={styles.btnStyle}
          gradientArray={[
            Types.COLORS.hexRedGradient1,
            Types.COLORS.hexRedGradient2,
          ]}
          onPress={onCancelAccessClick}
          text={Constants.TXTS[props.language].NoThanks}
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
          //   fontFamily: Types.FONTS[language],
          //   color: Types.COLORS.hexWhite2,
          // }}
          // buttonText={Constants.TXTS[props.language].NoThanks}
        />
      </View>
    </View>
  );
};
export {Permission_Dialog};
const styles = StyleSheet.create({
  btnStyle: {
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhiteNeuBg,
    height: wp(18),
    width: wp(80),
  },
  desc: {
    color: Types.COLORS.hexLightGrey,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.8),
    lineHeight: wp(6),
    textAlign: 'center',
  },
  descWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: wp(10),
    paddingHorizontal: wp(10),
  },
  glistText: {
    color: Types.COLORS.hexBlack,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3),
    marginHorizontal: wp(2),
  },
  glistWrapper: {
    alignItems: 'center',
    borderColor: Types.COLORS.hexSuperLightGray,
    flexDirection: 'row',
    paddingVertical: wp(4),
  },
  guideLineLists: {
    borderColor: Types.COLORS.hexSuperLightGray,
    borderRadius: wp(3),
    borderWidth: 1,
    marginHorizontal: wp(4),
    marginVertical: wp(1),
    paddingHorizontal: wp(3),
  },
  issueText: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.3),
    marginTop: wp(4),
  },
  issueWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: wp(5),
  },
});
