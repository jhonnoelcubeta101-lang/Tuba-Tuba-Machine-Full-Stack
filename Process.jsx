import { ProgressBar } from "./Progress-bar";
import { useEffect, useState } from "react";
import { CameraFeed } from "./Camera";
import axios from "axios";
var process_logs = [
  "Extraction start",
  "Extraction ended",
  "Extract tank loaded",
  "EVA dispensed",
  "PIB dispensed",
  "Mixture weight reached",
  "Ready for Mixing",
  "Ideal mixing temp reached",
  "Roller started",
  "Soaking started",
  "Drying started",
  "Process finished",
];
export const Process = ({
  runtime,
  setStart,
  isStart,
  setIsPlay,
  isPlay,
  time_limit,
  cameraOpen,
  setCameraOpen,
  isCameraActive,
  setCameraActive,
  isCalibrate,
  setCalibrate,
  activeNav,
  currID,
  setProcessType,
  processType,
  extractionRuntime,
  materials,
}) => {
  const [isDisable, setDisable] = useState(true);
  const [materialsCheck, setMaterialsCheck] = useState([]);
  const [logsAppended, setLogsAppended] = useState([]);
  const [current_logs, setCurrentLogs] = useState([]);
  const [prevDate, setPrevDate] = useState();
  const [machineActive, setMachineActive] = useState(false);
  var all_process_percent = Number((runtime / time_limit) * 100).toFixed(2);
  const [showModal, setShowModal] = useState(false);
  const formatRuntime = (seconds) => {
    const hours = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const secondsLeft = String(seconds % 60).padStart(2, "0");
    return `${hours}:${minutes}:${secondsLeft}`;
  };
  const fetchPrevDate = async () => {
    const res = await axios.get("http://localhost:5000/date");
    setPrevDate(res.data.date_started);
  };
  const fetchProId = async () => {
    const res = await axios.get("http://localhost:5000/date");
    setProID(res.data._id);
  };
  const handleRadio = (type) => {
    setProcessType(type);
    setMaterialsCheck([]);
    setDisable(true);
  };
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/dash");

        if (isMounted) {
          setMachineActive(res.data.status == "online");
        }
      } catch (err) {
        console.error(err);
      }

      setTimeout(fetchData, 1000);
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);
  useEffect(() => {
    fetchPrevDate();
  }, [activeNav]);
  const handleStart = () => {
    setStart((prev) => !prev);
    setIsPlay((prev) => !prev);
  };
  const handlePause = () => {
    setIsPlay((prev) => !prev);
  };

  useEffect(() => {
    if (isStart) {
      fetchPrevDate();
      fetchProId();
    }
  }, [isStart]);
  useEffect(() => {
    if (isStart) {
      handleLogs();
      if (runtime == time_limit) {
        setStart((prev) => !prev);
      }
    }
  }, [runtime, isStart]);
  useEffect(() => {
    if (isStart) {
      if (extractionRuntime == 300) {
        setStart((prev) => !prev);
      }
    }
  }, [extractionRuntime]);
  useEffect(() => {
    // allow CameraFeed to reset calibrate
    window.setCalibrateState = setCalibrate;
  }, []);
  const openCamera = () => {
    setCameraOpen(!cameraOpen);
  };
  const handleCalibrate = () => {
    setCalibrate((prev) => !prev);
  };
  const handleLogs = () => {
    if (
      runtime === 0 &&
      !logsAppended.includes(0) &&
      processType === "extraction"
    ) {
      appendLogs(0);
      setLogsAppended((prev) => [...prev, 0]);
    }

    if (
      runtime === 300 &&
      !logsAppended.includes(1) &&
      processType === "extraction"
    ) {
      appendLogs(1);
      setLogsAppended((prev) => [...prev, 1]);
    }
    if (
      runtime >= 300 &&
      !logsAppended.includes(1) &&
      processType === "extraction"
    ) {
      appendLogs(2);
      setLogsAppended((prev) => [...prev, 2]);
    }

    if (
      runtime > 0 &&
      !logsAppended.includes(3) &&
      processType === "production"
    ) {
      appendLogs(3);
      setLogsAppended((prev) => [...prev, 3]);
    }

    if (
      runtime > 10 &&
      !logsAppended.includes(4) &&
      processType === "production"
    ) {
      appendLogs(4);
      setLogsAppended((prev) => [...prev, 4]);
    }

    if (
      runtime > 20 &&
      !logsAppended.includes(5) &&
      processType === "production"
    ) {
      appendLogs(5);
      setLogsAppended((prev) => [...prev, 5]);
    }
    if (
      runtime > 600 &&
      !logsAppended.includes(8) &&
      processType === "production"
    ) {
      appendLogs(8);
      setLogsAppended((prev) => [...prev, 8]);
    }
    if (
      runtime > 660 &&
      !logsAppended.includes(9) &&
      processType === "production"
    ) {
      appendLogs(9);
      setLogsAppended((prev) => [...prev, 9]);
    }
    if (
      runtime > 1200 &&
      !logsAppended.includes(10) &&
      processType === "production"
    ) {
      appendLogs(10);
      setLogsAppended((prev) => [...prev, 10]);
    }
    if (
      runtime === time_limit &&
      !logsAppended.includes(11) &&
      processType === "production"
    ) {
      appendLogs(11);
      setLogsAppended((prev) => [...prev, 11]);
    }
  };
  const appendLogs = (log_no) => {
    setCurrentLogs((prev) => [...prev, process_logs[log_no]]);
  };
  const handleCheckChange = (e, material) => {
    let updated;
    if (e.target.checked) {
      updated = [...materialsCheck, material];
    } else {
      updated = materialsCheck.filter((item) => item !== material);
    }
    setMaterialsCheck(updated);
    setDisable(updated.length !== materials.length);
  };
  return (
    <div className="containter-fluid">
      <div className="row">
        <div className="col-4">
          <div className="progress-title">Process Start / Stop</div>
          <div className="row">
            <div className="col-4 button-col">
              <button
                className={`btn start-btn ${isStart ? "stopped" : ""}`}
                onClick={() => {
                  if (!isStart) {
                    handleStart(); // start immediately
                  } else {
                    setShowModal(true); // open modal if stopping
                  }
                }}
                disabled={isDisable}
              >
                <div className={isStart ? "stop-icon" : "hide"}></div>
              </button>
            </div>
            <div className="col-4 button-col">
              <button
                className={`btn ${!isPlay ? "play-btn" : "pause-btn"}`}
                disabled={!isStart || processType === "extraction"}
                onClick={handlePause}
              >
                <div className={`pause-rect ${!isPlay ? "hide" : " "}`}></div>
                <div className={`col-1 ${!isPlay ? "hide" : " "}`}></div>
                <div className={`pause-rect ${!isPlay ? "hide" : " "}`}></div>
              </button>
            </div>
            <div className="col-4 radio-col">
              <div className="form-check radio-item-row">
                <input
                  className="btn-check"
                  type="radio"
                  name="productionType"
                  id="extraction"
                  disabled={isStart}
                  autoComplete="off"
                  onChange={() => handleRadio("extraction")}
                  checked={processType === "extraction"}
                />
                <label
                  className="btn btn-outline super-light"
                  htmlFor="extraction"
                >
                  Extraction
                </label>
              </div>
              <div className="form-check radio-item-row">
                <input
                  className="btn-check"
                  type="radio"
                  name="productionType"
                  id="production"
                  disabled={isStart}
                  onChange={() => handleRadio("production")}
                  checked={processType === "production"}
                />
                <label
                  className="btn btn-outline super-light"
                  htmlFor="production"
                >
                  Production
                </label>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-12 mt-6 ps-3 pe-5">
              <ProgressBar title="" progress={all_process_percent} />
            </div>
          </div>
          <hr className="line mt-5 mb-5"></hr>
          <div className="row">
            <div className="col-12 camera-col">
              <div className="row mt-3">
                <p className="progress-title col-6">Camera Preview</p>
                <div className="col-6 d-flex justify-content-end">
                  <div class="form-check form-switch">
                    <input
                      class="form-check-input toggle"
                      type="checkbox"
                      id="flexSwitchCheckDefault"
                      onChange={openCamera}
                    />
                    <label
                      class="form-check-label light ms-3"
                      htmlFor="flexSwitchCheckDefault"
                    >
                      Camera
                    </label>
                  </div>
                </div>
              </div>
              <button
                className="btn setup-btn calibrate-btn"
                onClick={handleCalibrate}
                disabled={!isCameraActive}
              >
                Calibrate
              </button>
              <div className="camera-prev-con cards">
                <CameraFeed
                  isOpen={cameraOpen}
                  isCalibrate={isCalibrate}
                  setCameraActive={setCameraActive}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="col-4">
          <div className="col-12">
            <div className="material-con cards d-flex justify-content-center flex-column">
              <p className="progress-title">
                Material Status <br></br>
                <small>Please make sure all materials are loaded</small>
              </p>
              <div className="material-cb">
                {materials.map((items, index) => (
                  <div className="form-check" key={index}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`check${index}`}
                      checked={materialsCheck.includes(items)}
                      disabled={isStart}
                      onChange={(e) => handleCheckChange(e, items)}
                    />

                    <label
                      className="form-check-label light ms-3 mt-1"
                      htmlFor={`check${index}`}
                    >
                      {items}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="cards process-logs-col">
              <h4 className="progress-title">Process logs</h4>
              <ul className="list-group">
                {current_logs.map((logs, index) => (
                  <li id={`log${index}`} className="list-group-item">
                    {logs}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="col-4">
          <div className="cards">
            <div className="dark-cards">
              <h1 className={machineActive ? "accent" : "red"}>
                {machineActive ? "SYSTEM ONLINE" : "SYSTEM OFFLINE"}
              </h1>
              <p className="light">
                {machineActive && isStart
                  ? "Machine running"
                  : machineActive && !isStart
                    ? "Machine on stand by"
                    : !machineActive
                      ? "Machine is offline"
                      : "Unknown State"}
              </p>
            </div>
            <div className="dark-cards">
              <h1 className="grey">Runtime</h1>
              <p className="card-val">{formatRuntime(runtime)}</p>
            </div>
            <div className="dark-cards">
              <h1 className="grey">Previous Cycle</h1>
              <p className="card-val">{prevDate}</p>
            </div>
          </div>
          <div className="cards process-no-col">
            <h1 className="grey">Process No.</h1>
            <h1 className="card-val">{currID}</h1>
          </div>
        </div>
      </div>
      {showModal && (
        <div className="custom-modal-backdrop">
          <div className="custom-modal-dialog">
            <div className="custom-modal-content">
              <div className="custom-modal-header">
                <h5 className="custom-modal-title">Confirm Stop</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <div className="custom-modal-body">
                Are you sure you want to stop the {processType}?
              </div>

              <div className="custom-modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-danger"
                  onClick={() => {
                    handleStart(); // stop process
                    setShowModal(false);
                  }}
                >
                  Stop
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
