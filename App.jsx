import { useEffect, useState } from "react";
import "./App.css";
import { NavList } from "./NavList";
import { MainContent } from "./MainContent";
import { Dashboard } from "./Dashboard";
import { Process } from "./Process";
import { QualityInspectionModule } from "./QIModule";
import axios from "axios";
function App() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [runtime, setRuntime] = useState(0);
  const [extractionRuntime, setExtractionRuntime] = useState(0);
  const [metrics, setMetrics] = useState([]);
  const [isStart, setStart] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isCameraActive, setCameraActive] = useState(false);
  const [isCalibrate, setCalibrate] = useState(false);
  const [isPlay, setIsPlay] = useState(false);
  const [temps, setTemp] = useState({
    extractionTemp: 0,
    mixingTemp: 0,
    dryingTemp: 0,
  });
  const [materialList, setMaterialList] = useState([]);
  const [processType, setProcessType] = useState("extraction");
  const [proID, setProID] = useState("");
  let overall_time_limit;
  const extraction_limit = 420;
  const polymer_limit = 600;
  const production_limit = 7200;
  if (processType == "production") {
    overall_time_limit = production_limit;
  } else {
    overall_time_limit = extraction_limit;
  }
  useEffect(() => {
    if (processType == "production") {
      var mats = [
        "Fabric (10 meters)",
        "EVA + Resin (350 + 75 grams)",
        "PIB (75 grams)",
        "Release Paper",
        "Menthol/Camphor (20 grams)",
      ];
    } else {
      var mats = ["Leaves (1 500 grams)", "Ethanol (1 liters)"];
    }
    setMaterialList(mats);
  }, [processType]);
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await axios.get("http://localhost:5000/metrics");
        setMetrics(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 1000);
    return () => clearInterval(interval);
  }, []);
  const send_initial_data = async (e) => {
    try {
      var currID = `REC-${Math.floor(Math.random() * 1000) + 1}`;
      const res = await axios.post("http://localhost:5000/add-records", {
        id: currID,
        extraction_yield: 95,
        average_coverage: 0,
        average_defects: 0,
        average_green: 0,
      });
      setProID(currID);
      console.log("Server response:", res.data);
    } catch (err) {
      console.error("Error sending data:", err);
    }
  };
  useEffect(() => {
    if (isStart && processType == "production") {
      send_initial_data();
    } else {
      setRuntime(0);
      setExtractionRuntime(0);
    }
    if (!isStart) {
      setProID();
    }
  }, [isStart]);
  useEffect(() => {
    let interval;
    if (isStart && isPlay && processType == "production") {
      interval = setInterval(() => {
        setRuntime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isStart, isPlay]);

  useEffect(() => {
    let interval;
    if (isStart && isPlay && processType == "extraction") {
      interval = setInterval(() => {
        setExtractionRuntime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isStart, isPlay]);
  return (
    <>
      <link
        rel="stylesheet"
        href="/node_modules/bootstrap/dist/css/bootstrap.css"
      />
      <link rel="stylesheet" href="App.css"></link>
      <div className="container-fluid" id="main">
        <div className="row">
          <div className="col-2 p1" id="side-nav">
            <img
              src="/src/assets/logo.png"
              alt="logo"
              className="img-fluid"
              id="logo-img"
            />
            <br></br>
            <NavList activeNav={activeNav} setActiveNav={setActiveNav} />
          </div>
          <div className="col-10" id="main-content">
            <MainContent title={activeNav}>
              <div
                style={{
                  display: activeNav === "Dashboard" ? "block" : "none",
                }}
              >
                <Dashboard
                  runtime={runtime}
                  extraction_limit={extraction_limit}
                  polymer_limit={polymer_limit}
                  production_limit={production_limit}
                  setTemp={setTemp}
                  temps={temps}
                  metrics={metrics}
                  extractionRuntime={extractionRuntime}
                  processNo={proID}
                />
              </div>

              <div
                style={{ display: activeNav === "Process" ? "block" : "none" }}
              >
                <Process
                  runtime={
                    processType == "extraction" ? extractionRuntime : runtime
                  }
                  setStart={setStart}
                  isStart={isStart}
                  setIsPlay={setIsPlay}
                  isPlay={isPlay}
                  time_limit={overall_time_limit}
                  cameraOpen={cameraOpen}
                  setCameraOpen={setCameraOpen}
                  isCameraActive={isCameraActive}
                  setCameraActive={setCameraActive}
                  isCalibrate={isCalibrate}
                  setCalibrate={setCalibrate}
                  activeNav={activeNav}
                  currID={proID}
                  setProcessType={setProcessType}
                  extractionRuntime={extractionRuntime}
                  materials={materialList}
                  processType={processType}
                />
              </div>
              <div
                style={{
                  display: activeNav === "Camera" ? "block" : "none",
                }}
              >
                <QualityInspectionModule
                  isOpen={cameraOpen}
                  setCameraActive={setCameraActive}
                  isCalibrate={isCalibrate}
                  metrics={metrics}
                  runtime={runtime}
                  isStart={isStart}
                  proID={proID}
                ></QualityInspectionModule>
              </div>
            </MainContent>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
