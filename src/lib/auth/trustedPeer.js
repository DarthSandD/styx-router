// x-styx-real-ip is only trustworthy when custom-server.js stamped it from the TCP socket.
// It proves that by echoing the per-process secret it generated at boot, which a client
// cannot guess. Without the proof the header is just attacker-supplied input.
export function hasTrustedPeerHeaders(request) {
  // Backwards-compatible fallback for upstream migrants: accept the old
  // NINEROUTER_PEER_TOKEN name when the new one is not set.
  const token = process.env.STYX_ROUTER_PEER_TOKEN || process.env.NINEROUTER_PEER_TOKEN;
  return Boolean(token) && request.headers.get("x-styx-peer-token") === token;
}
