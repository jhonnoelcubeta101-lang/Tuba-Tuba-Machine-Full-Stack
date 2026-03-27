import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useRef, useEffect } from "react";

export const Chart = ({ metrics, chartTItle, section }) => {
  const scrollRef = useRef();
  let formattedData;
  let xLabel;
  let dk;
  let color;
  let maxY;

  if (section === "coverage") {
    xLabel = "Coverage (%)";
    dk = "coverage";
    color = "#a13cff";
    maxY = 100;
    formattedData = metrics.map((item) => ({
      time: new Date(item.timestamp * 1000).toLocaleTimeString(),
      coverage: Number(item.averageCoverage), // keep as number
    }));
  } else if (section === "green") {
    maxY = 100;
    xLabel = "Green Values";
    dk = "green";
    color = "#ABF600";
    formattedData = metrics.map((item) => ({
      time: new Date(item.timestamp * 1000).toLocaleTimeString(),
      defects: Number(item.averageGreen),
    }));
  } else {
    maxY = 20;
    xLabel = "Ave Defects";
    dk = "defects";
    color = "#f62d00";
    formattedData = metrics.map((item) => ({
      time: new Date(item.timestamp * 1000).toLocaleTimeString(),
      defects: Number(item.averageDefects),
    }));
  }

  // Scroll to the right whenever data changes
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    el.scrollLeft = el.scrollWidth; // always scroll to the right
  }, [formattedData]);

  return (
    <div>
      <h1 className="light">{chartTItle}</h1>

      <div
        className="scroll-container"
        ref={scrollRef}
        style={{
          width: "100%",
          overflowX: "auto",
          whiteSpace: "nowrap", // ensures horizontal scrolling
        }}
      >
        <div
          style={{
            display: "inline-block",
            minWidth: formattedData.length * 80,
          }}
        >
          <LineChart
            data={formattedData}
            width={Math.max(formattedData.length * 80, 500)}
            height={300}
            margin={{ right: 40 }} // extra space so last point is visible
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              label={{ value: "Time", position: "insideBottom", offset: -5 }}
            />
            <YAxis
              domain={[0, maxY]}
              label={{ value: xLabel, angle: -90, position: "insideLeft" }}
            />
            <Tooltip />
            <Line type="monotone" dataKey={dk} stroke={color} />
          </LineChart>
        </div>
      </div>
    </div>
  );
};
