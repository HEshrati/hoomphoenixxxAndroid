import {Utils, debug_text} from './BleUtils.js';
import * as BleTypes from './BleTypes.js';

class InteractiveFunction {
  constructor(options) {
    let {name = 'interActive function'} = options;
    this.name = name;
    this.shuffleHash(); //  initialize this._hash
    this.makeActive();
    this._functionalitystate = BleTypes.FUNCTION_STATES.Active;
  }

  makeInactive = () => {
    debug_text('[%] is deactivated, hash: [%]', this.name, this._hash);
    // console.log(
    //     '[' + this.name + '] is deactivated, hash: [' + this._hash + ']'
    // );
    this.shuffleHash(); //  to change the hash
    this._functionalityState = BleTypes.FUNCTION_STATES.Hault;
  };

  makeActive = () => {
    debug_text('[%] is activated, hash: [%]', this.name, this._hash);
    // console.log(
    //     '[' + this.name + '] is activated, hash: [' + this._hash + ']'
    // );
    this._functionalityState = BleTypes.FUNCTION_STATES.Active;
  };

  shuffleHash = () => {
    this._hash = Utils.hashGenerator();
  };

  getHash = () => {
    return (' ' + this._hash).slice(1);
  };

  isActive = () => {
    return this._functionalityState === BleTypes.FUNCTION_STATES.Active;
  };

  validResponse = (doneStatus, hash) => {
    return !doneStatus && this.isActive() && this._hash === hash;
  };

  /**
   * wrap a promise for better interaction and time management of it
   *
   * @return  {Promise}  returns resolve and reject of the original function,
   * wrapped in time and access capsulation
   */
  wrapPromise = (options = {}, ...args) => {
    let {
      f = () => {},
      that = null,
      timeout = 3.5 * 1000,
      timeoutNeeded = true,
    } = options;
    let done = false;
    let hash = this.getHash();
    let timeoutInstance = null;
    return new Promise((resolve, reject) => {
      f.apply(that, args)
        .then((...args) => {
          // console.log('wrap promise then:', args, f);
          if (!this.validResponse(done, hash)) return;
          if (timeoutInstance) clearTimeout(timeoutInstance);
          done = true;
          resolve(args);
        })
        .catch((...args) => {
          // console.log('wrap promise catch:', args, f);
          if (!this.validResponse(done, hash)) return;
          if (timeoutInstance) clearTimeout(timeoutInstance);
          done = true;
          reject(args);
        });

      if (timeoutNeeded)
        timeoutInstance = setTimeout(() => {
          if (!this.validResponse(done, hash)) return;
          done = true;
          clearTimeout(timeoutInstance);
          reject(BleTypes.RESP_TYPES.Timeout);
        }, timeout);
    });
  };

  /**
   * wrapping the function with it's listener in a promise arcitecture
   * {options}:
   * 		{mode} could be one of the {LISTENERS_TYPES}
   * 		{listeners} contain the indices of the listener functions in the function argument
   * 		{resolver} will be called after the main function is called
   * 		{unsubscribeListener} will be called just before returning promise
   *
   * @return  {Promise}  resolves the promise whenever one of listeners will be activated
   * or rejects when reaching timeout or failures
   */
  wrapListener = (options = {}, ...args) => {
    let {
      func = () => {},
      that = null,
      timeout = 3.5 * 1000,
      listeners = [],
      timeoutEnabled = true,
      mode = BleTypes.LISTENER_TYPES.FindOne,
      condition = () => {
        return true;
      },
      errorCondition = () => {
        return false;
      },
      unsubscribeListener = subscription => {
        return true;
      },
      resolver = null,
    } = options;

    let done = false;
    let hash = this.getHash();
    let resolves = [];
    let subscription = null;

    return new Promise((resolve, reject) => {
      let newArgs = [];
      for (let i = 0; i < args.length; ++i) {
        if (listeners.includes(i)) {
          newArgs.push((...nargs) => {
            if (!this.validResponse(done, hash)) return;

            // check whether there is an error here
            if (errorCondition(nargs)) {
              done = true;
              reject(nargs);
            }

            // check for the other modes response it
            if (mode === BleTypes.LISTENER_TYPES.FindOne) {
              done = true;
              this.shuffleHash();
              unsubscribeListener(subscription);
              resolve(nargs);
            } else if (mode === BleTypes.LISTENER_TYPES.FindAll) {
              if (condition(nargs)) {
                resolves.push(nargs);
              }
            } else if (mode === BleTypes.LISTENER_TYPES.MeetCondition) {
              if (condition(nargs)) {
                done = true;
                this.shuffleHash();
                unsubscribeListener(subscription);
                resolve(nargs);
              }
            }
          });
        } else {
          newArgs.push(args[i]);
        }
      }
      subscription = func.apply(that, newArgs);
      if (subscription && typeof subscription === 'object') {
      } else subscription = null;

      if (resolver) {
        resolver();
      }
      if (timeoutEnabled)
        setTimeout(() => {
          if (!this.validResponse(done, hash)) return;
          done = true;
          if (mode === BleTypes.LISTENER_TYPES.FindOne) {
            this.shuffleHash();
            unsubscribeListener(subscription);
            reject(BleTypes.RESP_TYPES.Timeout);
          } else if (mode === BleTypes.LISTENER_TYPES.FindAll) {
            this.shuffleHash();
            unsubscribeListener(subscription);
            resolve(resolves);
          } else if (mode === BleTypes.LISTENER_TYPES.MeetCondition) {
            this.shuffleHash();
            unsubscribeListener(subscription);
            reject(BleTypes.RESP_TYPES.Timeout);
          }
        }, timeout);
    });
  };

  /**
   * wrapping the listener in a promise architecture
   * {options}:
   *    {func} the function that assigns listener to a function
   * 		{listeners} contain the indices of the listener functions in the function argument
   * 		{resolver} will be called after the main function is called
   *    {callback} will be called after every listen invokes
   * 		{unsubscribeListener} will be called just before returning promise
   *    {listenCounts} how many times a listener should be invoked before ended promise
   *    {timeout} the maximum waiting time between every two continues calls
   *
   * @return  {Promise}  it will be resolved as OK if listener have been invoked {listenCounts} times
   * and will be rejected as TIMEOUT or INTERNAL_ERRORS if encountered an error
   */
  justListen = (options = {}, ...args) => {
    let {
      that = null,
      timeout = 1.5 * 1000,
      func = () => {},
      callback = () => {},
      timeoutEnabled = true,
      listeners = [],
      listenCounts = 1,
      unsubscribeListener = subscription => {
        return true;
      },
      resolver = null,
    } = options;

    let done = false;
    let hash = this.getHash();
    let subscription = null;
    let timeoutFunction = null;
    let counter = 0;

    return new Promise((resolve, reject) => {
      let newArgs = [];
      for (let i = 0; i < args.length; ++i) {
        if (listeners.includes(i)) {
          newArgs.push((...nargs) => {
            if (!this.validResponse(done, hash)) return;
            // check for the other modes response it
            counter++;
            callback.apply(null, nargs);
            if (counter == listenCounts) {
              done = true;
              // this.shuffleHash();
              if (timeoutFunction) clearTimeout(timeoutFunction);
              unsubscribeListener(subscription);
              resolve(BleTypes.RESP_TYPES.OK);
            } else if (timeoutEnabled) {
              clearTimeout(timeoutFunction);
              timeoutFunction = setTimeout(() => {
                if (!this.validResponse(done, hash)) return;
                done = true;
                // this.shuffleHash();
                unsubscribeListener(subscription);
                reject(BleTypes.RESP_TYPES.Timeout);
              }, timeout);
            }
          });
        } else {
          newArgs.push(args[i]);
        }
      }
      subscription = func.apply(that, newArgs);
      if (subscription && typeof subscription === 'object') {
      } else subscription = null;

      if (resolver) {
        resolver();
      }
      if (timeoutEnabled)
        timeoutFunction = setTimeout(() => {
          if (!this.validResponse(done, hash)) return;
          done = true;
          // this.shuffleHash();
          unsubscribeListener(subscription);
          reject(BleTypes.RESP_TYPES.Timeout);
        }, timeout);
    });
  };
}

module.exports = {
  InteractiveFunction,
};
