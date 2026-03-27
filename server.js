// server.js
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import ProcessRecord from "./models/ProcessRecords.js";
const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cors());
app.use(express.json());

let metricsData = [];
let finalAveData = [];
let currDashData
mongoose
  .connect("mongodb://localhost:27017/tuba_tuba")
  .then(console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

  //==========================
  //-----METRICS--------------
  //==========================
app.post("/metrics", (req, res) => {
  const metrics = req.body;
  metricsData.push(metrics);
  console.log("Received metrics from Python:", metrics);
  res.json({ status: "ok" });
});
app.get("/metrics", (req, res) => {
  res.json(metricsData);
});
  //==========================
  //-----OTHER DASH DATA------
  //==========================
app.post("/dash", (req, res)=>{
  const dash = req.body;
  currDashData = dash
  console.log("DASH DATA", dash)
  res.json({status: "ok"})
})
app.get("/dash", (req, res)=>{
  res.json(currDashData)
})

//==========================
//------ADD RECORDS TO DB---
//==========================
app.post("/add-records", async (req, res) => {
  console.log("DATA RECEIVED:", req.body);

  const newRecord = new ProcessRecord({
    _id: req.body.id,
    extraction_yield: req.body.extraction_yield,
    average_coverage: req.body.average_coverage,
    average_defects: req.body.average_defects,
    average_green: req.body.average_green,
    date_started: new Date().toLocaleDateString(),
  });
  await newRecord.save();
  console.log("Data Sent", newRecord);
  res.json(newRecord);
});

//============================
//--PREVIOUS DATE FOR PROCESS-
//============================
app.get("/date", async (req, res) => {
  try {
    const latest = await ProcessRecord.findOne();
    if (!latest) return res.status(404).json({ message: "No records found" });
    const formatted = {
      ...latest._doc,
      date_started: new Date(latest.date_started).toLocaleDateString("en-US"),
    };

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//==============================
//--UPDATE DATA ON DB-----------
//============================== 
app.post("/final-ave", async (req, res) => {
  try {
    finalAveData.push(req.body);

    console.log("Average Computed:", req.body);

    const updated = await ProcessRecord.findOneAndUpdate(
      { _id: req.body.id },
      {
        $set: {
          average_coverage: req.body.finalAverageCoverage,
          average_defects: req.body.finalAverageDefects,
          average_green: req.body.finalAverageGreen, // fixed typo
        },
      },
      { new: true }
    );

    res.json({ status: "ok", updated });
  } catch (err) {
    console.log(`Unable to update: ${err}`);
    res.status(500).json({ status: "error", message: err.message });
  }
});


app.listen(5000, () => console.log("Server running on port 5000"));
