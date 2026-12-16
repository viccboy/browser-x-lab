# Browser X-Lab — Chromium Research Starter

A controlled, local-only research harness. The first experiment models sparse HTTP-cache
range assembly and endpoint provenance. It does **not** access arbitrary websites, scan
networks, or claim to reproduce Chromium internals.

## Requirements
- Python 3.10+
- A C++17 compiler (`g++` or `clang++`) for the optional native checker
- A modern browser

## Run the web lab
```bash
cd browser-x-lab
python3 server.py
```
Open the URL printed by the server (normally `http://127.0.0.1:8000`).

On Google Cloud Shell, use **Web Preview → Preview on port 8000**. Keep the server
bound to `127.0.0.1` unless you deliberately configure an authenticated/private
environment. Do not expose test services publicly.

## Build and run the C++ checker
```bash
g++ -std=c++17 -O2 -Wall -Wextra -pedantic engine/range_model.cpp -o range_model
./range_model
```

## Project layout
- `index.html`, `app.js`, `styles.css`: dashboard
- `experiments/sparse-range.html`: independent experiment page
- `experiments/sparse-range.js`: deterministic client-side model
- `engine/range_model.cpp`: native C++ interval/provenance invariant checker
- `server.py`: minimal local static server and report receiver
- `reports/`: JSON reports saved by the server

## First experiment: sparse range provenance model
The model inserts byte intervals from two synthetic endpoints, merges interval coverage,
and checks whether the metadata policy can accurately describe per-range provenance.
It intentionally contrasts:
1. one response-level endpoint (lossy metadata), and
2. per-segment provenance (more precise metadata).

The model is a hypothesis-testing aid. Chromium's real cache behavior must still be
verified using matching-revision Chromium unit/browser tests. A browser webpage cannot
read Chromium's internal `HttpResponseInfo.remote_endpoint` or LNA decisions.

## Safety / research boundaries
Use only local synthetic data and browser builds you control. This starter does not
attempt to bypass browser protections or contact private-network targets.
