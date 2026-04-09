const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");

const serviceAccount = require("./key.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const app = express();

// IMPORTANT: this line fixes form issue
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

// Serve HTML
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

// Save data
app.post("/register", async (req, res) => {
  try {
    const { name, event } = req.body;

    await db.collection("registrations").add({
      name,
      event,
      timestamp: new Date()
    });

    console.log("Data saved:", name, event);

    res.send("<h2>Registration Successful!</h2>");
  } catch (error) {
    console.error(error);
    res.send("Error saving data");
  }
});

// Get data (optional)
app.get("/data", async (req, res) => {
  const snapshot = await db.collection("registrations").get();
  const registrations = snapshot.docs.map(doc => doc.data());
  res.json(registrations);
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});