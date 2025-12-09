// controllers/geoController.js

const fetch = require("node-fetch");

exports.reverseGeocode = async (req, res) => {
    const { lat, lon } = req.body;

    if (!lat || !lon) {
        return res.status(400).json({ error: "lat and lon are required" });
    }

    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`;

        const response = await fetch(url, {
            headers: { "User-Agent": "AquaApp/1.0 (your-email@example.com)" }
        });

        const data = await response.json();

        return res.json({
            input: { lat, lon },
            full_address: data.display_name,

            city: data.address.city ||
                  data.address.town ||
                  data.address.village ||
                  null,

            district: data.address.county || null,
            state: data.address.state || null,
            country: data.address.country || null
        });

    } catch (err) {
        res.status(500).json({
            error: "Reverse geocoding failed",
            message: err.message
        });
    }
};
