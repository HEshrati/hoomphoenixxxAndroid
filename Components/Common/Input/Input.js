import React, {useState, useEffect} from 'react';
import {TouchableOpacity, View, TextInput, StyleSheet} from 'react-native';
import {wp, hp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import IconF from 'react-native-vector-icons/Feather';
import IconM from 'react-native-vector-icons/MaterialCommunityIcons';
import {languageDetector} from '../../utils/tools';
import {
  Shadow,
  RoundedRect,
  Canvas,
  LinearGradient,
  vec,
  Blur,
} from '@shopify/react-native-skia';
let lanDetector = 0;
const Input = props => {
  const [passVisible, setPassVisible] = useState(
    props.type == 'password' ? true : false,
  );
  const showPass = () => {
    setPassVisible(!passVisible);
  };
  useEffect(() => {
    if (props.value) {
      lanDetector = languageDetector.isProbablyArabic(props.value);
      // console.log('lan in input:', lanDetector);
    }
  }, [props.value]);
  return (
    <View
      style={[
        styles.innerWrapper,
        props.style,
        {flexDirection: props.rtl ? 'row' : 'row-reverse'},
      ]}>
      <Canvas
        style={[
          styles.inner,
          props.canvaStyle,
          {backgroundColor: 'transparent'},
        ]}>
        {props.editableInput ? (
          <RoundedRect
            x={wp(2)}
            y={wp(2)}
            width={props.style.width - wp(4)}
            height={props.style.height - wp(4)}
            r={wp(3)}
            color={Types.COLORS.hexWhiteNeuBg}>
            <Blur blur={1} />
            {props.gradientArray && (
              <LinearGradient
                start={vec(256, 256)}
                end={vec(0, 0)}
                colors={props.gradientArray}
              />
            )}
            <Shadow
              dx={3}
              dy={3}
              blur={2}
              color={Types.COLORS.hexLightGrey2}
              inner
            />
            <Shadow
              dx={-3}
              dy={-3}
              blur={2}
              color={Types.COLORS.hexWhite2}
              inner
            />
          </RoundedRect>
        ) : (
          <RoundedRect
            x={wp(2)}
            y={wp(2)}
            width={props.style.width - wp(4)}
            height={props.style.height - wp(4)}
            r={wp(3)}
            color={Types.COLORS.hexWhiteNeuBg}>
            <Blur blur={1} />
            {props.gradientArray && (
              <LinearGradient
                start={vec(256, 256)}
                end={vec(0, 0)}
                colors={props.gradientArray}
              />
            )}
            <Shadow dx={3} dy={3} blur={2} color={Types.COLORS.hexLightGrey2} />
            <Shadow dx={-3} dy={-3} blur={2} color={Types.COLORS.hexWhite2} />
          </RoundedRect>
        )}
      </Canvas>
      {props.type == 'password' ? (
        <TouchableOpacity style={styles.eyeIconWrapperStyle} onPress={showPass}>
          <IconM
            // name={props.iconName}
            name={!passVisible ? 'eye-outline' : 'eye-off-outline'}
            size={props.iconSize}
            color={
              !passVisible
                ? Types.COLORS.hexLightGreen
                : Types.COLORS.hexLightGrey
            }
            style={[props.iconStyle, {alignSelf: 'center'}]}
          />
        </TouchableOpacity>
      ) : null}
      {props.hasInputBtn ? (
        <TouchableOpacity
          style={styles.inputBtnStyle}
          onPress={props.inputBtnPress}>
          <IconF
            name={'check'}
            size={wp(5)}
            color={Types.COLORS.hexWhite}
            style={{alignSelf: 'center'}}
          />
        </TouchableOpacity>
      ) : null}
      <TextInput
        autoComplete={props.autoComplete}
        secureTextEntry={passVisible}
        importantForAutofill={props.importantAuto}
        editable={props.editableInput}
        selectTextOnFocus={props.txtFocus}
        placeholderTextColor={props.placeholderTextColor}
        placeholder={props.placeholder}
        keyboardType={props.keyboardType}
        style={[
          {fontFamily: props.value ? Types.FONTS[lanDetector] : props.font},
          props.rtl ? styles.inputStyle : styles.enInputStyle,
          props.textInputStyle,
        ]}
        returnKeyType={props.returnKeyType}
        selectionColor={Types.COLORS.hexLightGrey}
        underlineColorAndroid="transparent"
        onChangeText={props.onChangeText}
        value={props.value}
      />
      <View style={[styles.iconWrapperStyle, props.iconWrapper]}>
        <IconF
          name={props.iconName}
          size={props.iconSize}
          color={props.iconColor}
          style={[props.iconStyle, {alignSelf: 'center'}]}
        />
      </View>
    </View>
  );
};
export {Input};

const styles = StyleSheet.create({
  innerWrapper: {
    backgroundColor: 'transparent',
    // backgroundColor: 'red',
    alignItems: 'center',
    justifyContent: 'center',
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
    width: wp(75),
    height: wp(15),
    borderRadius: wp(4),
    // overflow: 'hidden',
  },
  inner: {
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    // borderColor: Types.COLORS.hexSuperLightGray,
    // borderWidth: 0.5,
    width: wp(75),
    height: wp(15),
    borderRadius: wp(4),
    overflow: 'hidden',
  },
  container: {
    width: wp(75),
    height: wp(15),
    borderRadius: wp(4),
    // borderWidth: 1,
    // borderColor: Types.COLORS.hexLightGrey,
    backgroundColor: '#fff',
    // elevation: wp(1),
    alignItems: 'center',
    justifyContent: 'center',
  },
  enInputStyle: {
    position: 'absolute',
    width: wp(60),
    // flex: 1,
    height: wp(13),
    minHeight: wp(13),
    // backgroundColor: 'red',
    paddingLeft: wp(3),
    textAlign: 'left',
    fontSize: wp(4),
    alignSelf: 'center',
    alignItems: 'center',
    // fontWeight: 'bold',
  },
  inputStyle: {
    position: 'absolute',
    width: wp(60),
    // flex: 1,
    height: wp(13),
    minHeight: wp(13),
    paddingRight: wp(3),
    textAlign: 'right',
    fontSize: wp(4),
    alignSelf: 'center',
    alignItems: 'center',
  },
  inputBtnStyle: {
    position: 'absolute',
    width: wp(9),
    height: wp(9),
    justifyContent: 'center',
    alignItems: 'center',
    right: wp(64),
    backgroundColor: Types.COLORS.hexLightGreen,
    // marginHorizontal: wp(3),
    borderRadius: wp(7) / 2,
    elevation: wp(1),
  },
  iconWrapperStyle: {
    position: 'absolute',
    left: wp(72),
    justifyContent: 'center',
    height: wp(13),
    width: wp(10),
    alignItems: 'center',
    // backgroundColor: 'red',
  },
  eyeIconWrapperStyle: {
    // backgroundColor: 'red',
    position: 'absolute',
    right: wp(72),
    justifyContent: 'center',
    height: wp(13),
    width: wp(10),
    alignItems: 'center',
  },
});
