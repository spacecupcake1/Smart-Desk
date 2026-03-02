/**
 * WebSocket manager
 * Keeps track of connected clients and provides a broadcast helper.
 */

/** @type {Set<import('ws').WebSocket>} */
const clients = new Set();

/**
 * Register a new client.
 * @param {import('ws').WebSocket} ws
 */
function addClient(ws) {
  clients.add(ws);
  ws.on('close', () => clients.delete(ws));
}

/**
 * Send a message to every connected client.
 * @param {object} payload - Will be JSON-serialised.
 */
function broadcast(payload) {
  const message = JSON.stringify(payload);
  for (const client of clients) {
    if (client.readyState === 1 /* OPEN */) {
      client.send(message);
    }
  }
}

module.exports = { addClient, broadcast };
