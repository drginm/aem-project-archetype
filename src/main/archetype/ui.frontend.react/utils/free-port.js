#[[const net = require('net');

// Connects instead of trying to listen: macOS lets a server listen on localhost:3000 while another app
// already serves port 3000 on every address, and would silently take over its localhost traffic.
const isBusy = (port, host) =>
  new Promise((resolve) => {
    const socket = net.connect({ port, host });
    const done = (busy) => {
      socket.destroy();
      resolve(busy);
    };
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
  });

/** The first port from `start` up that nothing on this machine answers on. */
module.exports = async function freePort(start) {
  for (let port = start; port < start + 100; port += 1) {
    if (!(await isBusy(port, '127.0.0.1')) && !(await isBusy(port, '::1'))) return port;
  }
  throw new Error(`No free port between ${start} and ${start + 99}`);
};
]]#