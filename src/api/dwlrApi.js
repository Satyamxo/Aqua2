export async function getDWLRStations() {
  try {
    const res = await fetch("http://10.0.2.2:5000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    const data = await res.json();

    const stations = (data.water_levels || []).map((level, idx) => ({
      id: idx + 1,
      name: `DWLR Station ${idx + 1}`,
      state: "Goa",
      level: level,
      lat: data.lat[idx],
      lon: data.lon[idx],
      timestamp: data.dates[idx],
    }));

    return stations;
  } catch (err) {
    console.error("DWLR API ERROR:", err);
    return [];
  }
}
