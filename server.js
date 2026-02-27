const express = require('express');
const cors = require('cors');
const db = require('./db'); // Importing your database connection
require('dotenv').config();

const app = express();

// Middleware: The Gatekeepers
app.use(cors()); // Allows your React frontend to talk to this server
app.use(express.json()); // Allows the server to read JSON data sent in requests

// --- STRATEGIC ENDPOINTS ---

// 1. Get All Hospitals (For the "Emergency GPS" Map)
app.get('/api/hospitals', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT h.*, 
            SUM(w.available_beds) as total_available_beds 
            FROM hospitals h 
            LEFT JOIN wards w ON h.h_id = w.hospital_id 
            GROUP BY h.h_id
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "The Oracle is silent. Database error." });
    }
});

// 2. Get Specific Hospital Details (Wards and Beds)
app.get('/api/hospitals/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [hospital] = await db.query('SELECT * FROM hospitals WHERE h_id = ?', [id]);
        const [wards] = await db.query('SELECT * FROM wards WHERE hospital_id = ?', [id]);
        
        if (hospital.length === 0) return res.status(404).json({ error: "Fortress not found." });
        
        res.json({ ...hospital[0], wards });
    } catch (err) {
        res.status(500).json({ error: "Failed to retrieve the hospital scrolls." });
    }
});

// 3. Health Check
app.get('/', (req, res) => {
    res.send("Simplicant API is Live and Operational.");
});

// Start the Empire
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`The server is commanding from port ${PORT}`);
});