import React from 'react';
import {
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {BlurView} from '@react-native-community/blur';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {wp, isFontEn} from '../styles/CustomStyle';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
const Blur_Modal = props => {
  const {
    style,
    visible,
    titr,
    titrBG,
    onClcoseClick,
    contentStyle,
    content,
    modalViewStyle,
    font,
    onOutsideClickHandler,
  } = props;
  return (
    <View style={[styles.centeredView1, props.style]}>
      <Modal animationType="fade" transparent={true} visible={props.visible}>
        <GestureHandlerRootView style={{flex: 1}}>
          <TouchableOpacity
            activeOpacity={1}
            onPressOut={onOutsideClickHandler}
            style={styles.centeredView}>
            <BlurView
              style={styles.absolute}
              blurType="light"
              blurAmount={10}
              blurRadius={1}
            />
            <View style={[styles.modalView, modalViewStyle]}>
              <View
                style={[styles.titrWraper, {backgroundColor: props.titrBG}]}>
                <Text
                  style={[
                    styles.titrstyle,
                    {fontFamily: font},
                    isFontEn(font) ? {position: 'relative', top: wp(1)} : null,
                  ]}>
                  {props.titr}
                </Text>
                <TouchableOpacity
                  style={styles.closeWrapper}
                  onPress={props.onClcoseClick}>
                  <Icon name="close" color="white" size={wp(8)} />
                </TouchableOpacity>
              </View>
              <View style={[{padding: wp(5)}, props.contentStyle]}>
                <TouchableWithoutFeedback>
                  {props.content}
                </TouchableWithoutFeedback>
              </View>
            </View>
          </TouchableOpacity>
        </GestureHandlerRootView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  centeredView1: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  titrWraper: {
    alignSelf: 'stretch',
    justifyContent: 'center',
    flexDirection: 'row',
    height: wp(10),
  },
  closeWrapper: {
    backgroundColor: '#00000038',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    left: 0,
    height: wp(10),
    width: wp(15),
  },
  titrstyle: {
    fontSize: wp(4),
    color: 'white',
    paddingVertical: wp(1),

    textAlign: 'center',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor:'red',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    // zIndex:11
  },
  modalView: {
    overflow: 'hidden',
    backgroundColor: 'white',
    borderRadius: wp(3),
    width: wp(80),
    // borderWidth:1,
    // borderColor:'black',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalViewDark: {
    backgroundColor: 'blue',
  },
});

export {Blur_Modal};
