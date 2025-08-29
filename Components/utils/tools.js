import React, {Component} from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as BlueTypes from './PhoenixTypes';
import * as ErrorConstants from './Constants';
// import NetInfo from '@react-native-community/netinfo';
import * as AsyncStorage from '@react-native-async-storage/async-storage';
// import {BleManager} from 'react-native-ble-plx';
// import Contacts from 'react-native-contacts';
// import * as geolib from 'geolib';
import * as Types from '../utils/Types';
import BluetoothStateManager from 'react-native-bluetooth-state-manager';
import {debug_text, NestedPrinter} from './BleLayers/BleUtils';
import EncryptedStorage from 'react-native-encrypted-storage';
let Spinner = require('react-native-spinkit');
let width = Dimensions.get('window').width;

String.prototype.hexEncode = function () {
  let hex, i;

  let result = '';
  for (i = 0; i < this.length; i++) {
    hex = this.charCodeAt(i).toString(16);
    result += ('000' + hex).slice(-4);
  }
  return result;
};

class LocalCache {
  static storeItem(key, item, callback = null) {
    // Logger.log('storing ' + key, item);
    AsyncStorage.setItem(key, item, error => {
      if (error) {
        // Logger.log('Error: ' + error);
      }
      if (callback) {
        callback();
      }
    });
  }

  static getItem(key, callback) {
    // Logger.log('retrieving ', key);
    AsyncStorage.getItem(key, (error, result) => {
      if (error !== null) {
        // Logger.log('error', error);
      }
      // Logger.log('fetched data: ');
      // new NestedPrinter().print(result);
      callback(result);
    }).catch(error => {
      // Logger.log('error', error);
    });
  }

  static deleteItem(key) {
    AsyncStorage.removeItem(key, success => {
      // Logger.log(success + ' deleted the storage ' + key);
    }).catch(error => {
      // Logger.log('error: ' + error);
    });
  }
}
class LocalSecureCache {
  static storeItemSecure = async (key, item) => {
    try {
      // console.log('retreive data', key, item);
      let stored = await EncryptedStorage.setItem(key, item);
      // console.log('response', stored);
      if (stored) return true;
    } catch (error) {
      // console.log('catch err', error);
      return false;
    }
  };

  static getItemSecure = async key => {
    try {
      const response = await EncryptedStorage.getItem(key);
      if (typeof response !== 'undefined') {
        return response;
      }
    } catch (error) {
      return false;
    }
  };

  static deleteItemSecure = async key => {
    try {
      let response = await EncryptedStorage.removeItem(key);
      if (response) return true;
    } catch (error) {
      return false;
    }
  };
}
class Queue {
  isEmpty = () => {
    return this.list.length === 0;
  };
  clear = () => {
    this.list = [];
  };
  pushBack = item => {
    this.list.push(item);
  };
  length = () => {
    return this.list.length;
  };
  push = item => {
    this.list.push(item);
  };
  popBack = () => {
    return this.list.pop();
  };
  pop = () => {
    return this.list.shift();
  };
  front = () => {
    return this.list[0];
  };
  pushFront = item => {
    this.list.unshift(item);
  };
  pushSecondFront = item => {
    if (this.length() > 0) {
      this.list.splice(1, 0, item);
    } else {
      this.pushBack(item);
    }
  };
  getItem = index => {
    if (index < this.list.length) {
      return this.list[index];
    } else {
      return null;
    }
  };

  constructor() {
    this.list = [];
  }
}

/* class NestedPrinter {
 *   addTabs = level => {
 *     for (let i = 0; i < level; ++i) {
 *       this.buffer += '=';
 *     }
 *   };
 *   addToBuffer = str => {
 *     str = str.toString();
 *     this.buffer += str;
 *   };
 *   flushBuffer = () => {
 *     console.log(this.buffer);
 *     this.buffer = '';
 *   };
 *   print = (object, level = 1) => {
 *     if (level > 5) return;
 *     console.log('++' + typeof object);
 *     if (
 *       typeof object === 'string' ||
 *       typeof object === 'boolean' ||
 *       typeof object === 'number' ||
 *       typeof object === 'undefined'
 *     ) {
 *       this.addTabs(level);
 *       this.addToBuffer(' ' + object);
 *       this.flushBuffer();
 *       return;
 *     }
 *     for (let key in object) {
 *       this.addTabs(level);
 *       this.addToBuffer(' [' + key + ']');
 *       this.flushBuffer();
 *       this.print(object[key], level + 1);
 *     }
 *   };
 *
 *   constructor() {
 *     this.buffer = '';
 *     console.log('~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~');
 *   }
 * } */

class Logger {
  static debugMode = false;
  // static isIterable = (obj) => {
  //     // checks for null and undefined
  //     if (obj === null) {
  //         return false;
  //     }
  //     return typeof obj[Symbol.iterator] === 'function';
  // };

  static log = (name, value = null) => {
    if (Logger.debugMode) {
      Logger.log(name);
      if (value !== null) {
        // new NestedPrinter().print({
        //   value: value,
        // });
      }
    }
  };
}

class PercentageLoading {
  setState = state => {
    this.state = state;
    this.desiredLevel = Math.round(((1.0 * state) / this.totalStates) * 100);
  };
  nextState = () => {
    this.setState(this.state + 1);
  };
  action = () => {
    if (this.desiredLevel !== this.level) {
      // Logger.log('level', this.level);
      this.level += this.deltaPercentage;
      this.that.setState({
        bat: this.level,
      });
      if (this.level >= 100 && this.reachGoalFunc !== null) {
        this.reachGoalFunc();
      }
    }
  };
  clear = () => {
    clearInterval(this.interval);
  };

  constructor(totalStates, that, func = null) {
    this.totalStates = totalStates;
    this.desiredLevel = 0;
    this.loadingInterval = 100;
    this.state = 0;
    this.level = 0;
    this.deltaPercentage = 1;
    this.that = that;
    this.reachGoalFunc = func;
    this.interval = setInterval(() => {
      this.action();
    }, this.loadingInterval);
  }
}

class Constants {
  static Hardware = {
    dor: {
      TotalCapacity: {
        Relay: 3,
        VirtualRemote: 24,
        PhysicalRemote: 55,
      },
    },
    hpk: {
      TotalCapacity: {
        Relay: 1,
        VirtualRemote: 24,
        PhysicalRemote: 55,
      },
    },
    grg: {
      TotalCapacity: {
        Relay: 1,
        VirtualRemote: 4,
        PhysicalRemote: 10,
      },
    },
  };

  static parkingStuffs = {
    currentButton: {
      1: 'دکمه اول',
      2: 'دکمه دوم',
      3: 'دکمه سوم',
      4: 'دکمه چهارم',
    },
    savedCurrentButton: {
      1: 'دکمه اول با موفقیت ذخیره شد',
      2: 'دکمه دوم با موفقیت ذخیره شد',
      3: 'دکمه سوم با موفقیت ذخیره شد',
      4: 'دکمه چهارم با موفقیت ذخیره شد',
    },
    enSavedCurrentButton: {
      1: 'The first button was saved successfully',
      2: 'The second button was saved successfully',
      3: 'The third button was saved successfully',
      4: 'The fourth button was saved successfully',
    },
    enCurrentButton: {
      1: 'First button',
      2: 'Second button',
      3: 'Third button',
      4: 'Fourth button',
    },
    waitingForCurBut: {
      1: 'منتظر دریافت دکمه اول ریموت',
      2: 'منتظر دریافت دکمه دوم ریموت',
      3: 'منتظر دریافت دکمه سوم ریموت',
      4: 'منتظر دریافت دکمه چهارم ریموت',
    },
    enWaitingForCurBut: {
      1: 'Waiting to receive first button',
      2: 'Waiting to receive second button',
      3: 'Waiting to receive third button',
      4: 'Waiting to receive fourth button',
    },
    notificationInterval: 60 * 1000,
    scanningInterval: 10 * 1000,
    automaticTimer: 120,
    minRSSI: -70,
    range: 10,
    areaWithin: 20,
    threshold: 10 / 100,
    setupWaitForRemoteTimeout: 20 * 1000,
    serverWaitTimeout: 10 * 1000,
    // remoteSelecting: require('../img/ParkingStuffs/remoteSelecting.png'),
    // enRemoteSelecting: require('../img/enImages/4.png'),
    months: {
      day1: 24,
      free: -1,
      month1: 1,
      month2: 2,
      month3: 3,
      month4: 4,
      month5: 5,
      month6: 6,
      month7: 7,
      month8: 8,
      month9: 9,
      month10: 10,
      month11: 11,
      month12: 12,
    },
    txtMonths: {
      day1: 'شارژ یک روز',
      free: 'شارژ نامحدود',
      month1: 'شارژ یک ماه',
      month2: 'شارژ دو ماه',
      month3: 'شارژ سه ماه',
      month4: 'شارژ چهار ماه',
      month5: 'شارژ پنج ماه',
      month6: 'شارژ شش ماه',
      month7: 'شارژ هفت ماه',
      month8: 'شارژ هشت ماه',
      month9: 'شارژ نه ماه',
      month10: 'شارژ ده ماه',
      month11: 'شارژ یازده ماه',
      month12: 'شارژ یک سال',
    },
  };
  static hoomIds = [
    'hoom-park',
    'hooprk',
    'hoom',
    'walk',
    'cuse',
    '3Rel',
    'lock',
    'roma',
    '1Rel',
  ];
  static theLegendCalledHoom = name => {
    let bl = false;
    for (let hoom of Constants.hoomIds) {
      // Logger.log('the kegend chieeeee' + hoom);
      bl |= name.includes(hoom);
    }
    return bl;
  };
  static shortLinks = {
    appTutorial: 'https://plink.ir/a8xvh',
    appShop: 'https://plink.ir/Zwp35',
    appSupport: 'https://plink.ir/feKCm',
    appFAQ: 'https://plink.ir/79qBq',
    appAboutUs: 'https://plink.ir/HBZQv',
    instagramLink: 'https://plink.ir/cNHDn',
    twitterLink: 'https://plink.ir/aXDnF',
  };
  static fetchListInfoInterval = 4000;
  static refreshRSSI = 1000;
  static postRequestTimeout = 20000;
  static bluetoothTimeout = 10000;
  static contactUs = 'http://bit.ly/2Yfq2pQ';
  static widget = 'http://b.link/widget';
  static serverPingInterval = 2000;
  static espIp = '192.168.0.148';
  static service = '00001523-0000-1000-8000-00805f9b34fb';
  static writeCharacteristic = '1524';
  static readCharacteristic = '1525';
  static bluetoothCopy = 'c';
  static bluetoothOpen = '1';
  static bluetoothClose = '2';
  static espSsid = {
    logger: 'HOOM_Logger',
    door: 'HOOM_Door',
  };
  static espPassword = {
    logger: 'hoomlab2017',
    door: 'hoomlab2017',
  };
  static checkNetworkInterval = 3000;
  static deviceStates = ['بسته است', 'باز است'];
  static notificationTexts = ['غیر فعال', 'فعال'];
  static weekDays = [
    'شنبه',
    'یکشنبه',
    'دوشنبه',
    'سه شنبه',
    'چهارشنبه',
    'پنج شنبه',
    'جمعه',
  ];
  static iconColors = [
    'rgb(188,137,14)',
    'rgb(126,167,179)',
    'rgb(123,224,142)',
    'rgb(0,143,80)',
    'rgb(48,192,34)',
    'rgb(37,105,234)',
    'rgb(253,119,28)',
    'rgb(106,159,130)',
    'rgb(185,45,130)',
    'rgb(39,72,134)',
    'rgb(29,92,18)',
    'rgb(45,171,184)',
    'rgb(200,133,232)',
    'rgb(25,204,67)',
    'rgb(161,23,72)',
    'rgb(237,186,191)',
    'rgb(97,99,149)',
    'rgb(154,19,180)',
    'rgb(160,116,127)',
    'rgb(12,200,146)',
    'rgb(235,245,18)',
    'rgb(51,143,0)',
    'rgb(45,112,174)',
    'rgb(134,58,97)',
    'rgb(95,157,128)',
    'rgb(193,11,92)',
    'rgb(228,230,160)',
    'rgb(166,42,156)',
    'rgb(131,251,251)',
    'rgb(113,233,99)',
    'rgb(0,123,135)',
    'rgb(168,105,23)',
    'rgb(10,72,90)',
    'rgb(205,64,68)',
    'rgb(182,230,157)',
    'rgb(160,130,0)',
    'rgb(10,87,5)',
    'rgb(175,190,189)',
  ];
  static defaults = {
    iconIdx: 5,
    color: '#616395',
    backgroundColor: '#ffffff',
    sensorStatus: 0,
    batteryLevel: 0,
    batteryStatus: 0,
    deviceName: 'هوم جدید',
    location: 'Home',
    logger: 'log',
    door: 'dor',
    garage: 'grg',
    HooparkPlus: 'hpk',
    Relay: 'dor',
    roma: 'rom',
    email: 'no-email@smarthoom.com',
    name: 'Hoom User',
  };

  static texts = {
    notification: {
      accept: 'بله',
      reject: 'خیر',
      bigText: name => {
        return name + ' رو می‌خوای باز کنی؟';
      },
      title: 'Hoom',
      makeMessage: name => {
        return name + ' باز شود؟ ';
      },
    },
    noData: 'داده‌ای یافت نشد',
    garage: {
      PK2Close: 'لطفاً دکمه‌ی بسته‌ی ریموت را فشار دهید',
    },
    notificationMode: 'فعالسازی حالت نوتیفیکیشن',
    enNotificationMode: 'Notification Mode',
    automaticMode: 'فعالسازی حالت اتوماتیک',
    enAutomaticMode: 'Automatic Mode',
    persianLanguage: 'فارسی',
    englishLanguage: 'English',
    normalMode: 'فعالسازی حالت معمولی',
    enNormalMode: 'Regular Mode',
    buyNowText: 'همین حالا خرید کنید',
    off: 'کد تخفیف:',
    offCode: 'asasdsfdgdfg',
    remainingTimeText: 'اعتبار باقیمانده شما',
    page1: 'راهنما',
    parkingDoor1:
      'با فعالسازی این حالت در صورت نزدیک شدن درب بصورت خودکار باز میشود',
    parkingDoor2:
      'در مکانی که می خواهید از این به بعد درب باز شود دکمه را فشار دهید',
    turnOnOff: 'فعالسازی حالت اتوماتیک',
    logOutConfirm: 'آیا می‌خواهید از حساب کاربری خود خارج شوید؟',
    confirmCheck: 'تغییرات انجام شد',
    confirmChanges: 'تایید',
    deletePerson: 'حذف دستگاه',
    addNewDevice: 'اضافه کردن\nدستگاه جدید',
    atAGlance: 'در یک نـــــــگاه',
    returnPage: 'بازگشت',
    deletePage: 'حذف دستگاه',
    addPerson: 'افزودن کاربر',
    editHeader: 'ویرایش',
    confirmModalText: 'آیا دستگاه خود را می‌خواهید پاک کنید؟',
    addCardReq: 'لطفا کارت خود را روی در قرار دهید',
    errorText: 'دستگاهی در محدوده شما نیست',
    turnOnAutomaticMode: 'حالت اتوماتیک روشن است',
    turnOffAutomaticMode: 'حالت اتوماتیک خاموش است',
    chargeWallet: 'شارژ حساب',
    chargeWalletModal: 'شماره تلفن خود را وارد کنید',
    usersList: 'لیست کاربران',
    oneDay: 'شارژ یک روزه (رایگان)',
    oneMonth: 'شارژ یک ماهه (۳۰۰۰۰ ریالی)',
    oneYear: 'شارژ یک ساله (۵۰۰۰۰ ریالی)',
    successAddDevice: 'دستگاه با موفقیت اضافه شد',
    parkingSettings: 'تنظیمات',
  };
}

class Validation {
  static passwordCheck = password => {
    return password !== '';
  };
}

class StopWatch {
  start = () => {
    this.timer = new Date().getTime();
  };

  getTime = () => {
    return new Date().getTime() - this.timer;
  };

  timeStamp = () => {
    // Logger.log('time elapsed: ' + this.getTime());
  };

  constructor() {
    this.timer = new Date().getTime();
  }
}
class usefulStuffChecker {
  // constructor() {
  //   this.manager = new BleManager();
  // }

  // checkNetworkState = (callback = null) => {
  //   //TODO: add again
  //   // NetInfo.isConnected.fetch().then(isConnected => {
  //   //   // Logger.log('fertch kardiiii: ' + isConnected);
  //   //   return callback(isConnected);
  //   // });
  // };

  enableBluetoothAutomatically = (callback = null) => {
    BluetoothStateManager.enable()
      .then(result => {
        // console.log('result in enable ble:', result);
        return callback(true);
      })
      .catch(() => {
        return callback(false);
      });
    // console.log('inside enable');
    // this.manager
    //   .enable()
    //   .then(res => {
    //     // console.log('enable res:', res);
    //     // Logger.log('the bluetooth is already enabled' + JSON.stringify(res));
    //     return callback(true);
    //   })
    //   .catch(error => {
    //     // console.log('enable err:', error);
    //     // Logger.log('the user refuse to enable bluetooth' + JSON.stringify(error));
    //     return callback(false);
    //   });
  };

  checkBluetoothState = (callback = null) => {
    BluetoothStateManager.getState().then(bluetoothState => {
      if (bluetoothState === 'PoweredOn') {
        return callback(true);
      } else {
        BluetoothStateManager.enable()
          .then(result => {
            // console.log('result in enable ble:', result);
            return callback(true);
          })
          .catch(err => {
            // console.log('err in enable blue:', err);
            return callback(false);
          });
      }
    });
    // const subscription = this.manager.onStateChange(state => {
    //   // console.log('ble state:', state);
    //   if (state === 'PoweredOn') {
    //     subscription.remove();
    //     return callback(true);
    //   } else {
    //     // return callback(false);
    //     this.enableBluetoothAutomatically(res => {
    //       // console.log('res from enable ble:', res);
    //       if (res) {
    //         subscription.remove();
    //         // console.log('ok shod enable');
    //         setTimeout(() => {
    //           return callback(res);
    //         }, 500);
    //       } else {
    //         subscription.remove();
    //         // console.log('ok naaaaashod enable');
    //         return callback(res);
    //       }
    //     });
    //   }
    // }, true);
  };
}

class Timer {
  hasElement = name => {
    for (let x in this.timeouts) {
      let temp = this.timeouts[x];
      if (temp.name === name) {
        return x;
      }
    }
    return -1;
  };

  isAvailable = name => {
    let idx = this.hasElement(name);
    return !(idx !== -1 && !this.timeouts[idx].available);
  };

  clearAll = () => {
    for (let timeout of this.timeouts) {
      if (timeout.timer) {
        clearTimeout(timeout.timer);
      }
    }
  };

  removeAll = () => {
    this.clearAll();
    //this.timeouts = [];
  };

  makeAvailable = name => {
    let idx = this.hasElement(name);
    // Logger.log('idx', idx);
    if (idx !== -1) {
      this.timeouts[idx].available = true;
      this.timeouts[idx].callback();
      if (this.timeouts[idx].timer) {
        clearTimeout(this.timeouts[idx].timer);
      }
    } else {
      // Logger.log('nothing to be available' + ' name', name);
    }
  };

  setCallback = (name, callback) => {
    let idx = this.hasElement(name);
    if (idx !== -1) {
      // we have it!
      this.timeouts[idx].callback = callback;
    } else {
      // we don't have it!
      this.timeouts.push({
        name: name,
        available: true,
        timer: null,
        callback: callback,
      });
    }
  };

  unavailable = (name, seconds) => {
    // Logger.log('maaaaaaaaaa haaaaaaannnnnnnnooozzzz toooo timeeerrriiiimmmm');
    let idx = this.hasElement(name);
    // Logger.log('idx', idx);
    if (idx !== -1) {
      clearTimeout(this.timeouts[idx].timer);
      this.timeouts[idx].available = false;
      if (this.timeouts[idx].timer) {
        clearTimeout(this.timeouts[idx].timer);
      }
      this.timeouts[idx].timer = setTimeout(
        () => this.makeAvailable(name),
        seconds * 1000,
      );
    } else {
      this.timeouts.push({
        name: name,
        available: false,
        timer: '',
        callback: () => {},
      });
      idx = this.hasElement(name);
      // Logger.log('+idx', idx);
      this.timeouts[idx].timer = setTimeout(
        () => this.makeAvailable(name),
        seconds * 1000,
      );
    }
  };

  constructor() {
    this.timeouts = [];
  }
}

// class UsefulBlueStuff {
//
//     static pair = (id,callback = null) => {
//         BleManagernew.createBond(id)
//             .then((res) => {
//                 Logger.log('createBond success or there is already an existing one' + JSON.stringify(res));
//                 callback();
//             })
//             .catch(() => {
//                 Logger.log('fail to bond');
//                 callback();
//             })
//     };
//
//     static pairKiller = (killemAll, callback = null) => {
//         BleManagernew.getBondedPeripherals([])
//             .then((bondedPeripheralsArray) => {
//                 let lastId = -1;
//                 for (let idx in bondedPeripheralsArray) if (Constants.theLegendCalledHoom(bondedPeripheralsArray[idx].name)) lastId = idx;
//                 // Each peripheral in returned array will have id and name properties
//                 Logger.log('Bonded peripherals: ' + JSON.stringify(bondedPeripheralsArray));
//                 if(bondedPeripheralsArray.length > 0) {
//                     for(let key in bondedPeripheralsArray){
//                         Logger.log('in the for bonded name: ' + bondedPeripheralsArray[key].name);
//                         Logger.log('in the for bonded id: ' + bondedPeripheralsArray[key].id);
//                         if(killemAll.includes(':')) {
//                             Logger.log('pair shode boodi haaa????');
//                             Logger.log('killlem all chie????' + killemAll);
//                             if(killemAll === bondedPeripheralsArray[key].id) {
//                                 Logger.log('ooomadi to killem all?');
//                                 PromiseTimeout.postTimeout(2000, BleManagernew.removeBond(bondedPeripheralsArray[key].id), "remove bound")
//                                     .then(res => {
//                                         Logger.log('removeBond success: ' + res);
//                                         if (callback) callback();
//                                     })
//                                     .catch(err => {
//                                         Logger.log('fail to remove the bond: ' + err);
//                                         if (callback) callback();
//                                     });
//                             }
//                         } else {
//                             if(Constants.theLegendCalledHoom(bondedPeripheralsArray[key].name)) {
//                                 Logger.log('pair shode boodi haaa????');
//
//                                 PromiseTimeout.postTimeout(2000, BleManagernew.removeBond(bondedPeripheralsArray[key].id), "remove bound")
//                                     .then(res => {
//                                         Logger.log('removeBond success: ' + res);
//                                         if (callback && lastId === key) callback();
//                                     })
//                                     .catch(err => {
//                                         Logger.log('fail to remove the bond: ' + err);
//                                         if (callback && lastId === key) callback();
//                                     });
//                             }
//                         }
//                     }
//                 } else {
//                     Logger.log('toooooye else ');
//                     if(callback) callback();
//                 }
//             })
//             .catch((err) =>{
//                 Logger.log('error in$' + err);
//             });
//     };
// }

class TimeAndDate {
  // 2017:09:02 15:06:01
  static reformatInputTime = currentTime => {
    currentTime += ' ';
    let array = [];
    let bef = '';
    for (let i = 0; i < currentTime.length; ++i) {
      let ch = currentTime.charAt(i);
      if (ch === ':' || ch === ' ' || ch === '-') {
        if (bef !== '') {
          array.push(bef);
        }
        bef = '';
      } else if (ch <= '9' && ch >= '0') {
        bef += ch;
      }
    }
    for (let i = 0; i < array.length; ++i) {
      // Logger.log(' ----- --- -----', array[i]);
      array[i] = parseInt(array[i]);
    }
    let date = new Date(array[0], array[1] - 1, array[2]);
    date.setHours(array[3], array[4], array[5]);
    // Logger.log('reformatted time', date.toLocaleString());
    // Logger.log('reformatted time', date.toISOString());
    // Logger.log('reformatted time', date.toTimeString());
    // Logger.log('reformatted time', date.toDateString());
    return date;
  };

  static reformatOutputTime = time => {
    let outputTime =
      StringFormatter.leadingZeroes(time.getFullYear(), 4) +
      ':' +
      StringFormatter.leadingZeroes(time.getMonth() + 1, 2) +
      ':' +
      StringFormatter.leadingZeroes(time.getDate(), 2) +
      ' ' +
      StringFormatter.leadingZeroes(time.getHours(), 2) +
      ':' +
      StringFormatter.leadingZeroes(time.getMinutes(), 2) +
      ':' +
      StringFormatter.leadingZeroes(time.getSeconds(), 2);
    // Logger.log('outputTime', outputTime);
    return outputTime;
  };

  static getTranslatedTime = (currentTime, days) => {
    // Logger.log('current time', currentTime);

    let date = new Date(currentTime);
    date.setDate(date.getDate() - days);
    return date;
  };

  static getTimeDifference = (time1, time2) => {
    let diff = time2.getTime() - time1.getTime();
    diff = Math.floor(diff / 1000);
    let seconds = diff % 60;
    diff -= seconds;
    diff /= 60;
    let minutes = diff % 60;
    diff -= minutes;
    let hours = diff / 60;
    return {
      hours: hours,
      minutes: minutes,
      seconds: seconds,
    };
  };

  static checkExpirationTime = device => {
    if (device.getSuperUser()) {
      return true;
    }
    let expirationTime = device.getExpTime();
    let temp = new Date(expirationTime);
    temp = Math.floor((temp.getTime() - new Date().getTime()) / 1000 / 60);
    // Logger.log('temp in list:' + temp);
    if (temp <= 0) {
      // Logger.log('expired');
      return false;
    }
    return true;
  };
}

class convertToInteger {
  static turnToInteger = str => {
    let ret = 0;
    for (let i = 0; i < str.length; ++i) {
      ret = ret * 2 + parseInt(str.charAt(i) - '0');
      // Logger.log(ret);
      // Logger.log(str.charAt(i));
    }
    return ret;
  };
}

class IntegerToCharacter {
  static intToByte = int => {
    let one = (int & 0xff000000) >> 24;
    let chr1 = String.fromCharCode(one);
    let two = (int & 0x00ff0000) >> 16;
    let chr2 = String.fromCharCode(two);
    let three = (int & 0x0000ff00) >> 8;
    let chr3 = String.fromCharCode(three);
    let four = int & 0x000000ff;
    let chr4 = String.fromCharCode(four);
    // Logger.log(one + ' ' + two + ' ' + three + ' ' + four);
    let complete = String(chr1) + chr2 + chr3 + chr4;
    return complete;
  };
}

class StringRandomGenerator {
  static alphaNumericalRandomGenerator = count => {
    let text = '';
    let possible =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    for (let i = 0; i < count; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }

    // Logger.log('random:' + text);
    return text;
  };
}

class MacIdFormatter {
  static returnMacFormat = peripheral => {
    let id = '';
    let counter = 0;
    for (let i = 0; i < peripheral.length; ++i) {
      counter += 1;
      id += peripheral.charAt(i);
      if (counter % 2 === 0 && i <= 10) {
        id += ':';
      }
    }
    return id;
  };

  static MacToString = peripheral => {
    let peripheralId = '';
    for (let i = 0; i <= peripheral.length; ++i) {
      if (peripheral.charAt(i) !== ':') {
        peripheralId += peripheral.charAt(i);
      }
    }
    return peripheralId;
  };
}

class asciiToStringHex {
  static asciiFormater = ascii => {
    let string = '';
    for (let n = 0, l = ascii.length; n < l; n++) {
      let hex = Number(ascii.charCodeAt(n)).toString(16);
      string += hex;
    }
    return string;
  };
}

class StringFormatter {
  static leadingZeroes = (n, totalDigits) => {
    let ret = n.toString();
    let len = ret.length;
    for (let i = 0; i < totalDigits - len; ++i) {
      ret = '0' + ret;
    }
    return ret;
  };

  static rgbToHex = rgb => {
    let temp = rgb.split('(')[1].split(')')[0];
    temp = temp.split(',');
    return (
      '#' +
      temp
        .map(function (color) {
          color = parseInt(color).toString(16);
          if (color.length === 1) {
            color = '0' + color;
          }
          return color;
        })
        .join('')
    ).substring(0, 7);
  };

  static getDeviceIdKey = name => {
    return {
      keyId: name.split(/(.*)[\+\-]+(.*)/)[2],
      deviceId: name.split(/(.*)[\+\-]+(.*)/)[1],
    };
  };
}

class LoadingModule extends Component {
  makeVisible = () => {
    this.setState({
      modalVisible: true,
    });
  };
  makeInvisible = () => {
    this.setState({
      modalVisible: false,
    });
  };

  constructor(props) {
    super(props);
    this.state = {
      modalVisible: props.initState,
      text: props.text ? props.text : null,
    };
    this.language = props.language ? props.language : 'fa';
    this.position = props.position ? props.position : 'absolute';
    this.type = props.type ? props.type : 'ThreeBounce';
  }

  UNSAFE_componentWillReceiveProps(props) {
    this.setState({text: props.text});
  }

  render() {
    if (this.state.text !== null) {
      return (
        <Modal
          visible={this.state.modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            this.setState({modalVisible: false});
          }}>
          <View
            style={{
              position: this.position,
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
            }}>
            {this.language === 'fa' ? (
              <View
                style={{
                  // backgroundColor: 'rgba(65, 65, 65, 0.9)',
                  backgroundColor: Types.COLORS.hexDarkGreen,
                  borderRadius: 5,
                  height: 70,
                  width: '70%',
                  // justifyContent: 'space-between',
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  paddingHorizontal: 15,
                  // paddingVertical: 15,
                }}>
                <Spinner
                  style={{margin: 10}}
                  isVisible={true}
                  size={40}
                  type={this.type}
                  color={'#fff'}
                />
                <Text
                  style={{
                    fontFamily: 'IRANSans1',
                    color: '#fff',
                    fontSize: width * 0.05,
                    textAlign: 'center',
                    marginHorizontal: 5,
                  }}>
                  {this.state.text}
                </Text>
              </View>
            ) : (
              <View
                style={{
                  // backgroundColor: 'rgba(65, 65, 65, 0.9)',
                  backgroundColor: Types.COLORS.hexDarkGreen,
                  borderRadius: 5,
                  height: 70,
                  width: '70%',
                  // justifyContent: 'space-between',
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  paddingHorizontal: 15,
                  // paddingVertical: 15,
                }}>
                <Text
                  style={{
                    fontFamily: 'IRANSans1',
                    color: '#fff',
                    fontSize: width * 0.05,
                    textAlign: 'center',
                    marginHorizontal: 5,
                  }}>
                  {this.state.text}
                </Text>
                <Spinner
                  style={{margin: 10}}
                  isVisible={true}
                  size={40}
                  type={this.type}
                  color={'#fff'}
                />
              </View>
            )}
          </View>
        </Modal>
      );
    } else {
      return (
        <Modal
          visible={this.state.modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            this.setState({modalVisible: false});
          }}>
          <View
            style={{
              position: this.position,
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              justifyContent: 'center',
              alignItems: 'center',
              // flexDirection: 'row',
            }}>
            <View
              style={{
                backgroundColor: Types.COLORS.hexDarkGreen,
                borderRadius: 5,
                height: 70,
                width: '70%',
                justifyContent: 'center',
                alignItems: 'center',
                // paddingHorizontal: 15,
                // paddingVertical: 15,
              }}>
              <Spinner
                // style={{margin: 10}}
                isVisible={true}
                size={40}
                type={this.type}
                color={'#fff'}
              />
            </View>
          </View>
        </Modal>
      );
    }
  }
}

class MathematicsStuff {
  static EPS = 1e-9;

  static deg2rad = angle => {
    angle += 360;
    if (angle > 360 - MathematicsStuff.EPS) {
      angle -= 360;
    }
    return (angle * Math.PI) / 180;
  };

  // static calcDistance = (lat1, lon1, lat2, lon2) => {
  //   return geolib.getDistance(
  //     {
  //       latitude: lat1,
  //       longitude: lon1,
  //     },
  //     {
  //       latitude: lat2,
  //       longitude: lon2,
  //     },
  //   );
  // };
}

class ConfirmModule extends Component {
  makeVisible = (timeout = null) => {
    this.setState({modalVisible: true});
    if (timeout !== null) {
      setTimeout(() => {
        this.makeInvisible();
      }, timeout);
    }
  };

  makeInvisible = () => {
    this.setState({modalVisible: false});
  };

  constructor(props) {
    super(props);
    this.state = {
      modalVisible: false,
      text: props.text ? props.text : null,
      language: props.languageType,
    };
    this.force = props.force;
    this.type = props.type ? props.type : 'CONFIRM';
    this.styles = {
      icon: {
        // marginTop: 10,
        width: 30,
        height: 30,
      },
      text: {
        fontFamily: 'IRANSans1',
        fontSize: this.state.language === 'fa' ? width * 0.05 : width * 0.04,
        // marginTop: 5,
        alignSelf: 'center',
        alignItems: 'center',
        textAlign: 'center',
        // marginBottom: 15,
        // paddingHorizontal: 10
      },
    };
  }
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.languageType !== this.props.languageType) {
      this.setState({
        language: nextProps.languageType,
      });
    }
    if (nextProps.text !== this.props.text) {
      this.setState({
        text: nextProps.text,
      });
    }
  }
  // static getDerivedStateFromProps(nextProps, prevState) {
  //     if(nextProps.text !== prevState.text) {
  //         return { text:nextProps.text};
  //     }
  //     if(nextProps.type !== prevState.type) {
  //         return { type:nextProps.type};
  //     }
  //     if(nextProps.languageType !== prevState.languageType) {
  //         return { languageType:nextProps.languageType};
  //     }
  // }

  render() {
    if (this.type === 'CONFIRM') {
      if (this.state.text === null) {
        return (
          <Modal
            visible={this.state.modalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => {
              this.setState({modalVisible: false});
            }}>
            <View
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'row',
              }}>
              <View
                style={{
                  backgroundColor: Types.COLORS.hexDarkGreen,
                  borderRadius: 5,
                  height: 70,
                  width: '70%',
                  justifyContent: 'center',
                  alignItems: 'center',
                  // borderColor: '#212121',
                  // borderWidth: 0.5,
                }}>
                {/* <Image
                  source={require('../img/checked.png')}
                  style={[this.styles.icon, {tintColor: '#fff'}]}
                /> */}
              </View>
            </View>
          </Modal>
        );
      } else {
        return (
          <Modal
            visible={this.state.modalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => {
              this.setState({modalVisible: false});
            }}>
            <View
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              {this.state.language === 'fa' ? (
                <View
                  style={{
                    backgroundColor: Types.COLORS.hexDarkGreen,
                    borderRadius: 5,
                    width: this.state.language === 'fa' ? '70%' : '85%',
                    height: this.state.language === 'fa' ? 70 : 80,
                    justifyContent: 'space-around',
                    alignItems: 'center',
                    flexDirection: 'row',
                  }}>
                  {/* <Image
                    source={require('../img/checked.png')}
                    resizeMode={'center'}
                    style={[this.styles.icon, {tintColor: '#fff'}]}
                  /> */}
                  <Text
                    style={[
                      {
                        color: '#fff',
                      },
                      this.styles.text,
                    ]}>
                    {this.state.text}
                  </Text>
                </View>
              ) : (
                <View
                  style={{
                    backgroundColor: Types.COLORS.hexDarkGreen,
                    borderRadius: 5,
                    width: this.state.language === 'fa' ? '70%' : '85%',
                    height: this.state.language === 'fa' ? 70 : 80,
                    justifyContent: 'space-around',
                    alignItems: 'center',
                    flexDirection: 'row',
                  }}>
                  <Text
                    style={[
                      {
                        color: '#fff',
                      },
                      this.styles.text,
                    ]}>
                    {this.state.text}
                  </Text>
                  {/* <Image
                    source={require('../img/checked.png')}
                    resizeMode={'center'}
                    style={[this.styles.icon, {tintColor: '#fff'}]}
                  /> */}
                </View>
              )}
            </View>
          </Modal>
        );
      }
    } else if (this.type === 'ALERT') {
      return (
        <Modal
          visible={this.state.modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            this.setState({modalVisible: false});
          }}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
            }}>
            <View
              style={{
                backgroundColor: Types.COLORS.hexRed,
                borderRadius: 10,
                width: '70%',
                height: 70,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              {/*<Image source={require('../img/exclamation.png')}*/}
              {/*style={[this.styles.icon,{tintColor: 'rgba(255,174,25,.9)'}]}/>*/}
              <Text
                style={[
                  {
                    color: '#fff',
                  },
                  this.styles.text,
                ]}>
                {this.state.text}
              </Text>
            </View>
          </View>
        </Modal>
      );
    } else if (this.type === 'WARNING') {
      return (
        <Modal
          visible={this.state.modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            this.setState({modalVisible: false});
          }}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
            }}>
            <View
              style={{
                backgroundColor: Types.COLORS.hexYellow,
                borderRadius: 10,
                width: '70%',
                height: 70,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              {/*<Image source={require('../img/exclamation.png')}*/}
              {/*style={[this.styles.icon,{tintColor: 'rgba(255,174,25,.9)'}]}/>*/}
              <Text
                style={[
                  {
                    color: Types.COLORS.hexDarkBlue,
                  },
                  this.styles.text,
                ]}>
                {this.state.text}
              </Text>
            </View>
          </View>
        </Modal>
      );
    } else if (this.type === 'UPDATE') {
      return (
        <Modal
          visible={this.state.modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            this.setState({modalVisible: false});
          }}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
            }}>
            <View
              style={{
                backgroundColor: Types.COLORS.hexYellow,
                width: '70%',
                height: 70,
                justifyContent: 'space-around',
                alignItems: 'center',
              }}>
              {/* <Image
                source={require('../img/exclamation.png')}
                style={[
                  this.styles.icon,
                  {tintColor: Types.COLORS.hexDarkBlue},
                ]}
              /> */}
              <Text
                style={[
                  {
                    color: Types.COLORS.hexDarkBlue,
                  },
                  this.styles.text,
                ]}>
                {this.state.text}
              </Text>
              <View
                style={{
                  height: 50,
                  width: '80%',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <TouchableOpacity
                  onPress={() => {
                    this.setState({modalVisible: false});
                  }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    <Text
                      style={{
                        color: 'black',
                        textAlign: 'center',
                        fontFamily: 'IRANSans1',
                        fontSize: 20,
                      }}>
                      باشه
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      );
    }
  }
}

class DoTheJob {
  constructor(obj) {
    let {
      conditionCheck = null,
      job = null,
      onDone = null,
      timeInterval = 100,
      timeout = 4500,
    } = obj;
    this.conditionCheck = conditionCheck
      ? conditionCheck
      : () => {
          return true;
        };
    this.job = job ? job : () => {};
    this.callback = onDone
      ? onDone
      : () => {
          // Logger.log('Task have been completed');
        };
    this.timeInterval = timeInterval; // ms
    this.timer = null;
    this.inFunc = false;
    this.done = false;
    this.timeout = timeout;
  }

  setCondition = condition => {
    this.conditionCheck = condition;
  };

  setJob = job => {
    this.job = job;
  };

  _funcJob = () => {
    if (this.inFunc || this.done) {
      return;
    }
    this.inFunc = true;
    if (this.conditionCheck()) {
      this.job();
      this.callback();
      this.stopTask();
    }
    this.inFunc = false;
  };

  startTask = () => {
    if (this.timer) {
      clearInterval(this.timer);
    }
    this.done = false;
    this.timeoutTimer = setTimeout(() => {
      clearTimeout(this.timeoutTimer);
      if (this.done) {
        return;
      }
      this.stopTask();
      // Logger.log("can't complete the task");
    }, this.timeout);

    this.timer = setInterval(this._funcJob, this.timeInterval);
    this._funcJob();
  };

  stopTask = () => {
    clearTimeout(this.timeoutTimer);
    clearInterval(this.timer);
    this.inFunc = false;
    this.done = true;
  };
}

class ArgumentParser {
  constructor(args) {
    this.args = args;
    this.counter = 0;
    // debug_text('arguments: %', JSON.stringify(args));
  }

  next = () => {
    if (this.hasArgument()) {
      return this.args[this.counter++];
    }
    return null;
  };

  hasArgument = () => {
    return this.counter < this.args.length;
  };
}
class languageDetector {
  static isProbablyArabic = s => {
    // if (s) {
    for (let i = 0; i < s.length; ++i) {
      let c = s.codePointAt(i);
      if (c >= 0x0600 && c <= 0x06e0) return 0;
      // i += Character.charCount(c);
    }
    return 1;
    // } else {
    //   return 0;
    // }
  };
}
class CheckRemainingTime {
  checkRemainingTime = (TimeObj, isLimited) => {
    // console.log('reaminng time obj:', TimeObj);
    // console.log('isLimited:', isLimited);
    return new Promise((resolve, reject) => {
      if (!isLimited) {
        resolve(true);
      } else {
        this.checkStartEndDate(TimeObj.from_date, TimeObj.to_date)
          .then(response => {
            // console.log('check date resp:', response);
            return this.checkStartEndTime(
              TimeObj.from_day_time,
              TimeObj.to_day_time,
            );
          })
          .then(response => {
            // console.log('check time resp:', response);
            return this.checkWeekDays(TimeObj.week_days);
            // resolve(response);
          })
          .then(response => {
            // console.log('check weeks resp:', response);
            resolve(response);
          })
          .catch(error => {
            // console.log('check date error:', error);
            reject(error);
          });
      }
    });
  };
  checkStartEndDate = (fromDate, toDate) => {
    // console.log('from date:', fromDate);
    return new Promise((resolve, reject) => {
      if (!fromDate || !toDate) {
        reject('Wrong from date time!');
      }

      let nowDate = new Date();
      nowDate = nowDate.toJSON();
      let correctFromDateFormat = fromDate.substring(0, fromDate.indexOf('T'));
      let correctToDateFormat = toDate.substring(0, toDate.indexOf('T'));
      let correctNowDateFormat = nowDate.substring(0, nowDate.indexOf('T'));
      let fromTime = new Date(correctFromDateFormat).getTime();
      let toTime = new Date(correctToDateFormat).getTime();
      let now = new Date(correctNowDateFormat).getTime();

      // console.log(fromTime + ' ' + now + ' ' + toTime);

      if (fromTime <= now && now <= toTime) {
        resolve(true);
      } else {
        reject('expired!');
      }
    });
  };
  checkStartEndTime = (fromTime, endTime) => {
    return new Promise((resolve, reject) => {
      let nowTime = new Date();
      let nowHour = nowTime.getHours();
      let nowMinutes = nowTime.getMinutes();
      let nowFullyTime = nowHour * 60 + nowMinutes;
      // console.log('nowFullyTime', nowFullyTime, ' ' + fromTime + ' ' + endTime);
      if (fromTime == endTime) {
        resolve(true);
      } else if (fromTime < endTime) {
        if (nowFullyTime >= fromTime && nowFullyTime <= endTime) {
          resolve(true);
        } else {
          reject('expired!');
        }
      } else if (fromTime > endTime) {
        if (nowFullyTime >= fromTime || nowFullyTime <= endTime) {
          resolve(true);
        } else {
          reject('expired!');
        }
      }
    });
  };
  checkWeekDays = weeks => {
    return new Promise((resolve, reject) => {
      if (!weeks) {
        reject('Wrong from date time!');
      }
      let currentWeekDay = new Date().getDay();
      // console.log('current day:', currentWeekDay);
      if (weeks.includes(currentWeekDay)) {
        resolve(true);
      } else {
        reject('Expired!');
      }
    });
  };
}
class PhoenixMessageHandler {
  MessageCreator = (msgCode, language) => {
    // console.log('msg code:', msgCode, typeof msgCode);
    return new Promise((resolve, reject) => {
      switch (msgCode) {
        case BlueTypes.STATUS_CODE.CONFIRM:
          // console.log('inside confirm:');
          resolve({
            message: ErrorConstants.TXTS[language].successOpen,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.CONFIRM_LOCK:
          // console.log('inside confirm:');
          resolve({
            message: ErrorConstants.TXTS[language].successOpen,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.CONFIRMRFUSER:
          resolve({
            message: ErrorConstants.TXTS[language].successOpen,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.CONFIRMRF:
          resolve({
            message: ErrorConstants.TXTS[language].successOpen,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.CONFIRMAG:
          resolve({
            message: ErrorConstants.TXTS[language].successOpen,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.CONFIRM_LOG:
          resolve({
            message: ErrorConstants.TXTS[language].successOpen,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.CONFIRM_SYNC:
          resolve({
            message: ErrorConstants.TXTS[language].successOpen,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.ACCESS_DISABLED:
          resolve({
            message: ErrorConstants.ERRORS[language].restrictedAccess,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.NO_PERMISSION:
          resolve({
            message: ErrorConstants.ERRORS[language].permissionDenied,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.INVALID_AUTH:
          resolve({
            message: ErrorConstants.ERRORS[language].invalidAuth,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.ACCESS_TERMINATED:
          resolve({
            message: ErrorConstants.ERRORS[language].accessTerminated,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.INVALID_INDEX:
          resolve({
            message: ErrorConstants.ERRORS[language].invalidIndex,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.INVALID_ACTION:
          resolve({
            message: ErrorConstants.ERRORS[language].invalidAction,
            type: 'HoomError',
            status: false,
          });
          break;
        case 'AUTH_IS_DONE':
          // console.log('auth is done message');
          resolve({
            message: ErrorConstants.ERRORS[language].successAuth,
            type: 'HoomInfo',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.MODEM_CONNECT_ERROR:
          resolve({
            message: ErrorConstants.ERRORS[language].modemConnectionError,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.INVALID_SHARED_KEY:
          resolve({
            message:
              ErrorConstants.ERRORS[language].invalidSharedKeyAfterAddDevice,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.USER_NOT_FOUND:
          resolve({
            message: ErrorConstants.ERRORS[language].userNotFoundOnDevice,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.NO_SPACE:
          resolve({
            message: ErrorConstants.ERRORS[language].noSpace,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.ADDED_BEFORE:
          resolve({
            message: ErrorConstants.ERRORS[language].addedBefore,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.TIMEOUT:
          resolve({
            message: ErrorConstants.ERRORS[language].timeoutError,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.ADMIN_LACK:
          resolve({
            message: ErrorConstants.ERRORS[language].adminLackErrorInList,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.CONFIRM_SCHEDULE:
          resolve({
            message: ErrorConstants.TXTS[language].scheduleConfirm,
            type: 'HoomSuccess',
            status: true,
          });
          break;
        case BlueTypes.STATUS_CODE.INVALID_COMMAND:
          resolve({
            message: ErrorConstants.ERRORS[language].invalidCommand,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.INVALID_MSG_TYPE:
          resolve({
            message: ErrorConstants.ERRORS[language].invalidMsgType + msgCode,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.SHARED_KEY_NOT_MATCH:
          resolve({
            message:
              ErrorConstants.ERRORS[language].sharedKeyNotMatch + msgCode,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.IS_LOCKED:
          resolve({
            message: ErrorConstants.ERRORS[language].deviceAddedBefore,
            type: 'HoomError',
            status: false,
          });
          break;
        case BlueTypes.STATUS_CODE.CANT_DELETE:
          resolve({
            message: ErrorConstants.ERRORS[language].cantDelete,
            type: 'HoomError',
            status: false,
          });
          break;
        default:
          // console.log('inside default');
          resolve({
            message: ErrorConstants.ERRORS[language].errorCode + msgCode,
            type: 'HoomError',
            status: false,
          });
      }
    });
  };
}
module.exports = {
  Logger,
  LocalCache,
  LocalSecureCache,
  Constants,
  PercentageLoading,
  Validation,
  Timer,
  Queue,
  TimeAndDate,
  StringFormatter,
  LoadingModule,
  ConfirmModule,
  MacIdFormatter,
  StringRandomGenerator,
  convertToInteger,
  IntegerToCharacter,
  StopWatch,
  NestedPrinter,
  usefulStuffChecker,
  DoTheJob,
  MathematicsStuff,
  asciiToStringHex,
  ArgumentParser,
  languageDetector,
  CheckRemainingTime,
  PhoenixMessageHandler,
};
