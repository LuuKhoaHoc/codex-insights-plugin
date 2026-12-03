"""A small WebSocket client (RFC 6455) on asyncio streams, enough for Chrome DevTools Protocol:
text frames, fragmentation, ping/pong and close. Standard library only, so the controller runs on
the system Python without installing anything."""
import asyncio, base64, os, struct, urllib.parse


class Closed(Exception):
    pass


class WebSocket:
    def __init__(self, reader, writer, max_size):
        self.reader, self.writer, self.max_size = reader, writer, max_size
        self._send_lock = asyncio.Lock()

    async def send(self, text):
        await self._frame(0x1, text.encode("utf-8"))

    async def _frame(self, opcode, data):
        n = len(data)
        head = bytes([0x80 | opcode])
        if n < 126:
            head += bytes([0x80 | n])
        elif n < 1 << 16:
            head += bytes([0x80 | 126]) + struct.pack("!H", n)
        else:
            head += bytes([0x80 | 127]) + struct.pack("!Q", n)
        mask = os.urandom(4)   # a client masks every frame it sends
        body = bytes(b ^ mask[i & 3] for i, b in enumerate(data)) if n < 4096 else _mask(data, mask)
        async with self._send_lock:
            self.writer.write(head + mask + body)
            await self.writer.drain()

    async def recv(self):
        parts, size = [], 0
        while True:
            try:
                b0, b1 = await self.reader.readexactly(2)
                n = b1 & 0x7F
                if n == 126:
                    n = struct.unpack("!H", await self.reader.readexactly(2))[0]
                elif n == 127:
                    n = struct.unpack("!Q", await self.reader.readexactly(8))[0]
                mask = await self.reader.readexactly(4) if b1 & 0x80 else None
                data = await self.reader.readexactly(n)
            except (asyncio.IncompleteReadError, ConnectionError) as e:
                raise Closed(str(e)) from None
            if mask:
                data = _mask(data, mask)
            op = b0 & 0x0F
            if op == 0x8:
                raise Closed("closed by the browser")
            if op == 0x9:
                await self._frame(0xA, data)
                continue
            if op == 0xA:
                continue
            size += n
            if size > self.max_size:
                raise Closed("message too large")
            parts.append(data)
            if b0 & 0x80:
                return b"".join(parts).decode("utf-8")

    def __aiter__(self):
        return self

    async def __anext__(self):
        try:
            return await self.recv()
        except Closed:
            raise StopAsyncIteration from None

    async def close(self):
        try:
            await self._frame(0x8, b"")
        except (ConnectionError, RuntimeError):
            pass
        self.writer.close()


def _mask(data, mask):
    # XOR in one go: int.from_bytes is far faster than a byte loop for large CDP payloads.
    n = len(data)
    key = int.from_bytes((mask * (n // 4 + 1))[:n], "big")
    return (int.from_bytes(data, "big") ^ key).to_bytes(n, "big")


async def connect(url, max_size=2 ** 27):
    u = urllib.parse.urlsplit(url)
    if u.scheme != "ws":
        raise ValueError("only ws:// (the DevTools endpoint on localhost) is supported")
    reader, writer = await asyncio.open_connection(u.hostname, u.port or 80, limit=2 ** 20)
    key = base64.b64encode(os.urandom(16)).decode()
    path = u.path + (f"?{u.query}" if u.query else "")
    writer.write((f"GET {path} HTTP/1.1\r\nHost: {u.hostname}:{u.port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                  f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
    await writer.drain()
    status = await reader.readline()
    if b" 101 " not in status:
        writer.close()
        raise ConnectionError(f"WebSocket upgrade refused: {status.decode(errors='replace').strip()}")
    while (await reader.readline()) not in (b"\r\n", b""):
        pass
    return WebSocket(reader, writer, max_size)
