import React from 'react';
import {
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Image,
  View,
  StatusBar,
} from 'react-native';

import {BlurView} from '@react-native-community/blur';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {wp, isFontEn} from '../styles/CustomStyle';
import * as Types from '../../utils/Types';
import {Modalize} from 'react-native-modalize';
const Blur_Modalize = props => {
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
  const modalizeRef = React.useRef<Modalize>(null);
  React.useEffect(() => {
    onOpen();
  }, [visible]);
  const onOpen = () => {
    modalizeRef.current?.open();
  };

  return <Modalize ref={modalizeRef}>{content}</Modalize>;
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: wp(1),
  },
  circle: {
    position: 'absolute',
    top: -wp(10),
    width: wp(18),
    height: wp(18),
    elevation: wp(0.5),
    borderRadius: wp(18) / 2,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  innerCircle: {
    position: 'absolute',
    top: -wp(9),
    width: wp(16),
    height: wp(16),
    borderRadius: wp(16) / 2,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    // borderWidth: 0.7,
    // borderColor: Types.COLORS.hexDarkBlue,
  },
  img: {
    width: wp(5),
    height: wp(5),
    resizeMode: 'contain',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  modalView: {
    backgroundColor: '#fff',
    borderRadius: wp(10),
    width: wp(90),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export {Blur_Modalize};
