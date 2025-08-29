/* eslint-disable react/no-unstable-nested-components */

import React, {useEffect, useReducer, useMemo, useState, useRef} from 'react';
import {enableScreens} from 'react-native-screens';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  ScrollView,
  Image,
} from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import {NeuMorphButton} from '../Common/Button/NeuMorphButton';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import Login from '../MainPages/Login';
import SuspiciousDevice from '../MainPages/SuspiciousDevice';
import ConfirmOTP from '../MainPages/ConfirmOTP';
import Passphrase from '../MainPages/Passphrase';
import WelcomePage from '../MainPages/WelcomePage';
import EditProfile from '../MainPages/EditProfile';
import Home from '../MainPages/Main';
import Profile from '../MainPages/Profile';
import Notifications from '../MainPages/Notifications';
import Options from '../MainPages/Options';
import UserSettings from '../MainPages/UserSettings';
import Devices from '../MainPages/Devices';
import DeviceSettings from '../MainPages/DeviceSettings';
import Zones from '../MainPages/Zones';
import SelectProductType from '../MainPages/SelectProductType';
import SelectProductModel from '../MainPages/SelectProductModel';
import SearchingDevice from '../MainPages/SearchingDevice';
import SearchingAccessPoints from '../MainPages/SearchingAccessPoints';
import BluetoothFoundDevices from '../MainPages/BluetoothFoundDevices';
import SelectedDevice from '../MainPages/SelectedDevice';
import SelectedDeviceLocked from '../MainPages/SelectedDeviceLocked';
import CreateZone from '../MainPages/CreateZone';
import AddPhysicalRemote from '../MainPages/AddPhysicalRemote';
import SelectActionGroupType from '../MainPages/SelectActionGroupType';
import RelayTutorial from '../MainPages/RelayTutorial';
import RelayConnectionTutorials from '../MainPages/RelayConnectionTutorials';
import SetRelayMode from '../MainPages/SetRelayMode';
import RemoteButtonSelection from '../MainPages/RemoteButtonSelection';
import SetupRemoteActionGroup from '../MainPages/SetupRemoteActionGroup';
import AccessList from '../MainPages/AccessList';
import AddPeopleToAccessList from '../MainPages/AddPeopleToAccessList';
import SelectAccessTime from '../MainPages/SelectAccessTime';
import SetCustomSchedule from '../MainPages/SetCustomSchedule';
import ActiveSchedules from '../MainPages/ActiveSchedules';
import PendingRequestsList from '../MainPages/PendingRequestsList';
import CreateOrSelectZone from '../MainPages/CreateOrSelectZone';
import DeviceFirmwareUpdate from '../MainPages/DeviceFirmwareUpdate';
import ActionGroupSettings from '../MainPages/ActionGroupSettings';
import Logs from '../MainPages/Logs';
import ThirdParties from '../MainPages/ThirdParties';
import SmartLockActivation from '../MainPages/SmartLockActivation';
import CubeHoodActivation from '../MainPages/CubeHoodActivation';
import SmartLockSettings from '../MainPages/SmartLockSettings';
import NetActivationTutorial from '../MainPages/NetActivationTutorial';
import SelectAccessPoint from '../MainPages/SelectAccessPoint';
import WifiActivation from '../MainPages/WifiActivation';
import WifiStatus from '../MainPages/WifiStatus';
import ForgotPassword from '../MainPages/ForgotPassword';
import AvailableUpdates from '../MainPages/AvailableUpdates';
import AddInstaller from '../MainPages/AddInstaller';
import NotificationBadge from '../MainPages/NotificationBadge';
import SchedulingHood from '../MainPages/SchedulingHood';
import Support from '../MainPages/Support';
import SecurityLevel from '../MainPages/SecurityLevel';
import ProgressiveImage from '../MainPages/ImageLoader';
import * as Constants from '../utils/Constants';
import AuthContext from '../MainPages/AppContext';
import {connect} from 'react-redux';
import IconF from 'react-native-vector-icons/Feather';
import IconI from 'react-native-vector-icons/Ionicons';
import IconA from 'react-native-vector-icons/AntDesign';
import Types from '../utils/Types';
import {wp, hp} from '../Common/styles/CustomStyle';
import Toast from 'react-native-toast-message';
import {Filter_Modal} from '../Common';

enableScreens(true);
const toastConfig = {
  HoomSuccess: ({text1, props}) => (
    <View
      style={[
        styles.toastContainer,
        props.containerStyle,
        {
          flexDirection: props.rtl ? 'row-reverse' : 'row',
        },
      ]}>
      <IconA
        name={'checkcircle'}
        size={wp(5.5)}
        color={Types.COLORS.hexDarkGreen}
        style={{paddingHorizontal: wp(3)}}
      />
      <Text
        style={{
          fontFamily: Types.FONTS[props.font],
          fontSize: wp(3.5),
          flexWrap: 'wrap',
          flex: 1,
        }}>
        {text1}
      </Text>
    </View>
  ),
  HoomError: ({text1, props}) => (
    <View
      style={[
        styles.toastContainer,
        {
          flexDirection: props.rtl ? 'row-reverse' : 'row',
        },
      ]}>
      <IconA
        name={'closecircle'}
        size={wp(5.5)}
        color={Types.COLORS.hexRedBadge}
        style={{paddingHorizontal: wp(3)}}
      />
      <Text
        style={{
          fontFamily: Types.FONTS[props.font],
          fontSize: wp(3.5),
          flexWrap: 'wrap',
          flex: 1,
        }}>
        {text1}
      </Text>
    </View>
  ),
  HoomInfo: ({text1, props}) => (
    <View
      style={[
        styles.toastContainer,
        {
          flexDirection: props.rtl ? 'row-reverse' : 'row',
        },
      ]}>
      <IconA
        name={'infocirlce'}
        size={wp(5.5)}
        color={Types.COLORS.hexPurple}
        style={{paddingHorizontal: wp(3)}}
      />
      <Text
        style={{
          fontFamily: Types.FONTS[props.font],
          fontSize: wp(3.5),
          flexWrap: 'wrap',
          flex: 1,
        }}>
        {text1}
      </Text>
    </View>
  ),
};
const CustomTAbBarButton = ({children, onPress}) => (
  <TouchableOpacity
    activeOpacity={1}
    style={styles.customStyle}
    onPress={onPress}>
    <View style={styles.customView}>{children}</View>
  </TouchableOpacity>
);
const Tab = createBottomTabNavigator();
const Main = ({route, navigation}) => {
  // console.log('params route inside tab navigator:', route);
  // console.log('params route inside tab navigator:', navigation);
  // const {settings} = route.params;
  return (
    <Tab.Navigator
      initialRouteName={'Home'}
      backBehavior="initialRoute"
      screenOptions={{
        tabBarActiveTintColor: Types.COLORS.hexDarkGreen,
        tabBarInactiveTintColor: Types.COLORS.hexLightGrey,
        headerTitleAlign: 'center',
        tabBarShowLabel: false,
        headerStyle: {backgroundColor: Types.COLORS.hexWhiteNeuBg},
        tabBarStyle: {
          backgroundColor: Types.COLORS.hexWhiteNeuBg,
          position: 'absolute',
          width: wp(90),
          height: hp(10),
          bottom: 20,
          shadowColor: Types.COLORS.hexDarkGreen,
          left: 20,
          right: 20,
          borderRadius: wp(3),
        },
      }}>
      <Tab.Screen
        name="Profile"
        component={Profile}
        // initialParams={{settings: settings}}
        options={{
          headerShown: false,
          title: Constants.TXTS[route.params.language].profile,
          tabBarAccessibilityLabel: 'Profile',
          headerTitleStyle: {fontFamily: Types.FONTS[route.params.language]},
          tabBarLabelStyle: {fontFamily: Types.FONTS[route.params.language]},
          tabBarIcon: ({focused}) => (
            <IconF
              name="user"
              size={wp(7)}
              color={
                focused ? Types.COLORS.hexDarkGreen : Types.COLORS.hexLightGrey
              }
            />
          ),
        }}
      />
      <Tab.Screen
        name="SelectProductType"
        component={SelectProductType}
        options={({}) => ({
          headerTitle: '',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: Types.COLORS.hexWhiteNeuBg,
          },
          // headerTitleStyle: {
          //   fontFamily: Types.FONTS[route.params.language],
          //   fontSize: wp(3.8),
          // },
          headerLeft: () => (
            <NeuMorphButton
              onPress={() => navigation.goBack()}
              pressableView={true}
              isCircle={true}
              circleStyle={{
                cx: wp(8),
                cy: wp(8),
                r: wp(10) / 2,
                backgroundColor: Types.COLORS.hexWhiteNeuBg,
              }}
              svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
              iconStyle={{
                x: wp(4.5),
                y: wp(5),
                color: Types.COLORS.hexDarkGreen,
              }}
              innerStyle={{
                width: wp(15),
                height: wp(15),
                backgroundColor: Types.COLORS.hexNeuGray,
              }}>
              {/* <IconF
                name="chevron-left"
                size={wp(7)}
                color={Types.COLORS.hexDarkBlue}
                style={{paddingTop: wp(1)}}
              /> */}
            </NeuMorphButton>
          ),
          tabBarStyle: {display: 'none'},
          tabBarIcon: () => (
            <IconF
              name="plus-circle"
              size={wp(7)}
              color={Types.COLORS.hexLightGrey}
            />
            // </TouchableOpacity>
          ),
        })}
      />
      <Tab.Screen
        name="Home"
        component={Home}
        // initialParams={{settings: settings}}
        options={{
          headerShown: false,
          title: Constants.TXTS[route.params.language].atAGlance,
          tabBarLabelStyle: {fontFamily: Types.FONTS[route.params.language]},
          tabBarAccessibilityLabel: 'Home',
          // headerTitle: Constants.TXTS[route.params.language].atAGlance,
          headerTitleStyle: {fontFamily: Types.FONTS[route.params.language]},
          tabBarIcon: ({focused}) => (
            <Image
              source={Constants.IMAGES.backgrounds.hoomLogo}
              style={styles.homeImg}
              resizeMode={'contain'}
            />
          ),
          tabBarButton: props => <CustomTAbBarButton {...props} />,
        }}
      />
      <Tab.Screen
        name="Options"
        component={Options}
        // initialParams={{settings: settings}}
        options={{
          headerShown: false,
          // tabBarVisible: getTabBarVisible(route),
          title: Constants.TXTS[route.params.language].options,
          tabBarAccessibilityLabel: 'Options',
          tabBarLabelStyle: {fontFamily: Types.FONTS[route.params.language]},
          headerTitleStyle: {fontFamily: Types.FONTS[route.params.language]},
          tabBarIcon: ({focused}) => (
            <IconI
              name="options-outline"
              size={wp(7)}
              color={
                focused ? Types.COLORS.hexDarkGreen : Types.COLORS.hexLightGrey
              }
            />
          ),
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={Notifications}
        // initialParams={{settings: settings}}
        options={{
          headerShown: false,
          // tabBarVisible: getTabBarVisible(route),
          // tabBarBadge: '2',
          tabBarAccessibilityLabel: 'Notifications',
          title: Constants.TXTS[route.params.language].notifications,
          tabBarLabelStyle: {fontFamily: Types.FONTS[route.params.language]},
          headerTitleStyle: {fontFamily: Types.FONTS[route.params.language]},
          tabBarIcon: ({color}) => <NotificationBadge tintColor={color} />,
        }}
      />
    </Tab.Navigator>
  );
};
const Stack = createStackNavigator();
const AppNavigations = props => {
  const [infoModal, setInfoModal] = useState(false);
  const modalContent = useRef({header: '', txt1: '', txt2: ''});
  const modalSize = useRef(120);
  const [state, dispatch] = useReducer(
    (prevState, action) => {
      switch (action.type) {
        case 'Login':
          return {
            ...prevState,
            isLoading: action.isLoading,
            loginState: action.loginState,
          };
        case 'Main':
          return {
            ...prevState,
            isLoading: action.isLoading,
            loginState: action.loginState,
          };
        case 'SignOut':
          return {
            ...prevState,
            isLoading: true,
            loginState: false,
          };
      }
    },
    {
      isLoading: true,
      loginState: false,
    },
  );
  useEffect(() => {
    if (state.isLoading && !state.loginState) {
      // console.log('login state:', state.loginState);
      checkNetwork();
    }
  }, [state.isLoading, state.loginState]);

  const checkNetwork = () => {
    // console.log('props.loginState:', props.loginState);
    // console.log('state.loginState:', state.loginState);
    if (props.loginState) {
      dispatch({type: 'Main', isLoading: false, loginState: true});
    } else {
      dispatch({
        type: 'Login',
        isLoading: false,
        loginState: false,
      });
    }
  };

  const authContext = useMemo(
    () => ({
      Login: async data => {
        dispatch({
          type: 'Login',
          isLoading: false,
          loginState: false,
        });
      },
      SignOut: async () => {
        dispatch({type: 'SignOut', isLoading: true, loginState: false});
      },
      Main: async data => {
        dispatch({type: 'Main', isLoading: false, loginState: true});
      },
    }),
    [],
  );
  if (state.isLoading) {
    // console.log('show loading page');
    return (
      <ProgressiveImage
        style={styles.container}
        source={Constants.IMAGES.backgrounds.splashScreen}
      />
    );
  }
  const onNavigationReady = () => {
    // console.log('hide splash');
    SplashScreen.hide();
  };
  const infoLogModal = () => {
    return (
      <Filter_Modal
        visible={infoModal}
        onClcoseClick={() => {
          setInfoModal(false);
        }}
        onOutsideClickHandler={() => {
          setInfoModal(false);
        }}
        wrapperStyle={{height: modalSize.current}}
        content={
          <View style={styles.logInfoModalWrapper}>
            <View style={styles.closeWrapper}>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setInfoModal(false)}>
                <IconF
                  name={'x-circle'}
                  size={wp(7)}
                  color={Types.COLORS.hexRedBadge}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.logInfoHeaderWrapper}>
              <Text
                style={[
                  styles.infoHeaderTxt,
                  {fontFamily: Types.FONTS[props.language]},
                ]}>
                {modalContent.current.header}
              </Text>
            </View>
            <ScrollView contentContainerStyle={styles.scrollStyle}>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {modalContent.current.txt1}
              </Text>
              <Text
                style={[
                  styles.infoDescTxt,
                  {
                    fontFamily: Types.FONTS[props.language],
                    textAlign: props.language ? 'left' : 'right',
                  },
                ]}>
                {modalContent.current.txt2}
              </Text>
              {/* </View> */}
            </ScrollView>
          </View>
        }
      />
    );
  };
  return (
    <AuthContext.Provider value={authContext}>
      <NavigationContainer onReady={onNavigationReady}>
        <Stack.Navigator>
          {!state.loginState ? (
            <>
              <Stack.Screen
                name="Login"
                component={Login}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="SuspiciousDevice"
                component={SuspiciousDevice}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="ConfirmOTP"
                component={ConfirmOTP}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="EditProfile"
                component={EditProfile}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="Passphrase"
                component={Passphrase}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="ForgotPassword"
                component={ForgotPassword}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].newPassphrase1,
                  headerTitleAlign: 'center',
                  headerStyle: {backgroundColor: Types.COLORS.hexWhiteNeuBg},
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="WelcomePage"
                component={WelcomePage}
                options={{headerShown: false}}
              />
            </>
          ) : (
            <>
              <Stack.Screen
                name="Main"
                component={Main}
                options={{headerShown: false}}
                initialParams={{language: props.language, theme: props.theme}}
              />
              <Stack.Screen
                name="SuspiciousDevice"
                component={SuspiciousDevice}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="SelectProductModel"
                component={SelectProductModel}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].deviceModelHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SearchingDevice"
                component={SearchingDevice}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].search,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SearchingAccessPoints"
                component={SearchingAccessPoints}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].search,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="BluetoothFoundDevices"
                component={BluetoothFoundDevices}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].bluetoothFounded,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SelectedDevice"
                component={SelectedDevice}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].selectedDevice,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SelectedDeviceLocked"
                component={SelectedDeviceLocked}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].selectedDevice,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="CreateZone"
                component={CreateZone}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].addZone,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(2)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SelectActionGroupType"
                component={SelectActionGroupType}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].ActionGrpType,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SetRelayMode"
                component={SetRelayMode}
                options={({navigation, route}) => ({
                  headerTitle:
                    Constants.TXTS[props.language].setRelayModeHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="RelayTutorial"
                component={RelayTutorial}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].RelayTutorial,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="RelayConnectionTutorials"
                component={RelayConnectionTutorials}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].RelayTutorial,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="RemoteButtonSelection"
                component={RemoteButtonSelection}
                options={({navigation, route}) => ({
                  headerTitle:
                    Constants.TXTS[props.language].remoteSelectionHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SetupRemoteActionGroup"
                component={SetupRemoteActionGroup}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="AccessList"
                component={AccessList}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="AddPeopleToAccessList"
                component={AddPeopleToAccessList}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].addUser,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SelectAccessTime"
                component={SelectAccessTime}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="PendingRequestsList"
                component={PendingRequestsList}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].pendingUsers,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SetCustomSchedule"
                component={SetCustomSchedule}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].setupSchedule,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="UserSettings"
                component={UserSettings}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].userSettings,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="Devices"
                component={Devices}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].devices,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="DeviceSettings"
                component={DeviceSettings}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].deviceSettings,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="CreateOrSelectZone"
                component={CreateOrSelectZone}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].selectZone,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(2)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="Zones"
                component={Zones}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].zone,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(2)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="DeviceFirmwareUpdate"
                component={DeviceFirmwareUpdate}
                options={({navigation, route}) => ({
                  headerTitle:
                    Constants.TXTS[props.language].deviceFirmwareUpdate,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(4),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                  headerRight: () => (
                    <NeuMorphButton
                      onPress={() => {
                        modalSize.current = wp(80);
                        modalContent.current = {
                          ...modalContent.current,
                          header:
                            Constants.TXTS[props.language].deviceFirmwareUpdate,
                          txt1: Constants.TXTS[props.language]
                            .firmwareUpdateInfoDesc,
                          txt2: '',
                        };
                        setInfoModal(true);
                      }}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/info.svg')}
                      iconStyle={{
                        x: wp(5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="info"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1), paddingLeft: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="AddPhysicalRemote"
                component={AddPhysicalRemote}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="Logs"
                component={Logs}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].logPage,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(4),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="ActionGroupSettings"
                component={ActionGroupSettings}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].actionGrpSettings,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="ThirdParties"
                component={ThirdParties}
                options={({navigation, route}) => ({
                  headerTitle:
                    Constants.TXTS[props.language].ThirdPartiesHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                  headerRight: () => (
                    <NeuMorphButton
                      onPress={() => {
                        modalSize.current = wp(90);
                        modalContent.current = {
                          ...modalContent.current,
                          header:
                            Constants.TXTS[props.language].ThirdPartiesHeader,
                          txt1: Constants.TXTS[props.language].worksWithDesc1,
                          txt2: Constants.TXTS[props.language].worksWithDesc2,
                        };
                        setInfoModal(true);
                      }}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/info.svg')}
                      iconStyle={{
                        x: wp(5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="info"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1), paddingLeft: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SmartLockActivation"
                component={SmartLockActivation}
                options={({navigation, route}) => ({
                  headerTitle:
                    Constants.TXTS[props.language].smartLockActivation,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(2)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="CubeHoodActivation"
                component={CubeHoodActivation}
                options={({navigation, route}) => ({
                  headerTitle:
                    Constants.TXTS[props.language].cubeHoodAvtivation,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(2)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SmartLockSettings"
                component={SmartLockSettings}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].smartLockSettings,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(2)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SelectAccessPoint"
                component={SelectAccessPoint}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].wifiListHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(2)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="WifiStatus"
                component={WifiStatus}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].wifiStatusHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                  headerRight: () => (
                    <NeuMorphButton
                      onPress={() => {
                        modalSize.current = wp(140);
                        modalContent.current = {
                          ...modalContent.current,
                          header:
                            Constants.TXTS[props.language].wifiStatusHeader,
                          txt1: Constants.TXTS[props.language].wifiDesc1,
                          txt2: Constants.TXTS[props.language].wifiDesc2,
                        };
                        setInfoModal(true);
                      }}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/info.svg')}
                      iconStyle={{
                        x: wp(5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="info"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1), paddingLeft: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="AvailableUpdates"
                component={AvailableUpdates}
                options={({navigation, route}) => ({
                  headerTitle:
                    Constants.TXTS[props.language].availableUpdatesHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="AddInstaller"
                component={AddInstaller}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].assignInstaller,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                  headerRight: () => (
                    <NeuMorphButton
                      onPress={() => {
                        modalSize.current = wp(80);
                        modalContent.current = {
                          ...modalContent.current,
                          header:
                            Constants.TXTS[props.language].assignInstaller,
                          txt1: Constants.TXTS[props.language]
                            .assignisntallerDesc1,
                          txt2: '',
                        };
                        setInfoModal(true);
                      }}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/info.svg')}
                      iconStyle={{
                        x: wp(5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="info"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingLeft: wp(1), paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="NetActivationTutorial"
                component={NetActivationTutorial}
                options={{headerShown: false}}
              />
              <Stack.Screen
                name="WifiActivation"
                component={WifiActivation}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].activationCode,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => <View />,
                })}
              />
              <Stack.Screen
                name="ActiveSchedules"
                component={ActiveSchedules}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].activeSchedules,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => <View />,
                })}
              />
              <Stack.Screen
                name="SchedulingHood"
                component={SchedulingHood}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].schedulingMode,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => <View />,
                })}
              />
              <Stack.Screen
                name="Support"
                component={Support}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].supportHeader,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
              <Stack.Screen
                name="SecurityLevel"
                component={SecurityLevel}
                options={({navigation, route}) => ({
                  headerTitle: Constants.TXTS[props.language].securityLvl,
                  headerTitleAlign: 'center',
                  headerStyle: {
                    backgroundColor: Types.COLORS.hexWhiteNeuBg,
                  },
                  headerTitleStyle: {
                    fontFamily: Types.FONTS[props.language],
                    fontSize: wp(3.8),
                  },
                  headerLeft: () => (
                    <NeuMorphButton
                      onPress={() => navigation.pop(1)}
                      pressableView={true}
                      isCircle={true}
                      circleStyle={{
                        cx: wp(8),
                        cy: wp(8),
                        r: wp(10) / 2,
                        backgroundColor: Types.COLORS.hexWhiteNeuBg,
                      }}
                      svg={require('../../assets/images/Icons/feather/chevron-left.svg')}
                      iconStyle={{
                        x: wp(4.5),
                        y: wp(5),
                        color: Types.COLORS.hexDarkGreen,
                      }}
                      innerStyle={{
                        width: wp(15),
                        height: wp(15),
                        backgroundColor: Types.COLORS.hexNeuGray,
                      }}>
                      {/* <IconF
                        name="chevron-left"
                        size={wp(7)}
                        color={Types.COLORS.hexDarkBlue}
                        style={{paddingTop: wp(1)}}
                      /> */}
                    </NeuMorphButton>
                  ),
                })}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
      <Toast
        visibilityTime={3000}
        position={'top'}
        topOffset={wp(20)}
        config={toastConfig}
      />
      {infoLogModal()}
    </AuthContext.Provider>
  );
};
const styles = StyleSheet.create({
  closeBtn: {
    alignItems: 'center',
    height: wp(7),
    justifyContent: 'center',
    width: wp(7),
  },
  closeWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: '8%',
    justifyContent: 'flex-start',
    width: '95%',
    // backgroundColor: 'grey'
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-start',
    resizeMode: 'cover',
  },
  customStyle: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.transparent,
    justifyContent: 'center',
    top: wp(-8),
  },
  customView: {
    backgroundColor: Types.COLORS.hexDarkGreen,
    borderRadius: wp(18) / 2,
    elevation: wp(3),
    height: wp(18),
    shadowColor: Types.COLORS.hexDarkGreen,
    width: wp(18),
  },
  homeImg: {
    height: wp(9),
    width: wp(9),
  },
  infoDescTxt: {
    color: Types.COLORS.hexDarkBlue,
    fontFamily: Types.FONTS[0],
    fontSize: wp(3.5),
    maxWidth: wp(65),
  },
  infoHeaderTxt: {
    color: Types.COLORS.hexDarkGreen,
    fontFamily: Types.FONTS[0],
    fontSize: wp(4),
    textAlign: 'center',
  },
  logInfoHeaderWrapper: {
    alignItems: 'center',
    height: '10%',
    justifyContent: 'center',
    width: '95%',
    // backgroundColor: 'red'
  },
  logInfoModalWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: wp(3),
  },
  scrollStyle: {
    width: '100%',
  },
  toastContainer: {
    alignItems: 'center',
    backgroundColor: Types.COLORS.hexWhite2,
    borderRadius: wp(2),
    elevation: wp(1),
    height: wp(15),
    width: wp(90),
  },
});
const mapStateToProps = state => {
  const {loginState, language, theme} = state.UserSettingsReducer;
  return {
    loginState,
    language,
    theme,
  };
};
export default connect(mapStateToProps)(AppNavigations);
