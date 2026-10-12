const socketUrl = 'ws://localhost:5173/?token=KIXxqd-EHKdE';
let socket;

function connect() {
  socket = new WebSocket(socketUrl);
  // Add your event listeners (onmessage, onerror, etc.) here
}

// Detect when the page is restored from bfcache
window.addEventListener('pageshow', (event) => {
  if (event.persisted && (!socket || socket.readyState !== WebSocket.OPEN)) {
    console.log('Page restored from bfcache, reconnecting WebSocket...');
    connect();
  }
});

connect();