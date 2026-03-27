import { CameraFeed } from "./Camera";
import { Chart } from "./CoverageChart";
export const QualityInspectionModule = ({
  isOpen,
  isCalibrate,
  setCameraActive,
  metrics,
  runtime,
  isStart,
  proID,
}) => {
  return (
    <div className="container-fluid">
      <div className="row d-flex align-items-center">
        <div className="col-6">
          <div className="qi-container cards">
            <CameraFeed
              isOpen={isOpen}
              isCalibrate={isCalibrate}
              setCameraActive={setCameraActive}
              place={"camera"}
              runtime={runtime}
              isStart={isStart}
              proID={proID}
            />
          </div>
        </div>
        <div className="col-6">
          <div className="cards metrics-con">
            <Chart
              metrics={metrics}
              chartTItle={"Film Coverage"}
              section={"coverage"}
            ></Chart>
            <Chart
              metrics={metrics}
              chartTItle={"Average Number of Defects"}
              section={"defects"}
            ></Chart>
            <Chart
              metrics={metrics}
              chartTItle={"Average Green Values"}
              section={"green"}
            ></Chart>
          </div>
        </div>
      </div>
    </div>
  );
};
