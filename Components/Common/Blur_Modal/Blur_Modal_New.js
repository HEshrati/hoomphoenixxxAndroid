import React from 'react';
import {
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  StyleSheet,
  Image,
  View,
} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {BlurView} from '@react-native-community/blur';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {wp} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';

const Blur_Modal_New = props => {
  const {
    style,
    visible,
    onClcoseClick,
    contentStyle,
    content,
    modalViewStyle,
    onOutsideClickHandler,
    iconName,
    iconSize,
    iconColor,
    innerCircleStyle,
    imgUrl,
    imgStyle,
  } = props;
  return (
    <>
      <Modal
        swipeDirection={'left'}
        propagateSwipe
        useNativeDriver={true}
        // transparent={true}
        animationType="fade"
        visible={visible}>
        <GestureHandlerRootView style={{flex: 1}}>
          <BlurView style={styles.absolute} blurType="dark" blurRadius={1} />
          <TouchableOpacity
            activeOpacity={1}
            onPressOut={onOutsideClickHandler}
            style={styles.centeredView}>
            <View style={[styles.modalView, modalViewStyle]}>
              <View style={[contentStyle]}>
                <TouchableWithoutFeedback>
                  <View>
                    <View style={styles.circle}>
                      {imgUrl ? (
                        <Image style={[styles.img, imgStyle]} source={imgUrl} />
                      ) : null}
                      {iconName ? (
                        <Icon
                          name={iconName}
                          size={iconSize}
                          color={iconColor}
                        />
                      ) : null}
                    </View>
                    <View style={[styles.innerCircle, innerCircleStyle]} />
                    {content}
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </View>
          </TouchableOpacity>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  absolute: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  centeredView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: wp(1),
  },
  circle: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(18) / 2,
    elevation: wp(0.5),
    height: wp(18),
    justifyContent: 'center',
    position: 'absolute',
    top: -wp(10),
    width: wp(18),
  },
  img: {
    height: wp(5),
    resizeMode: 'contain',
    width: wp(5),
  },
  innerCircle: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: Types.COLORS.transparent,
    borderRadius: wp(16) / 2,
    height: wp(16),
    justifyContent: 'center',
    position: 'absolute',
    top: -wp(9),
    width: wp(16),
    // borderWidth: 0.7,
    // borderColor: Types.COLORS.hexDarkBlue,
  },
  modalView: {
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(10),
    elevation: 5,
    shadowColor: Types.COLORS.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    width: wp(90),
  },
});

export {Blur_Modal_New};
