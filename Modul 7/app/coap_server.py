import asyncio
import json
import random
from aiocoap import Context, Message, CONTENT, CREATED, CHANGED, BAD_REQUEST
from aiocoap.resource import Site, Resource, ObservableResource, WKCResource

class WaterResource(ObservableResource):
    def __init__(self):
        super().__init__()
        self.water_cm = 132.0
        self.seq = 0

    def payload(self):
        return json.dumps({"water_cm": self.water_cm, "seq": self.seq}).encode()

    def get_link_description(self):
        return {"title": "Water Sensor", "rt": "unib.sensor.water", "obs": "", "ct": "50"}

    async def render_get(self, request):
        return Message(code=CONTENT, payload=self.payload(), content_format=50)

    async def render_post(self, request):
        return Message(code=CREATED, payload=b'{"ok":true}', content_format=50)

    async def notify_loop(self):
        while True:
            await asyncio.sleep(3)
            self.seq += 1
            self.water_cm = round(115 + random.uniform(0, 55), 1)
            self.updated_state()

class SirenResource(Resource):
    async def render_put(self, request):
        try:
            data = json.loads(request.payload or b"{}")
            state = data.get("state", data.get("payload", "OFF"))
            if isinstance(state, str):
                state = state.upper() in ("ON", "TRUE", "1")
            return Message(code=CHANGED, payload=json.dumps({"ok": True, "siren": bool(state)}).encode(), content_format=50)
        except (ValueError, TypeError):
            return Message(code=BAD_REQUEST)

class BatteryResource(Resource):
    def __init__(self):
        self.voltage = 3.92
        self.percent = 86
        self.low_batt_v = 3.30

    def get_link_description(self):
        return {"title": "Battery Sensor", "rt": "unib.sensor.battery", "ct": "50"}

    async def render_get(self, request):
        body = {"voltage_v": self.voltage, "percent": self.percent,
                "low_batt_v": self.low_batt_v, "low": self.voltage <= self.low_batt_v}
        return Message(code=CONTENT, payload=json.dumps(body).encode(), content_format=50)

    async def render_put(self, request):
        try:
            value = float(json.loads(request.payload).get("low_batt_v"))
            if not 2.0 <= value <= 4.2:
                raise ValueError("low_batt_v must be between 2.0 and 4.2")
            self.low_batt_v = value
            return Message(code=CHANGED, payload=json.dumps({"ok": True, "low_batt_v": value}).encode(), content_format=50)
        except (ValueError, TypeError, AttributeError):
            return Message(code=BAD_REQUEST, payload=b'{"error":"send JSON low_batt_v in range 2.0..4.2"}')

async def main():
    site = Site()
    water = WaterResource()
    site.add_resource(["sensor", "water"], water)
    site.add_resource(["actuator", "siren"], SirenResource())
    site.add_resource(["sensor", "battery"], BatteryResource())
    site.add_resource([".well-known", "core"], WKCResource(site.get_resources_as_linkheader))
    await Context.create_server_context(site, bind=("0.0.0.0", 5683))
    asyncio.create_task(water.notify_loop())
    print("CoAP server listening on UDP 5683", flush=True)
    await asyncio.get_running_loop().create_future()

if __name__ == "__main__":
    asyncio.run(main())
