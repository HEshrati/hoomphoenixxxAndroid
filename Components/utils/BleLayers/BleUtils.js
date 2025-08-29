import React, {Component} from 'react';
import * as BleTypes from './BleTypes.js';
import {DeviceTypes} from '../Types';
import crc from 'crc';
import nacl from 'tweetnacl';
import sha256 from 'fast-sha256';
import * as BlueTypes from '../PhoenixTypes';
import {connect} from 'react-redux';
import {isThisSecond} from 'date-fns';
let author = 'PapaRep';

class Utils {
  /**
   * deviceId parser
   **/
  static deviceNameInfo = ssid => {
    let regex = /(.+)(\-|\+)+(.+)/;
    let splitted = ssid.split(regex);
    if (splitted.length == 1) {
      return {
        type: DeviceTypes.Hoopark,
        deviceId: ssid,
      };
    } else {
      return {
        type: DeviceTypes.Protocol3,
        deviceId: splitted[3],
        freshDevice: splitted[2] === '-',
      };
    }
  };

  static uniquifyArray = arr => {
    let unique = (value, index, self) => {
      return self.indexOf(value) == index;
    };
    return arr.filter(unique);
  };

  /**
   * generates hash string by the dedicated length
   **/
  static hashGenerator = (length = 5) => {
    let string =
      '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let res = '';
    let sz = string.length;
    for (let i = 0; i < length; ++i)
      res += string.charAt(Math.floor(Math.random() * sz));
    return res;
  };

  /**
   * converts byteArray to unsigned integer
   **/
  static constructUnsignedInteger = byteArray => {
    let res = 0;
    for (let b of byteArray) res = (res << 8) + b;
    debug_text('constructed unsigned integer: %', res >>> 0);
    // console.log('constructed unsigned integer: ' + (res >>> 0));
    return res >>> 0;
  };

  /**
   * converts an unsigned integer to the byteArray
   **/
  static unsignedIntegerToByteArray = (r, fillWidth = 1) => {
    let byteArray = new Array(fillWidth).fill(0);
    let index = 0;
    do {
      if (index < byteArray.length) {
        byteArray[index] = r & 0xff;
        index += 1;
      } else byteArray.push(r & 0xff);
      r >>>= 8;
    } while (r != 0);
    byteArray = byteArray.reverse();
    return byteArray;
  };
  static unsignedIntegerToByteArrayWithoutReverse = (r, fillWidth = 1) => {
    let byteArray = new Array(fillWidth).fill(0);
    let index = 0;
    do {
      if (index < byteArray.length) {
        byteArray[index] = r & 0xff;
        index += 1;
      } else byteArray.push(r & 0xff);
      r >>>= 8;
    } while (r != 0);
    return byteArray;
  };
  static initialVectorGenerator = len => {
    return new Promise((resolve, reject) => {
      let iv = [];
      for (let x = 1; x <= len; ++x) {
        iv.push(Math.floor(Math.random() * 255) + 1);
      }
      resolve(iv);
    });
  };

  /**
   * removes the trailing {bad characters} from the end in backward direction
   **/
  static removingTrailingCharacters = (bytesArray, badValuesArray) => {
    let idx = bytesArray.length;
    while (idx > 0 && badValuesArray.includes(bytesArray[idx - 1])) idx--;
    return bytesArray.slice(0, idx);
  };

  /**
   * reversing the array
   **/
  static reverseArray = array => {
    return array.reverse();
    let res = array.slice(0);
    let sz = array.length;
    for (let i = 0; i < array.length; ++i) {
      res[sz - 1 - i] = res[i];
    }
    return res;
  };

  /**
   * converting byteArray to hex string
   **/
  static byteArrayToHexString = byteArray => {
    let temp = [];
    for (let value of byteArray) {
      let midder = value.toString(16);
      if (midder.length < 2) midder = '0' + midder;
      temp.push(midder);
    }
    return temp.join('').toUpperCase();
  };

  /**
   * construct a string from array of character codes
   **/
  static byteArrayToString = byteArray => {
    let string = '';
    for (let value of byteArray) {
      string += String.fromCharCode(value);
    }
    debug_text('-- %', string);
    return string;
  };

  /**
   * convert string into byteArray and fill the empty slots with 0
   **/
  static stringToByteArray = (ss, neededBytes = -1) => {
    if (neededBytes === -1) neededBytes = ss.length;
    let byteArray = [];
    for (let i = 0; i < ss.length; ++i) {
      byteArray.push(ss.charCodeAt(i));
      neededBytes--;
    }
    while (neededBytes > 0) {
      byteArray.push(0);
      neededBytes--;
    }
    return byteArray;
  };

  static hexStringToByteArray = ss => {
    ss += ss.length & 1 ? '0' : '';
    let res = [];
    for (let i = 0; i < ss.length; i += 2) {
      res.push(parseInt(ss.substr(i, 2), 16));
    }
    return res;
  };

  /**
   * changes array contents from {upToindex} in backward direction.
   *
   * @return  {Array}
   */
  static changeArrayUpToIndex = (arr, upToIndex, secArray) => {
    let i = upToIndex - 1;
    let sz = secArray.length;
    let res = arr.slice(0);
    while (i >= 0 && sz) {
      debug_text('arr[%]=%', i, secArray[sz - 1]);
      res[i--] = secArray[--sz];
    }
    return res;
  };
}

class B64 {
  _lookupString =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  byteArrayToBase64 = byteArray => {
    let res = '';
    for (let b of byteArray) {
      let temp = b.toString(2);
      while (temp.length < 8) {
        temp = '0' + temp;
      }
      res += temp;
    }
    let padding = 0;
    while (res.length % 6 !== 0) {
      res += '0';
      padding++;
    }
    let ret = '';
    for (let i = 0; i < res.length; i += 6) {
      let idx = parseInt(res.substr(i, 6), 2);
      ret += this._lookupString.charAt(idx);
    }
    while (padding) {
      ret += this._lookupString[64];
      padding -= 2;
    }
    return ret;
  };

  stringToBase64 = ss => {
    let byteArray = [];
    for (let i = 0; i < ss.length; ++i) byteArray.push(ss.charCodeAt(i));
    return this.byteArrayToBase64(byteArray);
  };

  base64ToByteArray = b64 => {
    let res = '';
    for (let i = 0; i < b64.length; ++i) {
      let idx = this._lookupString.indexOf(b64.charAt(i));
      if (idx === 64) res = res.substr(0, res.length - 2);
      else {
        let temp = idx.toString(2);
        while (temp.length < 6) temp = '0' + temp;
        res += temp;
      }
    }
    let byteArray = [];
    for (let i = 0; i < res.length; i += 8) {
      byteArray.push(parseInt(res.substr(i, 8), 2));
    }
    return byteArray;
  };

  base64ToString = b64 => {
    let byteArray = this.base64ToByteArray(b64);
    let res = '';
    for (let b of byteArray) {
      res += String.fromCharCode(b);
    }
    return res;
  };
}

class PacketMaker {
  static identifyCommand = commandCode => {
    let byteArray = Utils.hexStringToByteArray(commandCode);
    const keys = Object.keys(BleTypes.BLE_COMMANDS);
    for (let key of keys) {
      if (BleTypes.BLE_COMMANDS[key] === byteArray) return key;
    }
    return BleTypes.BLE_COMMANDS.Unknown;
  };
  getHexStringResponse = res => {
    // console.log('inside get hex string bad input', res);
    if (
      !res ||
      res.length < 2 ||
      !res[1] ||
      typeof res[1] != 'object' ||
      !res[1].hasOwnProperty('value')
    )
      throw 'BAD INPUT';

    let value = res[1].value;
    let byteArray = new B64().base64ToByteArray(value);
    res = Utils.byteArrayToHexString(byteArray);
    if (byteArray[0] in BleTypes.DEVICE_RESPS_STRING)
      res += ' <<' + BleTypes.DEVICE_RESPS_STRING[byteArray[0]] + '>>';
    return res;
  };
  evaluateResponse = (res, desiredResponse = null) => {
    debug_text('WATAFAK : []');
    // console.log('inside evaluate response bad input', res);
    // new NestedPrinter().print(res);
    if (
      !res ||
      res.length < 2 ||
      !res[1] ||
      typeof res[1] != 'object' ||
      !res[1].hasOwnProperty('value')
    )
      throw 'BAD INPUT';

    let value = res[1].value;
    let byteArray = new B64().base64ToByteArray(value);
    debug_text('recieved value: %', Utils.byteArrayToHexString(byteArray));
    // console.log('recieved value: ' + Utils.byteArrayToHexString(byteArray));

    let listenerCnt = 0;
    let response = byteArray[0];
    if (response === BleTypes.DEVICE_RESPS.HaveSlot) listenerCnt = 1;
    if (response === BleTypes.DEVICE_RESPS.Log)
      listenerCnt = Utils.constructUnsignedInteger(byteArray.slice(1));
    if (response in BleTypes.DEVICE_RESPS_STRING)
      debug_text('<< % >>', BleTypes.DEVICE_RESPS_STRING[response]);

    if (desiredResponse && response !== desiredResponse) {
      return 'BAD RESPONSE';
      throw BleTypes.DEVICE_RESPS_STRING[response];
    }
    return {
      response: response,
      byteArray: byteArray.slice(1),
      listenerCnt: listenerCnt,
    };
  };

  hashByteArray = byteArray => {
    let tempArray = byteArray.slice(0); //  copy it first!
    let hashLength = this.hash.length;
    for (let i = 0; i < byteArray.length; ++i) {
      tempArray[i] = byteArray[i] ^ this.hash[i % hashLength];
    }

    return tempArray;
  };

  swapOddsWithEvens = byteArray => {
    let res = byteArray.slice(0);
    for (let i = 0; i < byteArray.length; i += 2) {
      let temp = res[i];
      res[i] = res[i + 1];
      res[i + 1] = temp;
    }
    return res;
  };

  makeItReverse = n => {
    debug_text('n: %', n.toString(2));
    // console.log('n: ' + n.toString(2));
    let res = 0;
    while (n != 0) {
      res = res * 2 + (n & 1);
      n >>= 1;
    }
    debug_text('reverse of n: %', res.toString(2));
    // console.log('reverse of n: ' + res.toString(2));
    return res;
  };

  reverseEveryFuckingByte = byteArray => {
    let res = byteArray.slice(0);
    for (let i = 0; i < byteArray.length; ++i) {
      res[i] = this.makeItReverse(byteArray[i]);
    }
    return res;
  };

  static emptyByteArray = (length = 20) => {
    let byteArray = [];
    for (let i = 0; i < length; ++i) byteArray.push(0xff);
    return byteArray;
  };
  getPacket = (...args) => {
    let bfCounter = 0;
    let deviceId = args[bfCounter++];
    let byteArray = PacketMaker.emptyByteArray();
    let segments = [7, 3, 1, 1, 3, 1, 1];
    // let segments = [7, 3, 1, 1, 3, 1, 1, 3]; for Gardenia usage
    let temp = 0;
    let cummulative = segments.map(tt => {
      return (temp += tt);
    });

    if (args[3] === BleTypes.BLE_COMMANDS.Authentication) {
    } else {
      let sz = Math.min(cummulative.length, args.length);
      for (let i = 0; i < sz; ++i)
        if (args[bfCounter] != null)
          byteArray = Utils.changeArrayUpToIndex(
            byteArray,
            cummulative[i],
            // Utils.hexStringToByteArray(args[bfCounter++])
            args[bfCounter++],
          );
    }
    debug_text('byteArray: [%]', Utils.byteArrayToHexString(byteArray));
    byteArray = this.swapOddsWithEvens(byteArray);
    let hashedArray = this.hashByteArray(byteArray);
    return {
      base64: new B64().byteArrayToBase64(hashedArray),
      rawArray: byteArray,
      hashedArray: hashedArray,
    };
  };

  constructor(options = {}) {
    let {hash = [0, 0, 0, 0]} = options;
    this.hash = hash;
  }
}
class PhoenixPacketMaker {
  constructor(sharedKey) {
    // console.log('redux shared key:', sharedKey);
    this.sharedKey = sharedKey;
    this.legacyId = null;
    this.extraPayload = null;
    this.procedureId = null;
    this.cipherInvitedData = null;
    this.tmpRandomToken = null;
    this.parentId = null;
  }
  incomingPhoenixMessage = packet => {
    let packetId = packet[0];
    if (packetId == 0x00) {
      this.messageLen = packet[1] + (packet[2] << 8);
      this.incomingMessage = new Uint8Array(this.messageLen);
    }
    if (this.messageLen) {
      for (let i = 0; i < packet.length; i++) {
        let index = i + packetId * 20;
        if (index < this.messageLen) {
          this.incomingMessage[index] = packet[i];
          // console.log('pushing to index: ', index);
          if (index == this.messageLen - 1) {
            this.tempMessage = new Uint8Array(this.messageLen - (packetId + 1)); //removing packet ids //packetId+1 means one more than last packet id which is number of packets
            for (let j = 0; j < this.incomingMessage.length; j++) {
              if (j % 20 != 0) {
                this.tempMessage[j - (Math.floor(j / 20) + 1)] =
                  this.incomingMessage[j];
              } else {
              }
            }
            // console.log('tmp message:', this.tempMessage);
            // cs_write_handler(tempMessage, sizeof(tempMessage), &rCharacteristic[0]);
            this.messageLen = 0;
            this.incomingMessage = 0;
            return this.tempMessage;
          }
        }
      }
    }
  };
  verifyCRC = (crc16, message) => {
    return true;
  };
  DHProcedure = devicePublicKey => {
    const {publicKey, secretKey} = nacl.box.keyPair();
    this.publicKey = publicKey;
    // console.log('key pairs11111:', publicKey);
    this.sharedKey = nacl.box.before(devicePublicKey, secretKey);
    // console.log('generated shared key:', this.sharedKey);
    return this.publicKey;
  };
  excecuteCommandId = (authId, comId, payld) => {
    // console.log('commandId in exe: ', comId);
    // console.log('payld in exe: ', payld);
    return new Promise((resolve, reject) => {
      if (comId == BlueTypes.COMMAND_ID.REQUESTDATA) {
        // console.log("REQUESTDATA");
        // let secondCommandId = payld[0]  +  (payld[1] << 8);
        // console.log("sec ID: ", secondCommandId);
        // if(secondCommandId == PUBLICKEY){
        //     generateKeys();
        //     sendPublicToClient(authId, &rCharacteristic[0]);
        // }else if(secondCommandId == CHALLENGE){
        //     sendNonceToClient(authId, &rCharacteristic[0]);
        // }
      } else if (comId == BlueTypes.COMMAND_ID.PUBLICKEY) {
        // console.log('PUBLICKEY');
        this.devicePublicKey = payld;
        // console.log('device pub key:', this.devicePublicKey);
        let tmpPublic = this.DHProcedure(this.devicePublicKey);
        // console.log('sending pub key:', tmpPublic);
        resolve({
          authId: authId,
          payload: tmpPublic,
          commandId: BlueTypes.COMMAND_ID.PUBLICKEY,
          messageType: BlueTypes.MESSAGE_TYPE.PLAINDATA,
          persisted: false,
          isDone: false,
        });
      } else if (comId == BlueTypes.COMMAND_ID.CHALLENGE) {
        // console.log('CHALLENGE');
        // console.log('this.devicePublicKey:', this.devicePublicKey);
        // console.log('this.publicKey:', this.publicKey);
        // console.log('nonce:', payld);
        this.nonce = payld.slice(0, 24);
        let secondId = payld[24] + (payld[25] << 8);
        // console.log('nonce:', this.nonce, this.nonce.length);
        // console.log('second id:', secondId);
        if (secondId == BlueTypes.COMMAND_ID.CONFIRMSHAREDKEY) {
          let msgToHash = new Uint8Array([
            ...this.devicePublicKey,
            ...this.publicKey,
            ...this.nonce,
          ]);
          // console.log('msg to hash:', msgToHash);
          // console.log('this.sharedKey:', this.sharedKey);
          let hash = sha256.hmac(this.sharedKey, msgToHash);
          // console.log('hash~~~~~~~~~~~:', hash);
          resolve({
            authId: authId,
            payload: hash,
            commandId: BlueTypes.COMMAND_ID.CONFIRMSHAREDKEY,
            messageType: BlueTypes.MESSAGE_TYPE.PLAINDATA,
            isDone: false,
            persisted: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.AUTHDATA) {
          //TODO:
          // console.log('go for auth data:', this.procedureId);
          // console.log('this.legacyId:', this.legacyId);
          // cl type
          // user_id
          // access_role
          // action group ID
          // status
          // access_type
          // from_date
          // to_date
          // from_time
          // to_time
          // repeat_mode_id
          // week_days
          if (
            this.procedureId !== null &&
            this.procedureId == BlueTypes.PROCEDURE_ID.SETUP
          ) {
            this.phoenixPayloadCreator(0, this.legacyId, 0)
              .then(response => {
                // console.log('phoenixPayloadCreator response:', response);
                // console.log('authId:', authId);
                resolve({
                  authId: authId,
                  payload: response,
                  commandId: BlueTypes.COMMAND_ID.AUTHDATA,
                  messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
                  isDone: false,
                  persisted: false,
                });
              })
              .catch(err => {
                // console.log('err in payload creator');
                reject(err);
              });
          } else if (
            this.procedureId !== null &&
            this.procedureId == BlueTypes.PROCEDURE_ID.AUTH_INVITE
          ) {
            // console.log('authId:', this.parentId);
            // console.log('cipherInvitedData:', this.cipherInvitedData);
            resolve({
              authId: this.parentId,
              payload: this.cipherInvitedData, //invited token (Auth data encrypted by parent shared key) + nonce
              commandId: BlueTypes.COMMAND_ID.AUTHINVITE,
              messageType: BlueTypes.MESSAGE_TYPE.PLAINDATA,
              isDone: false,
              persisted: false,
            });
          } else if (
            this.procedureId !== null &&
            this.procedureId == BlueTypes.PROCEDURE_ID.UPDATE_INVITE
          ) {
            // console.log('authId:', authId);
            // console.log('extra ayload:', this.extraPayload);
            resolve({
              authId: authId,
              payload: this.extraPayload,
              commandId: BlueTypes.COMMAND_ID.AUTHDATA,
              messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
              isDone: false,
              goForward: false,
              persisted: false,
            });
          } else if (
            this.procedureId !== null &&
            this.procedureId == BlueTypes.PROCEDURE_ID.RENEW_SHARED_KEY
          ) {
            // console.log('authId:', authId);
            // console.log('extra ayload:', this.extraPayload);
            resolve({
              authId: authId,
              payload: this.extraPayload,
              commandId: BlueTypes.COMMAND_ID.RENEW_SHARED_KEY,
              messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
              isDone: false,
              persisted: false,
            });
          }
        } else if (secondId == BlueTypes.COMMAND_ID.ADDACTIONGROUP) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.ADDACTIONGROUP,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            isDone: false,
            persisted: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.TRIGGERACTION) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.TRIGGERACTION,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            isDone: false,
            persisted: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.ADD_PERIPH_USER) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.ADD_PERIPH_USER,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            isDone: false,
            persisted: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.RESET_FACTORY) {
          //TODO:
          resolve({
            authId: authId,
            payload: Utils.unsignedIntegerToByteArrayWithoutReverse(authId, 3),
            commandId: BlueTypes.COMMAND_ID.RESET_FACTORY,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.DELETE_USER) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.DELETE_USER,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.SET_AP_PASS) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.SET_AP_PASS,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.DELETE_PERIPHERAL_USER) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.DELETE_PERIPHERAL_USER,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.AUTH_PERIPHERAL_USER) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.AUTH_PERIPHERAL_USER,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.GET_LOGS) {
          // console.log('inside get logs!');
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.GET_LOGS,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.DELETE_ACTION_GROUP) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.DELETE_ACTION_GROUP,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.UPDATE_AUTH) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.UPDATE_AUTH,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.ADD_SCHEDULE) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.ADD_SCHEDULE,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.EDIT_SCHEDULE) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.EDIT_SCHEDULE,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.SCHEDULE_STATE) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.SCHEDULE_STATE,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.DELETE_SCHEDULE) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.DELETE_SCHEDULE,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.CHANGE_ROLE) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.CHANGE_ROLE,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.CHANGE_SECURITY_LEVEL) {
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.CHANGE_SECURITY_LEVEL,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        } else if (secondId == BlueTypes.COMMAND_ID.INIT_OTA) {
          // console.log('initi OTA procedure');
          resolve({
            authId: authId,
            payload: this.extraPayload,
            commandId: BlueTypes.COMMAND_ID.INIT_OTA,
            messageType: BlueTypes.MESSAGE_TYPE.CIPHERDATA,
            goForward: false,
            persisted: false,
            isDone: false,
          });
        }
      } else if (comId == BlueTypes.COMMAND_ID.STATUS) {
        // console.log('status code:', payld[0]);
        if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM) {
          // console.log('oomad to confirm!');
          // console.log('this.tmpRandomToken before null:', this.tmpRandomToken);
          let payload = {
            sharedKey: this.sharedKey,
            tmpRandromArray: this.tmpRandomToken,
            status: BlueTypes.STATUS_CODE.CONFIRM,
          };
          this.tmpRandomToken = null;
          // console.log('this.tmpRandomToken after null:', this.tmpRandomToken);
          // console.log('payload after null:', payload);
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.MODEM_CONNECT_ERROR) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.MODEM_CONNECT_ERROR,
            sharedKey: null,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM_LOCK) {
          // console.log('payld len:', payld.length);
          let lockStatesObj = {
            switch: payld[2],
            battery: payld[3],
            error: payld[4],
          };
          let payload = {
            status: BlueTypes.STATUS_CODE.CONFIRM_LOCK,
            lockStates: lockStatesObj,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.INVALID_COMMAND) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.INVALID_COMMAND,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.INVALID_MSG_TYPE) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.INVALID_MSG_TYPE,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.SHARED_KEY_NOT_MATCH) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.SHARED_KEY_NOT_MATCH,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.INVALID_SEC_CMD) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.INVALID_SEC_CMD,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.FAILED) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.FAILED,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.IS_LOCKED) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.IS_LOCKED,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CANT_DELETE) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.CANT_DELETE,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.SYNC_TIMEOUT) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.SYNC_TIMEOUT,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.ACCESS_DISABLED) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.ACCESS_DISABLED,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.ADMIN_LACK) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.ADMIN_LACK,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.ACCESS_TERMINATED) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.ACCESS_TERMINATED,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.NO_PERMISSION) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.NO_PERMISSION,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.INVALID_INDEX) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.INVALID_INDEX,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.INVALID_ACTION) {
          // console.log('payld len:', payld.length);
          let payload = {
            status: BlueTypes.STATUS_CODE.INVALID_ACTION,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM_SCHEDULE) {
          // console.log('payld len:', payld.length);
          let payload = {
            scheduleLocalId: payld[2],
            status: BlueTypes.STATUS_CODE.CONFIRM_SCHEDULE,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM_SYNC) {
          // console.log('payld len:', payld.length);
          let payload = {
            sharedKey: null,
            status: BlueTypes.STATUS_CODE.CONFIRM_SYNC,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM_LOG) {
          // console.log('inside confirm log:', payld);
          // console.log('Logs:', payld.slice(2));
          let payload = {
            logs: payld.slice(2),
            status: BlueTypes.STATUS_CODE.CONFIRM_LOG,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CONFIRMAG) {
          // console.log('payld len:', payld.length);
          let payload = {
            localId: payld[2],
            status: BlueTypes.STATUS_CODE.CONFIRMAG,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.GOFORWARD) {
          // console.log('inside go forward:', payld);
          let payload = {
            next: true,
          };
          resolve({
            response: payload,
            goForward: true,
            isDone: false,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CONFIRMRF) {
          // console.log('inside confirm RF payld len:', payld.length, payld);
          let payload = {
            localId: payld[2],
            indexArray: payld.slice(3),
            status: BlueTypes.STATUS_CODE.CONFIRMRF,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CONFIRMRFUSER) {
          // console.log('inside confirm RF payld len:', payld.length, payld);
          let payload = {
            packerId: payld[2],
            indexArray: payld.slice(3),
            status: BlueTypes.STATUS_CODE.CONFIRMRFUSER,
          };
          resolve({
            response: payload,
            goForward: false,
            persisted: false,
            isDone: true,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.CURRENT_VERSION) {
          // console.log('inside get version:', payld.length, payld);
          let payload = {
            status: BlueTypes.STATUS_CODE.CURRENT_VERSION,
            firmwareVersion: payld[2],
            mac: payld.slice(3),
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.USER_NOT_FOUND) {
          // console.log('inside confirm RF payld len:', payld.length, payld);
          let payload = {
            status: BlueTypes.STATUS_CODE.USER_NOT_FOUND,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.NO_SPACE) {
          // console.log('inside confirm RF payld len:', payld.length, payld);
          let payload = {
            status: BlueTypes.STATUS_CODE.NO_SPACE,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.ADDED_BEFORE) {
          // console.log('inside confirm RF payld len:', payld.length, payld);
          let payload = {
            status: BlueTypes.STATUS_CODE.ADDED_BEFORE,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.TIMEOUT) {
          // console.log('inside confirm RF payld len:', payld.length, payld);
          let payload = {
            status: BlueTypes.STATUS_CODE.TIMEOUT,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.INVALID_SHARED_KEY) {
          // console.log('inside confirm RF payld len:', payld.length, payld);
          let payload = {
            status: BlueTypes.STATUS_CODE.INVALID_SHARED_KEY,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else if (payld[0] == BlueTypes.STATUS_CODE.INVALID_AUTH) {
          // reject(BlueTypes.STATUS_CODE.INVALID_AUTH);
          let payload = {
            status: BlueTypes.STATUS_CODE.INVALID_AUTH,
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else {
          reject(payld[0]);
        }
      } else if (comId == BlueTypes.COMMAND_ID.SMART_LOCK_STATES) {
        if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM) {
          let payload = {
            status: BlueTypes.STATUS_CODE.CONFIRM,
            batteryPercentage: payld[2].toString(),
            switchStatus: payld[3],
            errorCode: payld[4],
          };
          resolve({
            response: payload,
            goForward: false,
            persisted: false,
            isDone: true,
          });
        } else {
          // console.log('rejected');
        }
      } else if (comId == BlueTypes.COMMAND_ID.CUBE_STATES) {
        // console.log('final msg:', payld);
        if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM) {
          let payload = {
            status: BlueTypes.STATUS_CODE.CONFIRM,
            errorCode: payld[2],
            motorSpeed: payld[3],
            lightDimmer: payld[4],
            lightColor: payld[5],
            lightState: payld[6],
            scheduleState: payld[6],
          };
          resolve({
            response: payload,
            goForward: false,
            isDone: true,
            persisted: false,
          });
        } else {
          // console.log('rejected');
        }
      } else if (comId == BlueTypes.COMMAND_ID.SMART_LOCK_SETTINGS) {
        // console.log('salam');
        if (payld[0] == BlueTypes.STATUS_CODE.CONFIRM) {
          let payload = {
            status: BlueTypes.STATUS_CODE.CONFIRM,
            autoLock: payld[2],
            autoRotate: payld[3],
            openDirection: payld[4],
            latchTime: payld[5],
          };
          resolve({
            response: payload,
            goForward: false,
            persisted: false,
            isDone: true,
          });
        } else {
          // console.log('rejected');
        }
      }
    });
  };
  phoenixPayloadCreator = (...args) => {
    return new Promise((resolve, reject) => {
      Utils.initialVectorGenerator(24)
        .then(randomArray => {
          // console.log('randomArray:', randomArray);
          this.tmpRandomToken = randomArray;
          let clientType = Utils.unsignedIntegerToByteArrayWithoutReverse(
            args[0],
            1,
          );
          let userId = Utils.unsignedIntegerToByteArrayWithoutReverse(
            args[1],
            3,
          );
          let accessRole = Utils.unsignedIntegerToByteArrayWithoutReverse(
            args[2],
            1,
          );
          let response = new Uint8Array([
            ...clientType,
            ...userId,
            ...accessRole,
            ...randomArray,
          ]);
          resolve(response);
        })
        .catch();
    });
  };
  incomingMessageHandler = message => {
    // console.log('in write handler');
    return new Promise((resolve, reject) => {
      let messageType = message[2];
      let authId = message[3] + (message[4] << 8) + (message[5] << 16);
      let commandId = message[6] + (message[7] << 8);
      let payloadSize = message.length - 10; // 2 for message len , 3 for auth_user_id, 1 for mess type, 2 for command id, 2 for CRC
      // console.log('payloadSize:', payloadSize);
      let payload = new Uint8Array(payloadSize);
      for (let i = 0; i < payloadSize; i++) {
        payload[i] = message[i + 8];
      }
      // console.log('commandId: ', commandId);
      // console.log('payload: ', payload);

      let crc16 =
        message[message.length - 2] + (message[message.length - 1] << 8);

      // console.log('message befor crc:', message);
      // console.log('crc befor crc:', crc16);
      let isVerified = this.verifyCRC(crc16, message);
      // console.log('is veri:', isVerified);
      if (!isVerified) {
        // sendResponse(INV, EMPTY, rCharacteristic);
      } else {
        if (messageType == BlueTypes.MESSAGE_TYPE.PLAINDATA) {
          // unencrypted
          // console.log('unencrypted');
          // console.log('done');
          this.excecuteCommandId(authId, commandId, payload)
            .then(response => {
              // console.log('resolve execute', response);
              resolve(response);
            })
            .catch(error => {
              // console.log('err in :', error);
              reject(error);
            });
        } else if (messageType == BlueTypes.MESSAGE_TYPE.CIPHERDATA) {
          // encrypted
          // console.log('encrypted');
        } else {
          //invalid type
          // console.log('invalid');
        }
      }
    });
  };
  createPhoenixMessage = (
    msgType,
    id,
    cmdId,
    payload,
    extaraPayld,
    procedureId,
    parentId,
    invitedAuthData,
    isBlue,
  ) => {
    // console.log(
    //   'createPhoenixMessage',
    //   msgType,
    //   id,
    //   cmdId,
    //   payload,
    //   extaraPayld,
    //   procedureId,
    //   parentId,
    //   invitedAuthData,
    // );
    // return new Promise((resolve, reject) => {
    if (extaraPayld != null || extaraPayld != undefined) {
      this.extraPayload = extaraPayld;
    }
    if (procedureId != null || procedureId != undefined) {
      this.procedureId = procedureId;
    }
    if (parentId != null || parentId != undefined) {
      this.parentId = parentId;
    }
    if (invitedAuthData != null || invitedAuthData != undefined) {
      this.cipherInvitedData = invitedAuthData;
    }
    // console.log('this.extra:', this.extraPayload);
    let messageType = Utils.unsignedIntegerToByteArrayWithoutReverse(
      msgType,
      1,
    );
    this.legacyId = id;
    let authId = Utils.unsignedIntegerToByteArrayWithoutReverse(id, 3);
    let commandId = Utils.unsignedIntegerToByteArrayWithoutReverse(cmdId, 2);
    // console.log('inputs:', messageType, authId, commandId, payload);
    if (msgType == BlueTypes.MESSAGE_TYPE.PLAINDATA) {
      //messageLen + messageType + authId + commandId + payload + CRC
      let messgaeLen = 2 + 1 + 3 + 2 + payload.length + 2;
      let n = Math.floor(messgaeLen / 19) + 1;
      let byteArray = Utils.unsignedIntegerToByteArrayWithoutReverse(
        messgaeLen + n,
        2,
      ).concat(messageType, authId, commandId, ...payload);
      // console.log('bytearr:', byteArray);
      // console.log('bytearr.len:', byteArray.length);
      let crc16 = crc.crc16ccitt(byteArray);
      // console.log('crc:', crc16);
      let finalMessage = byteArray.concat(
        Utils.unsignedIntegerToByteArrayWithoutReverse(crc16, 2),
      );
      // console.log('final message:', finalMessage, n);
      if (isBlue) {
        return this.phoenixPacketCreator(n, finalMessage);
      } else {
        let msgForMQTT = new B64().byteArrayToBase64(finalMessage);
        // console.log('mqtt b64 msg:', msgForMQTT);
        return msgForMQTT;
      }
    } else if (msgType == BlueTypes.MESSAGE_TYPE.CIPHERDATA) {
      // console.log('shared key inside create msg:', this.sharedKey);
      // console.log('payload len:', payload.length);
      // console.log('payload:', payload);
      let messgaeLen =
        2 + 1 + 3 + 2 + payload.length + 2 + 3 + nacl.secretbox.overheadLength;
      let n = Math.floor(messgaeLen / 19) + 1;
      let AData = Utils.unsignedIntegerToByteArrayWithoutReverse(
        messgaeLen + n,
        2,
      ).concat(messageType, authId);
      // console.log('AData:', AData);
      // console.log('AData.len:', AData.length);
      let crc16 = crc.crc16ccitt(AData);
      // console.log('crc:', crc16);
      let PData = commandId.concat(
        authId,
        ...payload,
        Utils.unsignedIntegerToByteArrayWithoutReverse(crc16, 2),
      );
      // console.log('PDATA00:', PData);
      // let appNonce = nacl.randomBytes(32);
      let uint8PData = new Uint8Array([...PData]);
      // console.log('PDATA11:', uint8PData);
      // console.log('nonce:', this.nonce);
      // console.log('shared key:', this.sharedKey);
      let tmpSharedKey = new Uint8Array([...this.sharedKey]);
      // console.log('nonce in creating mmessage:', this.nonce);
      // console.log('shared key in creating mmessage:', this.sharedKey);
      let cipherPData = nacl.secretbox(uint8PData, this.nonce, tmpSharedKey);
      // console.log('encrypted:', cipherPData, cipherPData.length);
      // console.log('adata:', AData);
      // console.log('cipherPData:', cipherPData);
      // let decrypt = nacl.secretbox.open(cipherPData, this.nonce, this.sharedKey);
      let finalMessage = new Uint8Array([...AData, ...cipherPData]);
      // console.log('finalMessage:', finalMessage);

      if (isBlue) {
        return this.phoenixPacketCreator(n, finalMessage);
      } else {
        let msgForMQTT = new B64().byteArrayToBase64(finalMessage);
        return msgForMQTT;
      }
    }
    // });
  };
  phoenixPacketCreator = (n, finalMessage) => {
    // console.log('inside packet creator');
    let retPacketsIn2DArr = Array.from(
      new Uint8Array(n),
      () => new Uint8Array(20),
    );
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 20; j++) {
        if (j == 0) {
          retPacketsIn2DArr[i][j] = i;
        } else {
          retPacketsIn2DArr[i][j] = finalMessage[i * 19 + (j - 1)];
        }
      }
    }
    // console.log('packets:', retPacketsIn2DArr);
    for (let i in retPacketsIn2DArr) {
      retPacketsIn2DArr[i] = new B64().byteArrayToBase64(retPacketsIn2DArr[i]);
    }
    return retPacketsIn2DArr;
  };
}

class NestedPrinter {
  addTabs = level => {
    for (let i = 0; i < level; ++i) {
      this.buffer += '====';
    }
  };

  addToBuffer = str => {
    str = str.toString();
    this.buffer += str;
  };

  flushBuffer = () => {
    debug_text('--dont-wrap', this.buffer);
    this.buffer = '';
  };

  print = (object, level = 1) => {
    if (level > 5) return;
    // debug_text('--dont-wrap', '++%', typeof object);
    if (
      typeof object === 'string' ||
      typeof object === 'boolean' ||
      typeof object === 'number' ||
      typeof object === 'undefined'
    ) {
      this.addTabs(level);
      // this.addToBuffer(' ++' + typeof object);
      this.addToBuffer(' ' + object);
      this.flushBuffer();
      return;
    }
    for (let key in object) {
      this.addTabs(level);
      this.addToBuffer(' ++' + typeof object[key]);
      this.addToBuffer(', [' + key + ']');
      this.flushBuffer();
      this.print(object[key], level + 1);
    }
  };

  constructor() {
    this.buffer = '';
    debug_text('--dont-wrap', '\n\n\n');
  }
}

/**
 * the function for printing text
 * just use % for extra arguments inside the string
 **/
let debug_text = (...texts) => {
  let debug = false;
  if (!debug) return;
  let wrapRes = true;
  let sz = texts.length;
  if (sz > 0 && texts[0] === '--dont-wrap') {
    wrapRes = false;
    texts = texts.slice(1);
    sz = texts.length;
  }
  let wrapResponse = string => {
    return (wrapRes ? '[' : '') + string + (wrapRes ? ']' : '');
  };
  let res = '';
  let i = 0;
  while (i < sz) {
    if (i > 0) res += ', ';
    if (typeof texts[i] === 'string') {
      let temp = '';
      let count = 1;
      for (let char of texts[i].split('')) {
        // console.log(char);
        if (char === '%') {
          temp += texts[i + count++];
        } else {
          temp += char;
        }
      }
      res += wrapResponse(temp);
      i += count;
    } else {
      res += wrapResponse(texts[i].toString());
      ++i;
    }
  }
  res =
    '[' + author + Utils.reverseArray(author.split('')).join('') + ']>>' + res;
  console.log(res);
};

let applyStringSettings = () => {
  String.prototype.format = function (...args) {
    let string = this.toString();
    res = '';
    let i = 0;
    for (let char of string.split('')) {
      if (char === '%') {
        res += args[i++].toString();
      } else {
        res += char;
      }
    }
    return res;
  };
};

applyStringSettings();

module.exports = {
  Utils,
  NestedPrinter,
  PacketMaker,
  PhoenixPacketMaker,
  B64,
  debug_text,
  applyStringSettings,
};
const mapStateToProps = state => {
  const {devicesArray} = state.DeviceReducer;

  return {devicesArray};
};
connect(mapStateToProps)(PhoenixPacketMaker);
