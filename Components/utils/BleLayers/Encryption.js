/**
 * @author: Hoom Dev Team
 * Encryption that provides encrypted packets
 */
import {Utils, debug_text} from './BleUtils.js';

class Encryption {
  fastPow = (a, b, p) => {
    let ret = 1;
    let aa = a;
    while (b != 0) {
      if ((b & 1) == 1) {
        ret = (ret * aa) % p;
      }
      b >>= 1;
      aa = (aa * aa) % p;
    }
    return ret;
  };

  hashByteArray = (byteArray, hashArray) => {
    let tempArray = byteArray.slice(0); //  copy it first!
    let hashLength = hashArray.length;
    for (let i = 0; i < byteArray.length; ++i) {
      tempArray[i] = byteArray[i] ^ hashArray[i % hashLength];
    }
    return tempArray;
  };

  getEncryptionArray = (r) => {
    debug_text('input integer: %', r);
    let ans = [];
    for (let i = 0; i < 4; ++i) {
      ans.push((this.a * ((r >>> (i * 8)) % (1 << 8))) % this.remainders[i]);
    }
    let res = [];
    for (let bytes of ans) {
      res.push(bytes >> 8);
      res.push(bytes & 0xff);
    }
    for (let i = 0; i < res.length; ++i) if (res[i] < 0) throw 'NEGATIVE HASH';
    debug_text('hashed random array: %', res.toString());
    debug_text('hashed string: %', Utils.byteArrayToHexString(res));
    return res;
  };

  constructor(seeds = {}) {
    let {a = 413, remainders = [15761, 14929, 14431, 13649]} = seeds;
    this.a = a;
    this.remainders = remainders;
  }
}

module.exports = {
  Encryption,
};
