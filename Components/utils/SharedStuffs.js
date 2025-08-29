import {BleLayers} from './BleLayers/BleLayer.js';
import {InteractiveFunction} from './BleLayers/InteractiveFunction.js';
import {SharedTypes} from './Types.js';

let map = {};

export default class SharedStuffs extends InteractiveFunction {
  constructor(obj = null) {
    super({
      name: 'SharedStuff Object',
    });
    this.obj = obj;
  }

  getBluetooth = () => {
    return this.getService(SharedTypes.Bluetooth, this.obj);
  };

  addReference = (name, ref) => {
    map[name] = ref;
  };

  getReference = name => {
    // debug_text('typeof map[%] = %', name, typeof map[name]);
    if (map.hasOwnProperty(name) && typeof map[name] !== 'undefined') {
      return map[name];
    }
    return null;
  };

  removeReference = name => {
    if (map.hasOwnProperty(name)) {
      map[name] = undefined;
    }
  };

  /**
   * returns the desired service
   **/
  getService = (name, obj = null) => {
    let matched = false;
    switch (name) {
      case SharedTypes.Bluetooth:
        matched = true;
        if (!map.hasOwnProperty(name)) {
          map[name] = new BleLayers();
        }
        break;
    }
    if (matched) {
      return map[name];
    }
    return null;
  };

  destroy = () => {
    map = undefined;
    map = {};
  };
}
