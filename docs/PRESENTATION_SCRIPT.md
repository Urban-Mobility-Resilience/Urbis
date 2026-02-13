# Member 4 — ML Service: Presentation Script
**Estimated duration: 3 to 4 minutes**

---

## Script

Good [morning/afternoon], panel.

I'm responsible for the Machine Learning service of our Urban Mobility and Environmental Resilience Platform. My component is the intelligence layer of the system — it makes the predictions that the backend, the web dashboard, and the mobile app all depend on.

---

**What the ML service does**

At its core, the service solves three problems.

First — predicting air pollution. Given current weather conditions and recent pollution history, it predicts the PM2.5 concentration for a location and classifies it according to India's NAAQS health standards — from Good to Hazardous.

Second — forecasting traffic. Given the last three hours of sensor readings from a road junction, it predicts the vehicle flow and congestion level fifteen minutes into the future.

Third — route optimization. Given an origin and a destination, it finds the best route — not just the fastest, but also the cleanest in terms of air quality — using a multi-objective pathfinding algorithm.

---

**The models**

For pollution prediction, I trained an **XGBoost Regressor** on 43 engineered features — weather variables, temporal encodings, and lagged PM2.5 readings. The model achieved an R² of **0.936**, meaning it explains over 93% of the variance in pollution levels. Hyperparameters were tuned using Optuna over 50 trials.

For traffic forecasting, I built a **two-layer LSTM network in PyTorch**. It takes 12 consecutive timesteps — each with 8 features — as input and predicts flow and speed for the next 15 minutes. The model was trained on over 286,000 sequences generated from Bangalore's road network, achieving an R² of **0.66 for flow prediction**.

For routing, I implemented a **multi-objective A\* algorithm** on the OpenStreetMap road graph of Bangalore — which contains over 154,000 nodes and 392,000 edges. The cost function balances travel time and pollution exposure, with adjustable weights. It generates three route options: fastest, cleanest air, and balanced.

---

**How it's served**

All three models are exposed through a **FastAPI REST server** running on port 8000. The server has three main endpoints — one for each model — and includes input validation via Pydantic, automatic Swagger documentation, and an in-memory cache to avoid redundant model inference for repeated requests.

The backend (M3) acts as a proxy between the frontends and this ML service, adding an additional caching layer with Redis.

---

**Data pipeline**

The training data comes from three sources — **Open-Meteo** for weather, **OpenAQ and CPCB** for pollution readings, and **OpenStreetMap** for the road network. All data goes through a preprocessing pipeline that handles missing values, removes outliers using IQR, and engineers temporal features like hour-of-day, day-of-week, rush-hour flags, and cyclic sine-cosine encodings to capture time patterns.

---

**Where we are and what's next**

Both models are trained, evaluated, and deployed. The API is fully functional and integrated with the backend.

The known limitation is the traffic model's speed prediction accuracy — the R² for speed is 0.19, which reflects the difficulty of predicting speed from synthetic data alone. The planned upgrade is to replace the LSTM with a **Temporal Graph Convolutional Network**, or T-GCN, which can model spatial dependencies between road junctions rather than treating each junction independently. The graph construction pipeline for this is already built and ready.

Thank you.

---

*Total estimated time: ~3.5 minutes at a comfortable speaking pace.*
