import argparse
import asyncio
import csv
import json
import os
import statistics
import time
from datetime import datetime, timezone

import httpx
import paho.mqtt.client as mqtt
from aiocoap import Context, Message, POST, CON, NON

PAYLOAD = b"x" * 60
CSV_PATH = "/app/benchmark_results.csv"

def percentile(values, pct):
    if not values:
        return ""
    data = sorted(values)
    pos = (len(data) - 1) * pct / 100
    lo = int(pos)
    hi = min(lo + 1, len(data) - 1)
    return round(data[lo] + (data[hi] - data[lo]) * (pos - lo), 2)

def record(label, protocol, values, ok, n, app_header_bytes):
    return {"timestamp": datetime.now(timezone.utc).isoformat(), "scenario": label,
            "protocol": protocol, "samples": n, "success": ok,
            "delivery_pct": round(ok / n * 100, 1),
            "mean_ms": round(statistics.mean(values), 2) if values else "",
            "p50_ms": percentile(values, 50), "p95_ms": percentile(values, 95),
            "app_header_bytes": app_header_bytes}

async def bench_http(host, n, keepalive):
    values, ok = [], 0
    limits = httpx.Limits(max_keepalive_connections=1 if keepalive else 0, max_connections=1)
    async with httpx.AsyncClient(limits=limits, timeout=5) as client:
        for _ in range(n):
            start = time.perf_counter()
            try:
                r = await client.post(f"http://{host}:8000/sensor/water", content=PAYLOAD,
                                      headers={"Content-Type": "application/octet-stream"})
                if r.is_success:
                    values.append((time.perf_counter() - start) * 1000)
                    ok += 1
            except httpx.HTTPError:
                pass
    return values, ok

def bench_mqtt(host, n, qos):
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=f"lab5-{qos}-{time.time_ns()}")
    client.connect(host, 1883, 30)
    client.loop_start()
    deadline = time.monotonic() + 5
    while not client.is_connected() and time.monotonic() < deadline:
        time.sleep(0.01)
    if not client.is_connected():
        client.loop_stop()
        raise RuntimeError("MQTT did not connect")
    values, ok = [], 0
    try:
        for i in range(n):
            start = time.perf_counter()
            info = client.publish("lab5/benchmark", PAYLOAD, qos=qos)
            try:
                info.wait_for_publish(timeout=5)
                if info.is_published():
                    values.append((time.perf_counter() - start) * 1000)
                    ok += 1
            except (ValueError, RuntimeError):
                pass
    finally:
        client.disconnect()
        client.loop_stop()
    return values, ok

async def bench_coap(host, n, confirmable):
    ctx = await Context.create_client_context()
    values, ok = [], 0
    try:
        for _ in range(n):
            req = Message(code=POST, uri=f"coap://{host}:5683/sensor/water",
                          mtype=CON if confirmable else NON, payload=PAYLOAD,
                          content_format=42)
            start = time.perf_counter()
            try:
                response = await asyncio.wait_for(ctx.request(req).response, timeout=5)
                if response.code.is_successful():
                    values.append((time.perf_counter() - start) * 1000)
                    ok += 1
            except Exception:
                pass
    finally:
        await ctx.shutdown()
    return values, ok

async def main():
    p = argparse.ArgumentParser(description="Compare HTTP/1.1, MQTT QoS 0/1 and CoAP CON/NON")
    p.add_argument("--http-host", default="http-server")
    p.add_argument("--mqtt-host", default="mosquitto")
    p.add_argument("--coap-host", default="coap-server")
    p.add_argument("--samples", type=int, default=30)
    p.add_argument("--label", default="A_baseline_0loss_0ms")
    a = p.parse_args()
    if a.samples < 30:
        p.error("Use at least 30 samples as required in the practicum")
    tests = [
        ("HTTP POST (Close)", lambda: bench_http(a.http_host, a.samples, False), 185),
        ("HTTP POST (Keep-Alive)", lambda: bench_http(a.http_host, a.samples, True), 185),
        ("MQTT QoS 0", lambda: asyncio.to_thread(bench_mqtt, a.mqtt_host, a.samples, 0), 32),
        ("MQTT QoS 1", lambda: asyncio.to_thread(bench_mqtt, a.mqtt_host, a.samples, 1), 34),
        ("CoAP CON", lambda: bench_coap(a.coap_host, a.samples, True), 18),
        ("CoAP NON", lambda: bench_coap(a.coap_host, a.samples, False), 18),
    ]
    rows = []
    for protocol, run, overhead in tests:
        values, ok = await run()
        row = record(a.label, protocol, values, ok, a.samples, overhead)
        rows.append(row)
        print(f"{protocol:24} success={row['delivery_pct']:5}% mean={row['mean_ms']} p50={row['p50_ms']} p95={row['p95_ms']}")
    os.makedirs(os.path.dirname(CSV_PATH), exist_ok=True)
    write_header = not os.path.exists(CSV_PATH) or os.path.getsize(CSV_PATH) == 0
    with open(CSV_PATH, "a", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=rows[0].keys())
        if write_header:
            writer.writeheader()
        writer.writerows(rows)
    print(f"Saved {len(rows)} rows to {CSV_PATH}")

if __name__ == "__main__":
    asyncio.run(main())
