export async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch("http://10.0.2.2:5000/reverse-geocode", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ lat, lon }),
    });

    return await res.json();
  } catch (err) {
    console.log("Reverse geocode error:", err);
    return null;
  }
}
