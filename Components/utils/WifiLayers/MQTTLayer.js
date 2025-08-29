/**
 * @author: Hoom Dev Team
 * BLE Layer that provides several classes
 */
import Config from 'react-native-config';
import MQTT from 'sp-react-native-mqtt';
import * as MQTTTypes from './MQTTTypes.js';
import {DeviceEventEmitter} from 'react-native';
import {PhoenixPacketMaker, B64} from '../BleLayers/BleUtils';

class MQTTSendCommand {
  readTopic = 'device/r/';
  writeTopic = 'device/w/';

  constructor() {
    this.phoenixPacketMaker = null;
    this.client = null;
    this.goForwardData = 0;
    this.firstTimeGoForward = true;
    this.stablishListener = true;
    this.userName;
    this.password;
    this.clientId;
    this.peripheral;
    this.brokerURL;
    this.MQTTResponse;
    this.MQTTStatus;
    this.initFunction();
    // console.log('<< MQTTSendCommand constructor >>');
  }

  initFunction = () => {
    this._sendCommandState = null;
    this._buffer = null;
    this._errorBuffer = '';
    this.client = null;
    this.goForwardData = 0;
    this.userName = null;
    this.password = null;
    this.clientId = null;
    this.peripheral = null;
    this.brokerURL = null;
    this.resolve = null;
    this.reject = null;
    this.stablishListener = true;
  };

  setState = state => {
    this._sendCommandState = state;
  };

  getState = () => {
    return this._sendCommandState;
  };

  sendingProcedure = () =>
    new Promise((resolve, reject) => {
      if (this.resolve === null) this.resolve = resolve;
      if (this.reject === null) this.reject = reject;
      // console.log(
      //   '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~sending procedure~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      // );
      switch (this.getState()) {
        case MQTTTypes.MQTT_SEND_COMMAND_STATE.EncounteredError:
          let error = this._errorBuffer;
          return this.reject(error);
        case MQTTTypes.MQTT_SEND_COMMAND_STATE.ConnectToServer:
          // console.log(
          //   'mqqt procedure...',
          //   'mqtts://94.101.177.31:8883',
          //   this.clientId,
          //   this.userName,
          //   this.password,
          // );
          MQTT.createClient({
            uri: this.brokerURL,
            clientId: this.clientId,
            user: this.userName,
            pass: this.password,
            auth: true,
            tls: true,
          })
            .then(client => {
              this.client = client;
              this.setState(
                // MQTTTypes.MQTT_SEND_COMMAND_STATE.setOnCloseConnection,
                MQTTTypes.MQTT_SEND_COMMAND_STATE.setOnCloseConnection,
              );
              return this.sendingProcedure();
            })
            .catch(err => {
              // console.log('err inside connection:', err);
              this.setState(MQTTTypes.MQTT_SEND_COMMAND_STATE.EncounteredError);
              this._errorBuffer = err;
              return this.sendingProcedure();
            });
          break;
        case MQTTTypes.MQTT_SEND_COMMAND_STATE.setOnCloseConnection:
          this.client.on('closed', () => {
            // console.log('mqtt.event.closed');
            this.resolve({
              code: this.MQTTStatus,
              response: this.MQTTResponse,
            });
            // return this.reject('Connection closed!');
          });
          if (this.stablishListener) {
            this.setState(
              MQTTTypes.MQTT_SEND_COMMAND_STATE.setOnErrorConnection,
            );
            return this.sendingProcedure();
          }
          break;
        case MQTTTypes.MQTT_SEND_COMMAND_STATE.setOnErrorConnection:
          this.client.on('error', msg => {
            // console.log('mqtt.event.error:', msg);
            return this.reject(msg);
          });
          this.setState(MQTTTypes.MQTT_SEND_COMMAND_STATE.MonitorForMessage);
          return this.sendingProcedure();
        case MQTTTypes.MQTT_SEND_COMMAND_STATE.MonitorForMessage:
          // console.log('protocolType:', this.protocolType);
          //TODO: settime out for disconnect
          this.goForwardData = 0;
          this.firstTimeGoForward = true;
          this.client.on('message', msg => {
            // console.log('msg in sub:', msg);
            // this.resolve(msg);
            if (msg.data) {
              // console.log('inside monitor~~~~~~~~~', msg.data);
              let value = msg.data;
              let finalMessage = new B64().base64ToByteArray(value);
              if (finalMessage) {
                // console.log('final msg:', finalMessage);
                this.phoenixPacketMaker
                  .incomingMessageHandler(finalMessage)
                  .then(response => {
                    // console.log('next msg args:', response);
                    if (response.isDone) {
                      // console.log('resolve kon!!!!', response.response);
                      this.MQTTResponse = response.response;
                      this.MQTTStatus = response.response.status;
                      this.client.disconnect();
                      this.goForwardData = 0;
                      this.firstTimeGoForward = false;
                    } else if (response.goForward) {
                      //TODO:
                      // console.log('listener emit');
                      if (this.firstTimeGoForward) {
                        this.goForwardData += 0.5;
                        this.firstTimeGoForward = false;
                      } else {
                        this.goForwardData += 1;
                      }
                      DeviceEventEmitter.emit('goForward', this.goForwardData);
                    } else if (response.persisted) {
                      // console.log('listener for persisted data');
                      DeviceEventEmitter.emit(
                        'persistedData',
                        response.response,
                      );
                    } else {
                      let res = this.phoenixPacketMaker.createPhoenixMessage(
                        response.messageType,
                        response.authId,
                        response.commandId,
                        response.payload,
                        null,
                        null,
                        null,
                        null,
                        false,
                      );
                      this._buffer = res;
                      // console.log('res returner inside monitor:', res);
                      return this.sendingProcedure();
                    }
                  })
                  .catch(err => {
                    // console.log('err inside incoming msg handler:', err);
                    this.setState(
                      MQTTTypes.MQTT_SEND_COMMAND_STATE.EncounteredError,
                    );
                    this._errorBuffer = err;
                    return this.sendingProcedure();
                  });
              }
            }
          });
          // console.log('chandbar?????');
          this.setState(MQTTTypes.MQTT_SEND_COMMAND_STATE.ConnectAndWrite);
          return this.sendingProcedure();
        case MQTTTypes.MQTT_SEND_COMMAND_STATE.ConnectAndWrite:
          // console.log('isnide connect and write', this.stablishListener);
          if (this.stablishListener) {
            this.client.on('connect', () => {
              // console.log('connected');
              this.client.subscribe(this.readTopic + this.peripheral, 1);
              this.client.publish(
                this.writeTopic + this.peripheral,
                this._buffer,
                1,
                false,
              );
            });
            this.setState(MQTTTypes.MQTT_SEND_COMMAND_STATE.Connect);
            return this.sendingProcedure();
          } else {
            this.client.publish(
              this.writeTopic + this.peripheral,
              this._buffer,
              1,
              false,
            );
          }
          break;
        case MQTTTypes.MQTT_SEND_COMMAND_STATE.Connect:
          this.client.connect();
          this.stablishListener = false;
          this.setState(MQTTTypes.MQTT_SEND_COMMAND_STATE.ConnectAndWrite);
          break;
      }
    });
  MQTTPhoenixSendCommand = (...args) => {
    let state = MQTTTypes.MQTT_SEND_COMMAND_STATE.ConnectToServer;
    this.initFunction();
    let sharedKeyB64ToByteArray = new B64().base64ToByteArray(
      args[5] ? args[5] : 'none',
    );
    // console.log('shared key:', sharedKeyB64ToByteArray);
    this.phoenixPacketMaker = new PhoenixPacketMaker(sharedKeyB64ToByteArray);
    // console.log('args[10]:', args[10]);
    let obj = this.phoenixPacketMaker.createPhoenixMessage(
      args[6],
      args[7],
      args[8],
      args[9],
      args[10],
      args[11],
      args[12],
      args[13],
      false,
    );
    // console.log('msg b64 after return:', obj);
    this.userName = args[0];
    this.password = args[1];
    this.clientId = args[2];
    this.peripheral = args[3];
    this.brokerURL = args[14];
    // console.log('broker url:', this.brokerURL);
    this._buffer = obj;
    // console.log('OBJ for sending:', this._buffer);
    this.setState(state);
    // console.log(
    //   'ble send command packs:',
    //   this._buffer,
    //   this.protocolType,
    //   this.deviceId,
    //   this.bleState.getState(),
    // );
    return this.sendingProcedure();
  };
}

module.exports = {
  MQTTSendCommand,
};
