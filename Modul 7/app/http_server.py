from fastapi import FastAPI, Request

app = FastAPI(title="Lab 5 IoT HTTP server")

@app.post("/sensor/water")
async def receive_water(request: Request):
    payload = await request.body()
    return {"ok": True, "received_bytes": len(payload)}
