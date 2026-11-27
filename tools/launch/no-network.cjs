// Test-process-only guard. No application imports. Fail closed before opening sockets.
const deny=()=>{throw new Error('Network disabled for launch-prep validation');};
require('node:net').Socket.prototype.connect=deny;
require('node:tls').connect=deny;
require('node:http').request=deny;require('node:http').get=deny;
require('node:https').request=deny;require('node:https').get=deny;
globalThis.fetch=async()=>{throw new Error('Network disabled for launch-prep validation');};
