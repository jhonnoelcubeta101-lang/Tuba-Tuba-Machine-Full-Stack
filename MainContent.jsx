import { useState, useEffect } from "react";
export const MainContent = ({ title, children }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  const [fade, setFade] = useState(false);
  useEffect(() => {
    setFade(true);
    const timer = setTimeout(() => setFade(false), 300); // match CSS duration
    return () => clearTimeout(timer);
  }, [title]);
  const timeString = currentTime.toLocaleTimeString();
  const dateString = currentTime.toLocaleDateString();
  return (
    <div className="container-fluid content">
      <div className="row">
        <div className="col-12 d-flex justify-content-end">
          <p id="date">
            {dateString} {timeString}
          </p>
        </div>
        <div className="col-12">
          <h1 className={`page-title p-5 ${fade ? "fade-in" : "clear"}`}>
            <strong>
              {title === "Process"
                ? "Process Control Panel"
                : title === "Camera"
                  ? "Quality Inspection Metrics"
                  : title}
            </strong>
          </h1>
          <hr className="line"></hr>
        </div>
      </div>

      <div className="row content">
        <div className="col-12">{children}</div>
      </div>
    </div>
  );
};
