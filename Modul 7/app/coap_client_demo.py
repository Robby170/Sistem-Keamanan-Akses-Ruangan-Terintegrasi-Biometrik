import argparse
import asyncio
import json
from aiocoap import Context, Message, GET, PUT

async def main():
    p = argparse.ArgumentParser()
    p.add_argument("--host", default="coap-server")
    p.add_argument("--mode", choices=["discover", "put", "observe", "battery", "battery-put"], required=True)
    p.add_argument("--payload", default="ON")
    p.add_argument("--threshold", type=float, default=3.3)
    a = p.parse_args()
    ctx = await Context.create_client_context()
    try:
        if a.mode == "observe":
            req = Message(code=GET, uri=f"coap://{a.host}:5683/sensor/water", observe=0)
            request = ctx.request(req)
            async for response in request.observation:
                print("[OBS PUSH]", response.payload.decode(), flush=True)
        else:
            paths = {"discover": "/.well-known/core", "put": "/actuator/siren", "battery": "/sensor/battery", "battery-put": "/sensor/battery"}
            code = PUT if a.mode in ("put", "battery-put") else GET
            body = {"state": a.payload} if a.mode == "put" else {"low_batt_v": a.threshold}
            req = Message(code=code, uri=f"coap://{a.host}:5683{paths[a.mode]}")
            if code == PUT:
                req.payload = json.dumps(body).encode()
                req.content_format = 50
            response = await ctx.request(req).response
            print(response.code, response.payload.decode(errors="replace"))
    finally:
        await ctx.shutdown()

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nObserve dihentikan.")
