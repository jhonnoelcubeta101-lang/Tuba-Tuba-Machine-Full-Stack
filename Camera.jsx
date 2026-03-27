import { useEffect, useState, useRef } from "react";

export const CameraFeed = ({
  isOpen,
  isCalibrate,
  setCameraActive,
  place,
  isStart,
  proID,
  runtime,
}) => {
  const [frame, setFrame] = useState(null);
  const socketRef = useRef(null);
  const [startMetrics, setStartMetrics] = useState(false);
  const sendCommand = (cmd) => {
    const socket = socketRef.current;
    if (!socket) return;

    if (socket.readyState === WebSocket.OPEN) {
      socket.send(cmd);
    } else if (socket.readyState === WebSocket.CONNECTING) {
      socket.onopen = () => socket.send(cmd); // overwrite, not stack
    }
  };
  useEffect(() => {
    // create the WebSocket once
    socketRef.current = new WebSocket("ws://localhost:8765");

    socketRef.current.onmessage = (event) => {
      setFrame(`data:image/jpeg;base64,${event.data}`);
    };

    socketRef.current.onerror = () => {
      console.log("Camera connection failed");
    };

    return () => {
      socketRef.current.close();
    };
  }, []);
  // start/stop camera safely
  useEffect(() => {
    setStartMetrics(runtime > 1500);
  }, [runtime]);
  useEffect(() => {
    if (startMetrics) {
      sendCommand(proID);
      sendCommand("START_METRICS");
    } else {
      sendCommand("STOP_METRICS");
    }
  }, [startMetrics]);
  useEffect(() => {
    if (isOpen) {
      sendCommand("START_CAMERA");
    } else {
      sendCommand("STOP_CAMERA");
    }
  }, [isOpen]);
  useEffect(() => {
    if (isCalibrate) {
      sendCommand("CALIBRATE");
    }
  }, [isCalibrate]);
  useEffect(() => {
    if (!isStart) setStartMetrics(false);
  }, [isStart]);
  useEffect(() => {
    if (frame && isOpen) {
      setCameraActive(true);
    } else {
      setCameraActive(false);
    }
  }, [isOpen, frame]);
  if (!isOpen) return <h1 className="grey">CAMERA IS OFF</h1>;
  if (!frame) return <h1 className="grey">CAMERA IS CONNECTING...</h1>;

  return (
    <div className="camera-con">
      <img
        src={frame}
        className={`camera-feed ${place == "camera" ? "forcamera" : "forprocess"}`}
      />
    </div>
  );
};
