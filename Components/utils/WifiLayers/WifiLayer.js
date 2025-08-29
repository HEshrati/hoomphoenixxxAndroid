import WifiManager from 'react-native-wifi-reborn';
import aesjs from 'aes-js';
import {JSHmac, CONSTANTS} from 'react-native-hash';
import {Platform} from 'react-native';
import {WIFI_DEVICE_RESPS} from '../BleLayers/BleTypes';
import {Config} from '../../../index';

const hashPassword = password => {
  // console.log('password:', password);
  return new Promise((resolve, reject) => {
    JSHmac(password, Config.HASH_KEY, CONSTANTS.HmacAlgorithms.HmacSHA256)
      .then(hash => {
        // console.log(hash);
        let secondPartOfHash = hash.substring(32, hash.length);
        resolve(secondPartOfHash);
      })
      .catch(e => {
        // console.log(e);
        reject(e);
      });
  });
};

const initialVectorGenerator = len => {
  return new Promise((resolve, reject) => {
    let iv = [];
    for (let x = 1; x <= len; ++x) {
      iv.push(Math.floor(Math.random() * 255) + 1);
    }
    resolve(iv);
  });
};

const xorArray = (iv, textBytes) => {
  return new Promise((resolve, reject) => {
    let xorArr = [];
    for (let i in iv) {
      xorArr.push(textBytes[i] ^ iv[i]);
    }
    resolve(xorArr);
  });
};

const aesECBMode = (password, cmd) => {
  let randomIV = null;
  let key = null;
  return new Promise((resolve, reject) => {
    hashPassword(password)
      .then(res => {
        // console.log('hash inside ECB', res);
        key = aesjs.utils.hex.toBytes(res);
        // console.log('key------: ', aesjs.utils.hex.fromBytes(key));
        // console.log('key: +++++++++', key);
        return initialVectorGenerator(16);
      })
      .then(iv => {
        randomIV = aesjs.utils.hex.fromBytes(iv);
        // console.log('iv:', iv);
        // console.log('textBytes:', cmd);

        return xorArray(iv, cmd);
      })
      .then(xorArr => {
        // console.log('XOR:', xorArr);
        var aesEcb = new aesjs.ModeOfOperation.ecb(key);
        var encryptedBytes = aesEcb.encrypt(xorArr);
        // console.log('encryptedBytes:', encryptedBytes);
        var encryptedHex = aesjs.utils.hex.fromBytes(encryptedBytes);
        let packet = {cmd: encryptedHex, iv: randomIV};
        // console.log('encrypted hex data:', encryptedHex);
        resolve(packet);
      })
      .catch(err => {
        reject(err);
      });
  });
};

const wifiStatus = () => {
  return new Promise((resolve, reject) => {
    WifiManager.isEnabled()
      .then(res => {
        // console.log('res', res);
        if (res) {
          resolve(res);
        } else if (!res && Platform.Version <= 28) {
          WifiManager.setEnabled(true);
          resolve(true);
        } else {
          reject('Turn on your wifi module');
        }
      })
      .catch(error => {
        // console.log('err:', err);
        reject('Turn on your wifi module');
      });
  });
};

const disconnect = () => {
  return new Promise((resolve, reject) => {
    forceUsageWithoutNetwork(false)
      .then(_ => {
        WifiManager.disconnect()
          .then(res => {
            // console.log('disconnect status:', res);
            resolve(true);
          })
          .catch(error => {
            // console.log('disconnect status err:', err);
            reject(false);
          });
      })
      .catch(error => {
        reject(error);
      });
  });
};
const connectToHoom = mac => {
  return new Promise((resolve, reject) => {
    forceUsageWithoutNetwork(true)
      .then(response => {
        WifiManager.connectToProtectedSSID(
          'Hoom+' + mac,
          '12345678',
          false,
          false,
        ).then(
          res => {
            // console.log('Connected successfully!', res);
            // console.log('force response:', response);
            resolve();
          },
          err => {
            // console.log('Connection failed!', err);
            reject(err);
          },
        );
      })
      .catch(error => {
        // console.log('force err:', error);
        reject(error);
      });
  });
};
const forceUsageWithoutNetwork = value => {
  return new Promise((resolve, reject) => {
    WifiManager.forceWifiUsageWithOptions(value, {noInternet: value})
      .then(response => {
        // console.log('force response:', response);
        resolve();
      })
      .catch(error => {
        // console.log('force err:', error);
        reject(error);
      });
  });
};
const wifiConnection = mac => {
  return new Promise((resolve, reject) => {
    wifiStatus()
      .then(res => {
        // console.log('wifi status', res);
        return disconnect();
        // getCurrentWifiSSID(mac);
      })
      .then(res1 => {
        if (res1) return connectToHoom(mac);
      })
      .then(() => {
        resolve();
      })
      .catch(err => {
        // console.log('wifi status err: ', err);
        reject(err);
      });
  });
};
const getCurrentWifiSSID = mac => {
  // console.log('oomad to get current');
  return new Promise((resolve, reject) => {
    WifiManager.getCurrentWifiSSID()
      .then(res1 => {
        // console.log('current ssid state:', res1);
        if (res1.indexOf('+') > -1 && res1.split('+')[1] == mac) {
          resolve();
        } else {
          // console.log('rafti baraye connect');
          return connectToHoom(mac);
        }
      })
      .catch(error => {
        // console.log('inside err get current ssid', err);
        connectToHoom(mac)
          .then(res => {
            // console.log('raft to err connect kone', res);
            resolve();
          })
          .catch(err => {
            reject(err);
          });
      });
  });
};
const sendWifiCommand = (password, mac, ...cmd) => {
  let command = cmd[0].concat(cmd[1], cmd[2], cmd[3], cmd[4]);
  // console.log('command:', command);
  // console.log('mac:', mac);
  // console.log('password:', password);
  return new Promise((resolve, reject) => {
    wifiConnection(mac)
      .then(() => {
        aesECBMode(password, command)
          .then(res => {
            // console.log('packet: ', res);
            fetch(Config.URL_WIFI_MODE, {
              method: 'POST',
              headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(res),
            })
              .then(response => response.json())
              .then(json => {
                // console.log('fetch data:', json);
                resolve(json);
              })
              .catch(err => {
                // console.log('fetch error:', err);
                reject(err);
              });
          })
          .catch(err => {
            // console.log('err', err);
            reject(err);
          });
      })
      .catch(err => {
        reject(err);
      });
  });
};

const OTA = (password, mac, path, ...cmd) => {
  let command = cmd[0].concat(cmd[1], cmd[2]);
  // console.log('mac', mac);
  // console.log('path', path);
  return new Promise((resolve, reject) => {
    wifiConnection(mac)
      .then(() => {
        aesECBMode(password, command)
          .then(res => {
            // console.log('res aes:', res);
            // console.log('Config.URL_AUTH:', Config.URL_AUTH);
            fetch(Config.URL_AUTH, {
              method: 'POST',
              headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(res),
            })
              .then(response => response.json())
              .then(json => {
                // console.log('fetch data:', json);
                let result = json.status;
                // console.log('result', result);
                if (result == WIFI_DEVICE_RESPS.OK) {
                  // console.log('ok geredti', path);
                  resolve();
                } else {
                  reject(result);
                }
              })
              .catch(err => {
                // console.log('fetch error:', err);
                reject(err);
              });
          })
          .catch(() => {
            reject('AES error!');
          });
      })
      .catch(err => {
        // console.log('connecting err', err);
        reject(err);
      });
  });
};

module.exports = {
  hashPassword,
  initialVectorGenerator,
  xorArray,
  aesECBMode,
  wifiStatus,
  wifiConnection,
  disconnect,
  sendWifiCommand,
  OTA,
  forceUsageWithoutNetwork,
};
