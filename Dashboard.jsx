import { ProgressBar } from "./Progress-bar";
import { TempRow } from "./Temp-row";
import { useEffect, useState } from "react";
import axios from "axios";
export const Dashboard = ({
  runtime,
  extraction_limit,
  polymer_limit,
  production_limit,
  setTemp,
  temps,
  metrics,
  extractionRuntime,
  processNo,
}) => {
  //============================
  //---EXTRACTION YIELD---------
  //============================
  var ethanol_weight = 790;
  var leaves_weight = 500;
  const [currYield, setCurrYield] = useState(0);
  const [currExtractionWeigth, setCurrExtractionWeight] = useState(0);
  const [currMixtureWeight, setCurrMixtureWeight] = useState(0);
  const [isSoaking, setSoaking] = useState(false);
  const [isDrying, setDrying] = useState(false);
  const [finalYield, setFinalYield] = useState(0);
  const [soakingTime, setSoakingTime] = useState(0);
  var ExtractYield =
    ((currExtractionWeigth - ethanol_weight) / leaves_weight) * 100;
  useEffect(() => {
    setCurrYield(ExtractYield);
  }, [currExtractionWeigth]);
  useEffect(() => {
    if (runtime > 660) {
      let interval;
      interval = setInterval(() => {
        setSoakingTime((prev) => prev + 1);
      }, 1000);
      return clearInterval(interval);
    }
    if (soakingTime > 600 || runtime == 0) {
      setSoakingTime(0);
    }
    setDrying(runtime > 1200);
  }, [runtime]);
  //============
  //-DASH UPDATE
  //============
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/dash");

        if (isMounted) {
          setTemp({
            extractionTemp: res.data.extractionTemp ?? 0,
            mixingTemp: res.data.mixingTemp ?? 0,
            dryingTemp: res.data.dryingTemp ?? 0,
          });
          setCurrExtractionWeight(res.data.extractionWeight);
          setCurrMixtureWeight(res.data.mixingWeight);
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

  //=============================
  //------Percentages------------
  //============================
  var extraction_percent = Number(
    ((extractionRuntime / extraction_limit) * 100).toFixed(2),
  );
  let final_extraction_percent;
  var polymer_percent = Number(((runtime / polymer_limit) * 100).toFixed(2));
  let final_polymer_percent;
  var production_percent = Number(
    (((runtime - polymer_limit) / production_limit) * 100).toFixed(2),
  );
  let final_production_percent;
  var totalLength = 10;
  var lengthDone =
    production_percent < 0
      ? 0
      : Number((production_percent * totalLength) / 100).toFixed(3);
  if (extraction_percent > 100) {
    final_extraction_percent = 100;
  } else {
    final_extraction_percent = extraction_percent;
  }
  final_polymer_percent = Math.min(100, Math.max(0, polymer_percent));
  final_production_percent =
    production_percent > 100 ? 100 : production_percent;
  final_production_percent = production_percent < 0 ? 0 : production_percent;
  //===================================
  //----FORMAT SOAKING TIME------------
  //===================================
  const formatRuntime = (seconds) => {
    if (seconds > 720) {
      const hours = String(Math.floor(seconds / 3600)).padStart(2, "0");
      const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(
        2,
        "0",
      );
      const secondsLeft = String(seconds % 60).padStart(2, "0");
      return `${minutes}:${secondsLeft}`;
    } else {
      return `00:00`;
    }
  };
  //==================================
  //-------STATES---------------------
  //==================================
  useEffect(() => {
    if (runtime > 720) {
      setSoaking(true);
    } else {
      setSoaking(false);
    }
  }, [runtime]);
  return (
    <div className="container-fluid dash_main">
      <div className="row">
        <div className="col-5">
          <div className="cards" id="progress-card">
            <ProgressBar
              title="Extraction"
              progress={final_extraction_percent}
            />
            <ProgressBar
              title="Polymer Mixing"
              progress={final_polymer_percent}
            />
            <ProgressBar
              title="Production"
              progress={final_production_percent}
            />
          </div>
          <div className="cards mt-5" id="weight-card">
            <div className="col-12">
              <h4>Mixture weight </h4>
            </div>
            <h1 className="accent">{currMixtureWeight} grams</h1>
          </div>
          <div className="cards p-5 mt-5">
            <table className="details-table">
              <thead></thead>
              <tbody>
                <tr>
                  <td className="parameter-name">Process No:</td>
                  <td>{processNo}</td>
                </tr>
                <tr>
                  <td className="parameter-name">Length Done:</td>
                  <td className="accent">{lengthDone} meters</td>
                </tr>
                <tr>
                  <td className="parameter-name">Total Length:</td>
                  <td>{totalLength} meters</td>
                </tr>
                <tr>
                  <td className="parameter-name">Soaking</td>
                  <td className={isSoaking ? "accent" : "red"}>
                    {isSoaking ? "Yes" : "No"}
                  </td>
                </tr>
                <tr>
                  <td className="parameter-name">Drying</td>
                  <td className={isDrying ? "accent" : "red"}>
                    {isDrying ? "Yes" : "No"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="col-7 temp-section">
          <TempRow rowTitle="Real-Time" temp_val={temps} />
          <TempRow rowTitle="Limit" temp_val={temps} />
          <div className="row mt-4">
            <div className="col-4">
              <div className="cards temp-card">
                <p className="temp-title">Average Defects Found</p>
                <p className="temp-value">
                  {metrics &&
                  metrics.length > 0 &&
                  metrics[metrics.length - 1]?.averageDefects != null
                    ? metrics[metrics.length - 1].averageDefects
                    : 0}
                </p>
                <p
                  className={
                    metrics[metrics.length - 1]?.averageDefects == null ||
                    Number(metrics[metrics.length - 1]?.averageDefects) < 10
                      ? "accent low-status"
                      : "red low-status"
                  }
                >
                  {metrics[metrics.length - 1]?.averageDefects == null ||
                  Number(metrics[metrics.length - 1]?.averageDefects) < 10
                    ? "PASSED"
                    : "FAILED"}
                </p>
              </div>
            </div>
            <div className="col-4">
              <div className="cards temp-card">
                <p className="temp-title">Extraction Yield</p>
                <p className="temp-value">
                  {!currYield ? 0 : currYield < 0 ? 0 : currYield}%
                </p>
                <p
                  className={
                    !currYield || currYield < 5
                      ? "red low-status"
                      : "accent low-status"
                  }
                >
                  {!currYield || currYield < 5 ? "FAILED" : "PASSED"}
                </p>
              </div>
            </div>
            <div className="col-4">
              <div className="cards temp-card">
                <p className="temp-title">Soaking Time</p>
                <p className="temp-value">{formatRuntime(soakingTime)}</p>
                <p
                  className={`${runtime < 720 ? "stand-by" : "accent"} low-status`}
                >
                  {runtime < 720 ? "On Stand By" : "Soaking"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
