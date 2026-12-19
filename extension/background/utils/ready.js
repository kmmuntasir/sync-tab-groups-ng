/**
 * MV3 service worker readiness gate.
 *
 * Chrome only wakes a service worker for events whose listeners were added
 * synchronously during the first evaluation of the script. But the handlers
 * need the groups and options loaded from storage (async). So every listener
 * is registered at top level and wrapped with one of these gates.
 *
 * - gate(): browser events (tabs/windows). Events that arrive before init are
 *   queued. They are replayed only when the worker was restarted in the middle
 *   of a browser session (the event is then real news). On a browser start or
 *   an install/update they are dropped: the original persistent background
 *   page registered its listeners after init, so it never saw them either, and
 *   init already integrated the windows.
 * - wait(): user actions (messages, commands, menus). Always delivered once
 *   init is done. Returns undefined so runtime.onMessage does not hold a
 *   response channel open.
 */
const Ready = {
  done: false,
  queue: [],
};

let resolveReady;
Ready.promise = new Promise((resolve) => {
  resolveReady = resolve;
});

Ready.gate = function(fn) {
  return function(...args) {
    if (Ready.done) {
      return fn.apply(this, args);
    }
    Ready.queue.push(() => fn.apply(this, args));
  };
};

Ready.wait = function(fn) {
  return function(...args) {
    Ready.promise.then(() => fn.apply(this, args));
  };
};

Ready.set = function({replay=false}={}) {
  Ready.done = true;
  const queue = Ready.queue;
  Ready.queue = [];
  if (replay) {
    queue.forEach(f => f());
  }
  resolveReady();
};

export default Ready
