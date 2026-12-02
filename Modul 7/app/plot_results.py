import os
import pandas as pd
import matplotlib.pyplot as plt

SRC = "/app/benchmark_results.csv"
OUT = "/app/plots"

def main():
    df = pd.read_csv(SRC)
    required = {"scenario", "protocol", "p50_ms", "p95_ms", "delivery_pct"}
    missing = required - set(df.columns)
    if missing:
        raise SystemExit(f"Missing CSV columns: {sorted(missing)}")
    os.makedirs(OUT, exist_ok=True)
    for scenario, group in df.groupby("scenario", sort=False):
        group = group.copy()
        x = range(len(group))
        fig, ax = plt.subplots(figsize=(11, 5))
        width = 0.38
        ax.bar([i-width/2 for i in x], group.p50_ms, width, label="P50 RTT")
        ax.bar([i+width/2 for i in x], group.p95_ms, width, label="P95 RTT")
        ax.set_xticks(list(x), group.protocol, rotation=20, ha="right")
        ax.set_ylabel("RTT (ms)")
        ax.set_title(f"P50 vs P95 RTT - {scenario}")
        ax.legend(); ax.grid(axis="y", alpha=.25); fig.tight_layout()
        fig.savefig(os.path.join(OUT, f"{scenario}_rtt.png"), dpi=160); plt.close(fig)

        fig, ax = plt.subplots(figsize=(11, 5))
        ax.bar(group.protocol, group.delivery_pct, color="#3182bd")
        ax.set_ylim(0, 105); ax.set_ylabel("Delivery Ratio (%)")
        ax.set_title(f"Delivery Ratio - {scenario}")
        ax.tick_params(axis="x", rotation=20)
        ax.grid(axis="y", alpha=.25); fig.tight_layout()
        fig.savefig(os.path.join(OUT, f"{scenario}_delivery.png"), dpi=160); plt.close(fig)
    print(f"Charts written to {OUT}")

if __name__ == "__main__":
    main()
