import SharedStuffs from './SharedStuffs.js';
import {Utils, PacketMaker, debug_text} from './BleLayers/BleUtils.js';
import {Encryption} from './BleLayers/Encryption.js';
import * as BleTypes from './BleLayers/BleTypes.js';
import {HOOPARK_RESPS} from './BleLayers/BleTypes';
import {MacIdFormatter} from '../utils/tools';

export default class BleProtocol3 {
  constructor() {
    this.bleLayers = new SharedStuffs().getBluetooth();
    this.bleManager = this.bleLayers.getBleManager();
    this.bleScanner = this.bleLayers.getBleScanner();
    this.bleSendCommand = this.bleLayers.getBleSendCommand();
    this.bleState = this.bleLayers.getBleState();
    this.packetMaker = new PacketMaker();
    this.encryption = new Encryption();
    this.deviceId = null;
    this.response = null;
    this._busy = false;
  }

  /**
   * disconnects from the connected device
   **/
  disconnect = (callback = _ => {}) => {
    this._busy = true;
    this.bleState
      .disconnect()
      .then(resp => {
        // console.log('disconnect callback: %', resp);
        this._busy = false;
        callback();
      })
      .catch(error => {
        // console.log('disconnect callback error: %', err);
        this._busy = false;
        callback();
      });
  };

  justScanAndReturn = (callback = null, errorHandler = null) => {
    this._busy = true;
    this.bleScanner
      .startScan({
        checkBleState: true,
      })
      .then(device => {
        this._busy = false;
        device = device[1];
        callback({device_id: device.id, device_name: device.name});
      })
      .catch(err => {
        this._busy = false;
        errorHandler(err);
      });
  };

  startScan = (options = {}) => {
    return new Promise((resolve, reject) => {
      if (this._busy) {
        reject('BUSY');
        return;
      }
      this.bleScanner
        .startScan(options)
        .then(res => resolve(res))
        .catch(err => reject(err));
    });
  };

  findRealDeviceId = deviceId => {
    deviceId = deviceId.split(/(\d\w)*[\-\+\\\/\:]+(\d\w)*/m).join('');
    debug_text('yo deviceId = %', deviceId);
    let realDeviceId = new SharedStuffs().getReference(deviceId);
    // console.log('real dev ID:', realDeviceId);
    let permissionDenied = false;
    return new Promise((resolve, reject) => {
      if (realDeviceId == null) {
        this.bleScanner
          .startScan({
            timeout: 8 * 1000,
            mode: BleTypes.LISTENER_TYPES.MeetCondition,
            condition: obj => {
              // console.log('isnide scan obj:', obj);
              if (
                obj
                  .toString()
                  .includes('Device is not authorized to use BluetoothLE') ||
                obj.toString().includes('Cannot start scanning operation')
              ) {
                permissionDenied = true;
              }
              if (
                !this.bleScanner.isHoomi(obj, [
                  '3Rel',
                  'hoom',
                  'rom',
                  '1Rel',
                  'lock',
                  'chod',
                ])
              )
                return false;

              let name = obj[1].name;
              // console.log('find real dev func name: ', name);
              let id = name.split(/(.*)[\+\-]+(.*)/)[2];
              // console.log('find real dev func id: ', id);
              debug_text(
                'are they equal? % == % ? --> %',
                deviceId,
                id,
                deviceId == id,
              );
              return deviceId == id;
            },
          })
          .then(res => {
            // console.log('scan response:', res);
            let device = res[1];
            realDeviceId = device.id;
            new SharedStuffs().addReference(deviceId, realDeviceId);
            resolve(realDeviceId);
          })
          .catch(err => {
            // console.log('scan err:', err);
            reject(permissionDenied ? 'BLE_Permission_Denied' : err);
          });
      } else {
        resolve(realDeviceId);
      }
    });
  };

  sendHooparkCommand = (options = {}) => {
    this._busy = true;
    let {timeout = 5 * 1000, deviceId = null, command = ''} = options;
    return new Promise((resolve, reject) => {
      if (deviceId == null || command == '') {
        this._busy = false;
        reject('Bad Input');
        return false;
      }
      // debug_text('deviceId: %, command: %', deviceId, command);
      this.findRealDeviceId(deviceId)
        .then(deviceId => {
          this.deviceId = deviceId;
          return this.bleSendCommand.sendCommand(
            {timeout: timeout, command: command},
            deviceId,
          );
        })
        .then(res => {
          // debug_text('device resp: %', res);
          return this.packetMaker.evaluateResponse(res);
        })
        .then(obj => {
          let {response, byteArray} = obj;
          // debug_text('receved value is %', JSON.stringify(obj));
          if (response != HOOPARK_RESPS.OK) {
            this._busy = false;
            reject(response);
          } else {
            this._busy = false;
            resolve(HOOPARK_RESPS.OK);
          }
        })
        .catch(err => {
          // debug_text('error occured: %', err);
          this._busy = false;
          reject(err);
        });
    });
  };
  doTheJobPro = (ress = null, rejj = null, properties = {}, ...args2) => {
    let args = [properties];
    args.push(...args2);
    return new Promise((resolve, reject) => {
      if (ress) resolve = ress;
      if (rejj) reject = rejj;
      this.doTheJob
        .apply(null, args)
        .then(res => resolve(res))
        .catch(err => {
          // console.log('error inside do the job pro: --%--', err);
          if (err == 'BAD INPUT') {
            let ss = [resolve, reject];
            ss.push(...args);
            return this.doTheJobPro.apply(null, ss);
          }
          return reject(err);
        });
    });
  };
  checkBLEState = () => {
    let state = this.bleState.getState();
    return state;
  };
  monitorLockIsDisconnected = () => {
    return this.bleManager;
  };
  phoenixDoTheJob = (...args) => {
    let peripheral;
    if (!args[0].includes(':')) {
      peripheral = MacIdFormatter.returnMacFormat(args[0]);
    } else peripheral = args[0];
    this._busy = true;
    let deviceType = 'Phoenix';
    let sharedKey = args[1];
    let messageType = args[2];
    let authId = args[3];
    let commandId = args[4];
    let payload = args[5];
    let extraPayload = args[6];
    let procedureId = args[7];
    let parentId = args[8];
    let authData = args[9];
    // console.log('args: ', args);
    return new Promise((resolve, reject) => {
      this.findRealDeviceId(peripheral)
        .then(deviceId => {
          // console.log('finding dev: ', deviceId);
          this.deviceId = deviceId;
          this.bleSendCommand
            .phoenixSendCommand(
              {},
              deviceId,
              deviceType,
              sharedKey,
              messageType,
              authId,
              commandId,
              payload,
              extraPayload,
              procedureId,
              parentId,
              authData,
            )
            .then(res => {
              // console.log('second resolve:', res);
              // console.log('res in ble protocol:', res);
              // debug_text(
              //   'all listeners have been invoked in phoenix, res=[%]',
              //   res,
              // );
              this._busy = false;
              resolve(res);
            })
            .catch(err => {
              // debug_text('error occured: [%]', err);
              // console.log('error occured: [%]', err);
              this._busy = false;
              reject(err);
              if (this.bleState.getState() === BleTypes.BLE_STATES.Connected)
                this.bleState.disconnect();
            });
        })
        .catch(err => {
          // console.log('cannot find the real device id in phoenix do the job', err);
          this._busy = false;
          // if (err == 'Timeout') {
          //   resolve(242);
          // } else {
          reject(err);
          // }
        });
    });
  };
  /**
   * applying the encryption layer to the ble procedure
   * arguments are as follow:
   *   deviceId, password, uid, cmd1, cmd2, suid, cmd3, cmd4
   * returns {Promise}
   * TODO
   **/
  doTheJob = (properties = {}, ...args) => {
    this._busy = true;
    while (args.length < 8) {
      args.push(null);
    }
    let {
      deviceId = args[0],
      password = args[1],
      uid = args[2],
      cmd1 = args[3],
      cmd2 = args[4],
      suid = args[5],
      cmd3 = args[6],
      cmd4 = args[7],
      callback = () => {},
      listenCount = 0,
      timeout = 5 * 1000,
      resolver = () => {},
    } = properties;
    // new NestedPrinter().print(args);

    return new Promise((resolve, reject) => {
      this.findRealDeviceId(deviceId)
        .then(deviceId => {
          this.deviceId = deviceId;
          this.bleSendCommand
            .sendCommand(
              {},
              deviceId,
              password,
              uid,
              BleTypes.BLE_COMMANDS.Authentication,
              cmd2,
              suid,
              cmd3,
              cmd4,
            )
            .then(res => {
              // console.log('after auth');
              return this.packetMaker.evaluateResponse(
                res,
                BleTypes.DEVICE_RESPS.Authentication,
              );
            })
            .then(obj => {
              let {response, byteArray} = obj;
              // console.log('receved value is %', byteArray.toString());
              return this.bleSendCommand.sendCommand(
                {
                  hash: this.encryption.getEncryptionArray(
                    Utils.constructUnsignedInteger(byteArray),
                  ),
                  state: BleTypes.BLE_SEND_COMMAND_STATE.DiscoverServices,
                },
                deviceId,
                password,
                uid,
                cmd1,
                cmd2,
                suid,
                cmd3,
                cmd4,
              );
            })
            .then(res => {
              // console.log('after discover');
              return this.packetMaker.evaluateResponse(res);
            })
            .then(obj => {
              let {response, listenerCnt, byteArray} = obj;
              this.responseByteArray = byteArray;
              this.response = response;
              // console.log('byteArray: %', byteArray);
              // debug_text('going to listen % times', listenCount);
              if (listenCount) {
                // this.response = BleTypes.RESP_TYPES.OK;
                return this.bleSendCommand.listen({
                  callback: res => {
                    // console.log("res tooye callback to the job" + res);
                    // let hexstring = this.packetMaker.getHexStringResponse(res);
                    // let responseObject = this.packetMaker.evaluateResponse(res);
                    // this.response = responseObject.response;
                    // debug_text('callback called, res = [%]', res);
                    // new NestedPrinter().print(res);
                    callback(res);
                  },
                  timeout: timeout,
                  listenerCnt: listenCount,
                  resolver: resolver,
                });
              } else {
                return this.response;
              }
            })
            .then(res => {
              // console.log('all listeners have been invoked, res=[%]', res);
              this._busy = false;
              resolve(this.response);
            })
            .catch(err => {
              // console.log('error occured: [%]', err);
              this._busy = false;
              reject(err);
              if (this.bleState.getState() === BleTypes.BLE_STATES.Connected)
                this.bleState.disconnect();
            });
        })
        .catch(err => {
          // console.log('cannot find the real device id in legacy do the job', err);
          this._busy = false;
          // if (err == 'Timeout') {
          //   resolve(242);
          // } else {
          reject(err);
          // }
        });
    });
  };
}
