/**
 * @author: Hoom Dev Team
 * BLE Layer that provides several classes
 */

import {BleManager} from 'react-native-ble-plx';
import {InteractiveFunction} from './InteractiveFunction.js';
import * as BleTypes from './BleTypes.js';
import * as phoenixBlueTypes from '../PhoenixTypes';
import {DeviceEventEmitter} from 'react-native';
import {
  PacketMaker,
  PhoenixPacketMaker,
  debug_text,
  B64,
  Utils,
} from './BleUtils.js';

class BleState extends InteractiveFunction {
  constructor(bleLayers) {
    super({name: 'BLE STATE CHECKER'});
    this.bleLayers = bleLayers;
    this.manager = this.bleLayers.getBleManager();
    this.connectedDeviceId = null;
    this._connectedDevice = null;
    this._currentState = BleTypes.BLE_STATES.Unknown;
    this._onDeviceDisconnected = null;

    //  subscription for checking the changing states in the app
    this.subscription = this.manager.onStateChange(state => {
      this._currentState = state;
      if (state !== BleTypes.BLE_STATES.PoweredOn) {
        debug_text('BLE STATE %', state);
      }
    }, true);
  }

  /**
   * returns the state of the BLE
   **/
  getState = () => {
    return this._currentState;
  };

  /**
   * disconnecting from the connected peripheral
   *
   * @return  {Promise}  returns the disconnected device as a result
   */
  disconnect = () => {
    return new Promise((resolve, reject) => {
      if (this.connectedDeviceId !== null) {
        return this.wrapPromise(
          {
            f: this.manager.cancelDeviceConnection,
            that: this.manager,
            timeout: 10 * 1000,
          },
          this.connectedDeviceId,
        )
          .then(res => {
            // console.log('disconnect from mac id:', this.connectedDeviceId);
            // console.log('resolve res in disconnect:', res);
            this._connectedDevice = null;
            this._currentState = BleTypes.BLE_STATES.Disconnected;
            this._onDeviceDisconnected = null;
            resolve('OK');
          })
          .catch(err => {
            // console.log('err reject in disconnect:', err);
            reject(err);
          });
      } else {
        // console.log('we dont have any connected device');
        return reject('bad bitch');
      }
    });
  };

  /**
   * returns the connected device
   **/
  getDevice = () => {
    return this._connectedDevice;
  };

  /**
   * set the new connection to the {device} when stablished
   * maybe it's risky on some andoid devices WARNING
   **/
  setConnection = device => {
    this.connectedDeviceId = device.id;
    this._connectedDevice = device;
    this._currentState = BleTypes.BLE_STATES.Connected;
    debug_text('[%] is connected!', this.connectedDeviceId);
    if (this._onDeviceDisconnected && 'remove' in this._onDeviceDisconnected) {
      return;
    }
    debug_text('assigning new subscription for onDisconnectedListener');
    this._onDeviceDisconnected = this.manager.onDeviceDisconnected(
      this.connectedDeviceId,
      () => {
        debug_text('[%] is disconnected!', this.connectedDeviceId);
        if (
          this._onDeviceDisconnected &&
          'remove' in this._onDeviceDisconnected
        ) {
          debug_text(
            'goint to remove the subscription of %',
            this.connectedDeviceId,
          );
          this._onDeviceDisconnected.remove();
          this._onDeviceDisconnected = null;
        }
        if (this._currentState === BleTypes.BLE_STATES.Connected)
          this._currentState = BleTypes.BLE_STATES.Disconnected;
      },
    );
  };

  /**
   * check the state of BLE and turn it on if it were off
   *
   * @return  {Promise}  promise that returns whenever device's BLE is turned on
   */
  checkStateAndTurnItOn = () => {
    let on = false;
    // console.log('inside turn it on');
    return new Promise((resolve, reject) => {
      this.wrapPromise({
        f: this.manager.state,
        timeout: 1500,
        that: this.manager,
      })
        .then(resp => {
          resp = resp[0];
          // console.log('ble turn it on response:', resp);
          // new NestedPrinter().print(resp);
          if (resp === BleTypes.BLE_STATES.PoweredOn) {
            resolve();
          } else if (resp === BleTypes.BLE_STATES.PoweredOff) {
            this.wrapPromise({
              f: this.manager.enable,
              timeout: 3000, //   3 seconds wait for turning BLE on
              that: this.manager,
            }).then(_ => {
              // debug_text('BLE 2');
              // console.log('BLE 2: ');
              resolve();
            });
          } else reject(resp);
        })
        .catch(err => {
          // console.log('in catch err turn it on', err);
          reject(err);
        });
    });
  };
}

class BleScanner extends InteractiveFunction {
  isHoomi = (obj, namesArray = ['3Rel']) => {
    // console.log('is hoomi func obj:', obj);
    // console.log('is hoomi func obj len:', obj.length);
    // console.log('is hoomi func obj[0]:', obj[0]);
    // console.log('is hoomi func obj[1]:', obj[1]);
    // console.log('is hoomi func array:', namesArray);
    if (!obj || obj.length < 2) return false;
    if (obj[0]) return false;
    let device = obj[1];
    if (device && 'name' in device && typeof device.name === 'string') {
      // console.log('is hoomi inside if');
      let res = false;
      for (let name of namesArray) {
        res |= device.name.includes(name);
      }
      return res;
    }
    return false;
  };

  /**
   *  inactivating scan and also all of the callbacks and promises that left
   *	alive
   **/
  stopScan = () => {
    this.makeInactive();
    this.manager.stopDeviceScan();
  };

  /**
   * starting scan
   * {options}:
   * 		{timeout}
   * 		{mode}:	should be on of {LISTENER_TYPES}.
   * 		{condition}: the condition that if met, that device
   * 		will be returned as the desired one.
   * 		{checkBleState}: if set to true, it will check whether
   * 		the phone's BLE is on or off, and also turn it on if it were off.
   *
   * @return  {Promise}  returns (error, device) or [..., (error, device)] that have been found
   */
  startScan = (options = {}) => {
    this.makeActive();
    let {
      timeout = 5 * 1000,
      mode = BleTypes.LISTENER_TYPES.MeetCondition,
      condition = obj => {
        return this.isHoomi(obj);
      },
      errorCondition = obj => {
        return (
          obj &&
          Object.constructor.toString.call(obj) === '[object Array]' &&
          obj[0]
        );
      },
      checkBleState = false,
    } = options;

    debug_text('(mode, timeout) = (%, %)', mode, timeout);
    // console.log(condition);
    return new Promise((resolve, reject) => {
      const subscription = this.manager.onStateChange(state => {
        // console.log('changed bluetooth state inside scan: ', state);
        if (state === 'PoweredOn') {
          let uniqifyList = devices => {
            let _map = {};
            for (let devicePair of devices) {
              if (devicePair[0]) continue;
              let device = devicePair[1];
              if (_map.hasOwnProperty(device.id)) continue;
              _map[device.id] = device;
              debug_text('added this: %', device.name);
            }
            let deviceList = [];
            for (let key in _map) {
              deviceList.push(_map[key]);
            }
            return deviceList;
          };

          let tempDevice = this.bleState.getDevice();
          if (
            this.bleState.getState() === BleTypes.BLE_STATES.Connected &&
            condition([false, tempDevice])
          ) {
            // console.log('WATAFAK!');
            if (mode == BleTypes.LISTENER_TYPES.FindAll) {
              return resolve([[null, tempDevice]]);
            } else return resolve([null, tempDevice]);
          }
          if (checkBleState) {
            this.bleState
              .checkStateAndTurnItOn()
              .then(_ => {
                return this.wrapListener(
                  {
                    func: this.manager.startDeviceScan,
                    timeout: timeout,
                    listeners: [2],
                    that: this.manager,
                    mode: mode,
                    condition: condition,
                  },
                  null,
                  {allowDuplicates: false},
                  null,
                );
              })
              .then(obj => {
                // console.log("tooye resolve oomadim!!");
                this.stopScan();
                if (mode == BleTypes.LISTENER_TYPES.FindAll)
                  obj = uniqifyList(obj);
                resolve(obj);
              })
              .catch(err => {
                // console.log("error: " + err);
                this.stopScan();
                reject(err);
              });
          } else {
            this.wrapListener(
              {
                func: this.manager.startDeviceScan,
                timeout: timeout,
                listeners: [2],
                that: this.manager,
                mode: mode,
                condition: condition,
              },
              null,
              {allowDuplicates: false},
              null,
            )
              .then(obj => {
                this.stopScan();
                if (mode == BleTypes.LISTENER_TYPES.FindAll)
                  obj = uniqifyList(obj);
                resolve(obj);
              })
              .catch(err => {
                this.stopScan();
                reject(err);
              });
          }
          subscription.remove();
        }
      }, true);
    });
  };

  toString = () => {
    return 'SHANBALILE6 !';
  };

  constructor(bleLayers) {
    super({name: 'BLE SCANNER'});
    this.bleLayers = bleLayers;
    this.manager = this.bleLayers.getBleManager();
    this.bleState = this.bleLayers.getBleState();
  }
}

class BleSendCommand extends InteractiveFunction {
  serviceUUID = '00001523-0000-1000-8000-00805f9b34fb';
  readCharacteristicUUID = '1525';
  writeCharacteristicUUID = '1524';

  setListener = (name, callback) => {
    switch (name) {
      case 'onChangedState':
        this.onChangedState = () => {
          if (this.isActive()) {
            callback(this.getState());
          }
        };
        break;

      case 'onPacketBuilt':
        this.onPacketBuilt = (rawArray, hashedArray) => {
          if (this.isActive()) {
            callback({
              rawArray: rawArray,
              hashedArray: hashedArray,
            });
          }
        };
        break;
    }
  };

  constructor(bleLayers) {
    super({name: 'BLE SENDER'});
    this.bleLayers = bleLayers;
    this.manager = this.bleLayers.getBleManager();
    this.bleState = this.bleLayers.getBleState();
    this.bleScanner = this.bleLayers.getBleScanner();
    this.phoenixPacketMaker = null;
    this.goForwardData = 0;
    this.firstTimeGoForward = true;
    this.onChangedState = () => {};
    this._rssi = null;
    this.onPacketBuilt = () => {};
    this.initFunction();
    debug_text('<< BleSendCommand constructor >>');
  }

  initFunction = () => {
    this.phoenixPacketMaker = null;
    this.goForwardData = 0;
    this.firstTimeGoForward = true;

    this._didScan = false;
    this._sendCommandState = null;
    this._buffer = null;
    this._errorBuffer = '';
    this._counter = 0;
    this.resolve = null;
    this.reject = null;
  };

  initFlow = procedure => {
    switch (procedure) {
      case BleTypes.FLOWS.MainFlow:
        this.bleFlow = {
          afterTimeout: BleTypes.BLE_SEND_COMMAND_STATE.ScanForDevice,
          retryScan: BleTypes.BLE_SEND_COMMAND_STATE.ScanForDevice,
          alreadyConnected: BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices,
          // afterDiscoverServices: BleTypes.BLE_SEND_COMMAND_STATE.ReadRssi,
          // afterDiscoverServices: BleTypes.BLE_SEND_COMMAND_STATE.DummyRead,
          afterDiscoverServices: BleTypes.BLE_SEND_COMMAND_STATE.DummyRead,
          afterReadRssi: BleTypes.BLE_SEND_COMMAND_STATE.DummyRead,
          afterDummyRead:
            BleTypes.BLE_SEND_COMMAND_STATE.MonitorForNotification,
          afterDummyReadReject:
            BleTypes.BLE_SEND_COMMAND_STATE.MonitorForNotification,
        };
        this.timeouts = {
          retriesTimeout: 3,
          retriesDisconnected: 10,
          retriesScan: 2,
        };
        break;
    }
  };

  setState = state => {
    this._sendCommandState = state;
  };

  getState = () => {
    return this._sendCommandState;
  };

  getRssi = () => {
    return this._rssi;
  };

  /**
   * The process of sending constructed packet to
   * BLE module and recieving possible responses
   *
   * @return  {Promise}  returns wrapListener that listens
   * to devices possible responses
   */
  sendingProcedure = (bufferIdx = 0) =>
    new Promise((resolve, reject) => {
      if (this.resolve === null) this.resolve = resolve;
      if (this.reject === null) this.reject = reject;
      debug_text('in the sendingProcedure, state: [%]', this.getState());
      // console.log(
      //     'in the sendingProcedure, state: [' + this.getState() + ']'
      // );
      this.onChangedState();
      if (this.getState() === BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError)
        debug_text('error is [%]', this._errorBuffer);
      // console.log('error is: [' + this._errorBuffer + ']');
      switch (this.getState()) {
        case BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError:
          // console.log('error:', this._errorBuffer);
          let error = this._errorBuffer;
          if (error && error.toString().includes('Timeout')) {
            if (this._counter < this.timeouts.retriesTimeout) {
              this._counter++;
              // this.setState(BleTypes.BLE_SEND_COMMAND_STATE.ScanForDevice);
              this.setState(this.bleFlow.afterTimeout);
              return this.sendingProcedure();
            } else {
              this.shuffleHash();
              return this.reject(BleTypes.RESP_TYPES.CommunicationError);
            }
          }
          if (
            error &&
            (error.toString().includes('was disconnected') ||
              error.toString().includes('is disconnected') ||
              error.toString().includes('Operation timed out') ||
              error.toString().includes('is not connected')) &&
            this._counter < this.timeouts.retriesDisconnected
          ) {
            this._counter++;
            if (this._counter == this.timeouts.retriesScan) {
              // this.setState(BleTypes.BLE_SEND_COMMAND_STATE.ScanForDevice);
              this.setState(this.bleFlow.retryScan);
              return this.sendingProcedure();
            }
            this.setState(BleTypes.BLE_SEND_COMMAND_STATE.ConnectToDevice);
            return this.sendingProcedure();
          }
          if (error && error.toString().includes('already connected')) {
            // this.setState(BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices);
            this.setState(this.bleFlow.alreadyConnected);
            return this.sendingProcedure();
          }
          if (error == phoenixBlueTypes.STATUS_CODE.INVALID_AUTH) {
            return this.reject(phoenixBlueTypes.STATUS_CODE.INVALID_AUTH);
          }
          this.shuffleHash();
          if (this._didScan) return this.reject(BleTypes.RESP_TYPES.NotInRange);
          return this.reject(BleTypes.RESP_TYPES.UnkownError);
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.TurnBleOn:
          this.bleState
            .checkStateAndTurnItOn()
            .then(_ => {
              this.setState(BleTypes.BLE_SEND_COMMAND_STATE.ConnectToDevice);
              return this.sendingProcedure();
            })
            .catch(err => {
              //  if can't turn on the bluetooth, reject immediatly
              this.shuffleHash();
              return this.reject(err);
            });
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.ScanForDevice:
          this._didScan = true;
          this.bleScanner
            .startScan({
              timeout: 3 * 1000,
              condition: obj => {
                if (
                  !this.bleScanner.isHoomi(obj, [
                    '3Rel',
                    'hoom',
                    'roma',
                    '1Rel',
                    'lock',
                    'chod',
                  ])
                )
                  return false;
                return obj[1].id === this.deviceId;
              },
            })
            .then(device => {
              device = device[1];
              this.setState(BleTypes.BLE_SEND_COMMAND_STATE.ConnectToDevice);
              return this.sendingProcedure();
            })
            .catch(_ => {
              this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
              this._errorBuffer = _;
              return this.sendingProcedure();
            });
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.ConnectToDevice:
          debug_text('connecting to %', this.deviceId);
          // ensure scanning is stopped before attempting connection
          try {
            if (this.manager && this.manager.stopDeviceScan) this.manager.stopDeviceScan();
          } catch (e) {
            debug_text('stopDeviceScan error: %', e);
          }
          // initialize retry counters if needed
          if (typeof this._connectRetries === 'undefined') this._connectRetries = 0;
          if (typeof this._triedAutoConnect === 'undefined') this._triedAutoConnect = false;
          this.wrapPromise(
            {
              f: this.manager.connectToDevice,
              timeout: 10 * 1000,
              that: this.manager,
            },
            this.deviceId,
            {autoConnect: false},
          )
            .then(obj => {
              // connectToDevice may return the device or an array with device as first element
              let device = Array.isArray(obj) ? obj[0] : obj;
              if (!device || !device.id) {
                throw 'NoDeviceReturned';
              }
              this.bleState.setConnection(device);
              this.deviceId = device.id;
              // reset retry flags on success
              this._connectRetries = 0;
              this._triedAutoConnect = false;
              // attempt to request a higher MTU on platforms that support it (best-effort)
              try {
                if (this.manager && this.manager.requestMTU) {
                  this.manager.requestMTU(this.deviceId, 256).catch(() => {});
                }
              } catch (e) {
                /* ignore */
              }
              this.setState(BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices);
              return this.sendingProcedure();
            })
            .catch(_err => {
              debug_text('connect error: %', _err);
              // small retry loop: try a couple of times with short delay (useful for flaky connections)
              if (this._connectRetries < 2) {
                this._connectRetries++;
                setTimeout(() => {
                  this.setState(BleTypes.BLE_SEND_COMMAND_STATE.ConnectToDevice);
                  return this.sendingProcedure();
                }, 700);
                return;
              }
              // if retries exhausted, try a final connect with autoConnect:true (Android helpful)
              if (!this._triedAutoConnect) {
                this._triedAutoConnect = true;
                this.wrapPromise(
                  {
                    f: this.manager.connectToDevice,
                    timeout: 15 * 1000,
                    that: this.manager,
                  },
                  this.deviceId,
                  {autoConnect: true},
                )
                  .then(obj2 => {
                    let device2 = Array.isArray(obj2) ? obj2[0] : obj2;
                    if (!device2 || !device2.id) {
                      throw 'NoDeviceReturnedAuto';
                    }
                    this.bleState.setConnection(device2);
                    this.deviceId = device2.id;
                    this._connectRetries = 0;
                    this.setState(BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices);
                    return this.sendingProcedure();
                  })
                  .catch(errFinal => {
                    debug_text('autoConnect final error: %', errFinal);
                    this._triedAutoConnect = false;
                    this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
                    this._errorBuffer = errFinal;
                    return this.sendingProcedure();
                  });
                return;
              }
              // otherwise mark encountered error
              this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
              this._errorBuffer = _err;
              return this.sendingProcedure();
            });
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices:
          this.wrapPromise(
            {
              f: this.manager.discoverAllServicesAndCharacteristicsForDevice,
              timeout: 9 * 1000,
              that: this.manager,
            },
            this.deviceId,
          )
            .then(_ => {
              // console.log('inside discover');
              // this.setState(BleTypes.BLE_SEND_COMMAND_STATE.ReadRssi);
              this.setState(this.bleFlow.afterDiscoverServices);
              return this.sendingProcedure();
            })
            .catch(_ => {
              // console.log('inside err discover');
              this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
              this._errorBuffer = _;
              return this.sendingProcedure();
            });
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.ReadRssi:
          this.wrapPromise(
            {
              f: this.manager.readRSSIForDevice,
              timeout: 9 * 1000,
              that: this.manager,
            },
            this.deviceId,
          )
            .then(obj => {
              this._rssi = obj[0].rssi;
              // this.setState(BleTypes.BLE_SEND_COMMAND_STATE.DummyRead);
              this.setState(this.bleFlow.afterReadRssi);
              return this.sendingProcedure();
            })
            .catch(_ => {
              this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
              this._errorBuffer = _;
              return this.sendingProcedure();
            });
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.DummyRead:
          this.wrapPromise(
            {
              f: this.manager.readCharacteristicForDevice,
              timeout: 9 * 1000,
              that: this.manager,
            },
            this.deviceId,
            this.serviceUUID,
            this.readCharacteristicUUID,
          )
            .then(_ => {
              // debug_text('DUMMY RECIEVED: %', JSON.stringify(_));
              // this.setState(
              //   BleTypes.BLE_SEND_COMMAND_STATE.MonitorForNotification
              // );
              this.setState(this.bleFlow.afterDummyRead);
              return this.sendingProcedure();
            })
            .catch(_ => {
              debug_text('DUMMY REJECTED: %', _);
              // TODO
              // this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
              // this._errorBuffer = _;

              // this.setState(BleTypes.BLE_SEND_COMMAND_STATE.MonitorForNotification);
              this.setState(this.bleFlow.afterDummyReadReject);
              return this.sendingProcedure();
            });
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.MonitorForNotification:
          // console.log('protocolType:', this.protocolType);
          if (this.protocolType == 'Phoenix') {
            this.goForwardData = 0;
            this.firstTimeGoForward = true;
            this.manager.monitorCharacteristicForDevice(
              this.deviceId,
              this.serviceUUID,
              this.readCharacteristicUUID,
              (error, characteristic) => {
                // console.log('monitor char:', characteristic);
                // console.log('monitor error:', error);
                if (characteristic) {
                  // console.log('inside monitor~~~~~~~~~', characteristic.value);
                  let value = characteristic.value;
                  // console.log('value:', value);
                  let packet = new B64().base64ToByteArray(value);
                  // console.log('packet:', packet);
                  let finalMessage =
                    this.phoenixPacketMaker.incomingPhoenixMessage(packet);
                  // console.log('finalMessage:', finalMessage);
                  if (finalMessage) {
                    this.phoenixPacketMaker
                      .incomingMessageHandler(finalMessage)
                      .then(response => {
                        // console.log('next msg args:', response);
                        if (response.isDone) {
                          this.goForwardData = 0;
                          this.firstTimeGoForward = false;
                          // console.log('resolve kon!!!!', response.response);
                          this.resolve(response.response);
                        } else if (response.goForward) {
                          //TODO:
                          // console.log('listener emit');
                          if (this.firstTimeGoForward) {
                            this.goForwardData += 0.5;
                            this.firstTimeGoForward = false;
                          } else {
                            this.goForwardData += 1;
                          }
                          DeviceEventEmitter.emit(
                            'goForward',
                            this.goForwardData,
                          );
                        } else if (response.persisted) {
                          // console.log('listener for persisted data');
                          DeviceEventEmitter.emit(
                            'persistedData',
                            response.response,
                          );
                        } else {
                          let res =
                            this.phoenixPacketMaker.createPhoenixMessage(
                              response.messageType,
                              response.authId,
                              response.commandId,
                              response.payload,
                              null,
                              null,
                              null,
                              null,
                              true,
                            );
                          // console.log('createPhoenixMessage on buffer:', res);
                          this._buffer = res;
                          this.setState(BleTypes.BLE_SEND_COMMAND_STATE.Write);
                          return this.sendingProcedure();
                        }
                      })
                      .catch(err => {
                        // console.log('incoming msg handler err:', err);
                        this.setState(
                          BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError,
                        );
                        this._errorBuffer = err;
                        return this.sendingProcedure();
                      });
                  }
                }
              },
            );
            // console.log('chandbar?????');
            this.setState(BleTypes.BLE_SEND_COMMAND_STATE.Write);
            return this.sendingProcedure();
          } else {
            // console.log('monitor for legacy~~~~~~~~~~~~~~~~');
            this.wrapListener(
              {
                func: this.manager.monitorCharacteristicForDevice,
                timeoutEnabled: false,
                listeners: [3],
                that: this.manager,
                resolver: () => {
                  this.setState(BleTypes.BLE_SEND_COMMAND_STATE.Write);
                  // setTimeout(this.sendingProcedure, 2000);
                  this.sendingProcedure();
                },
                unsubscribeListener: subscription => {
                  if (subscription && 'remove' in subscription)
                    subscription.remove();
                },
              },
              this.deviceId,
              this.serviceUUID,
              this.readCharacteristicUUID,
              null,
            )
              .then(obj => {
                debug_text('LISTENER was invoked!', obj);
                // console.log('LISTENER have been invoked!');
                this.shuffleHash();
                this.resolve(obj);
              })
              .catch(_ => {
                this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
                this._errorBuffer = _;
                return this.sendingProcedure();
              });
          }
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.Write:
          // console.log('Buffer Array in write:', this._buffer);
          if (this.protocolType == 'Phoenix') {
            this.wrapPromise(
              {
                f: this.manager.writeCharacteristicWithResponseForDevice,
                timeout: 9 * 1000,
                that: this.manager,
              },
              this.deviceId,
              this.serviceUUID,
              this.writeCharacteristicUUID,
              this._buffer[bufferIdx],
            )
              .then(_ => {
                // console.log(
                //   'successfully wrote to the device, need to wait for callback',
                //   this._buffer[bufferIdx],
                // );
                // console.log(
                //   'successfully wrote to the device, need to wait for callback+++++++++++++++',
                //   _,
                // );
                if (this._buffer[bufferIdx + 1] !== undefined) {
                  // console.log('next index in writing:', bufferIdx + 1);
                  this.writeTimer = setTimeout(() => {
                    return this.sendingProcedure(bufferIdx + 1);
                  }, 50);
                } else {
                  // console.log('write is done!!!!');
                  this._buffer = null;
                  if (this.writeTimer != null && this.writeTimer != undefined) {
                    clearTimeout(this.writeTimer);
                  }
                }
              })
              .catch(error => {
                // console.log('Error wrote to the device', error);
                if (this.writeTimer != null && this.writeTimer != undefined) {
                  clearTimeout(this.writeTimer);
                }
                this._buffer = null;
                this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
                this._errorBuffer = error;
                return this.sendingProcedure();
              });
          } else {
            // console.log(
            //   'buffer+++++++++++',
            //   new B64().base64ToByteArray(this._buffer),
            // );
            this.wrapPromise(
              {
                f: this.manager.writeCharacteristicWithResponseForDevice,
                timeout: 9 * 1000,
                that: this.manager,
              },
              this.deviceId,
              this.serviceUUID,
              this.writeCharacteristicUUID,
              this._buffer,
            )
              .then(_ => {
                debug_text(
                  'successfully wrote to the device, need to wait for callback',
                );
              })
              .catch(_ => {
                this.setState(BleTypes.BLE_SEND_COMMAND_STATE.EncounteredError);
                this._errorBuffer = _;
                return this.sendingProcedure();
              });
          }
          break;
        case BleTypes.BLE_SEND_COMMAND_STATE.GiveUp:
          this.reject(BleTypes.RESP_TYPES.Timeout);
          break;
      }
    });

  /**
   * function for sending data to BLE module, according
   * to Hoom Protocol v2
   *
   * @return  {Promise}  returns response of the BLE device when
   * recieved
   */
  sendCommand = (options = {}, ...args) => {
    // console.log('inside send command');
    let {
      state = BleTypes.BLE_SEND_COMMAND_STATE.ConnectToDevice,
      hash = [0, 0, 0, 0],
      procedureFlow = BleTypes.FLOWS.MainFlow,
      command = '',
    } = options;
    this.protocolType = 'legacy';
    this.shuffleHash();
    this.initFunction();
    this.initFlow(procedureFlow);
    let obj;
    if (command == '') {
      obj = new PacketMaker({hash: hash}).getPacket.apply(null, args);
    } else {
      obj = {
        base64: new B64().stringToBase64(command),
        rawArray: Utils.stringToByteArray(command),
      };
    }
    this._buffer = obj.base64;
    this.onPacketBuilt(obj.rawArray, obj.hashedArray);
    debug_text('======== %, % --> %', obj.rawArray.toString(), 1, 10);
    // console.log('state before procedure:', this.bleState.getState());
    if (this.bleState.getState() === BleTypes.BLE_STATES.Connected) {
      // console.log('miri discover koni');
      state = BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices;
    }
    if (this.bleState.getState() === BleTypes.BLE_STATES.PoweredOff) {
      // console.log('miri roshan koni');
      state = BleTypes.BLE_SEND_COMMAND_STATE.TurnBleOn;
    }
    this.setState(state);
    this.deviceId = args[0];

    return this.sendingProcedure();
  };

  phoenixSendCommand = (options = {}, ...args) => {
    let {
      state = BleTypes.BLE_SEND_COMMAND_STATE.ConnectToDevice,
      hash = [0, 0, 0, 0],
      procedureFlow = BleTypes.FLOWS.MainFlow,
      command = '',
    } = options;
    this.protocolType = 'legacy';
    this.shuffleHash();
    this.initFunction();
    this.initFlow(procedureFlow);
    let sharedKeyB64ToByteArray = new B64().base64ToByteArray(
      args[2] ? args[2] : 'none',
    );
    this.phoenixPacketMaker = new PhoenixPacketMaker(sharedKeyB64ToByteArray);
    let obj = this.phoenixPacketMaker.createPhoenixMessage(
      args[3],
      args[4],
      args[5],
      args[6],
      args[7],
      args[8],
      args[9],
      args[10],
      true,
    );
    // .then(obj => {
    this._buffer = obj;
    // console.log('buffer in phoenixSendCommand:', this._buffer);
    // console.log('state before procedure:', this.bleState.getState());
    if (this.bleState.getState() === BleTypes.BLE_STATES.Connected)
      state = BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices;
    if (this.bleState.getState() === BleTypes.BLE_STATES.PoweredOff)
      state = BleTypes.BLE_SEND_COMMAND_STATE.TurnBleOn;
    this.setState(state);
    this.deviceId = args[0];
    this.protocolType = args[1];
    // console.log(
    //   'ble send command packs:',
    //   this._buffer,
    //   this.protocolType,
    //   this.deviceId,
    //   this.bleState.getState(),
    // );
    return this.sendingProcedure();
    // })
    // .catch((err) => {
    //   console.log('catch inside createPhoenixMessage in phoenixSendCommand', err);
    // });
  };

  /**
   * function for listening to callbacks of the BLE notification
   * @return {Promise} returns notified response as a callback, if all callbacks have
   * been invoked, it will return {RESP_TYPES.OK} as resolve method, otherwise it will return
   * {RESP_TYPES.Timeout} or any other appropriate error.
   **/
  listen = (options = {}) => {
    let {
      callback = () => {},
      timeout = 15 * 1000,
      listenerCnt = 1,
      resolver = () => {
        debug_text('monitor was set!');
      },
    } = options;

    return this.justListen(
      {
        listenCounts: listenerCnt,
        timeout: timeout,
        func: this.manager.monitorCharacteristicForDevice,
        that: this.manager,
        listeners: [3],
        resolver: () => {
          resolver();
        },
        unsubscribeListener: subscription => {
          if (subscription && 'remove' in subscription) subscription.remove();
        },
        callback: (errors, responses) => {
          callback([errors, responses]);
        },
      },
      this.deviceId,
      this.serviceUUID,
      this.readCharacteristicUUID,
      null,
    );
  };
}

class BleLayers {
  getBleScanner = () => {
    if (this.bleScanner) return this.bleScanner;
    this.bleScanner = new BleScanner(this);
    return this.bleScanner;
  };

  getBleSendCommand = () => {
    if ('BleSendCommand' in this.bleLayers)
      return this.bleLayers['BleSendCommand'];
    this.bleLayers['BleSendCommand'] = new BleSendCommand(this);
    return this.bleLayers['BleSendCommand'];
  };

  getBleState = () => {
    if ('BleState' in this.bleLayers) return this.bleLayers['BleState'];
    this.bleLayers['BleState'] = new BleState(this);
    return this.bleLayers['BleState'];
  };

  getBleManager = () => {
    if (this.bleManager) return this.bleManager;
    this.bleManager = new BleManager();
    return this.bleManager;
  };

  suspendBleLayers = () => {
    for (let layer of this.bleLayers) {
      if ('makeInactive' in layer) layer.makeInactive();
    }
  };

  constructor() {
    this._connectRetries = 0;
    this._triedAutoConnect = false;
    this.bleLayers = {};
    this.bleScanner = null;
    this.bleManager = null;
  }
}

module.exports = {
  BleLayers,
};
