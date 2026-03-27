import asyncio
import websockets
import cv2
import numpy as np
import base64
import signal
import sys

cap = None
camera_on = False
clients = set()

# ROI variables
x1, y1, x2, y2 = 0, 0, 0, 0
roi_selected = False

# For custom ROI selection
drawing = False
temp_frame = None


def process_frame(frame):
    global x1, y1, x2, y2, roi_selected
    if roi_selected:
        roi = frame[y1:y2, x1:x2]
        if roi.size != 0:
            hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
            lower_black = np.array([0, 0, 0])
            upper_black = np.array([180, 255, 120])
            mask_black = cv2.inRange(hsv, lower_black, upper_black)
            kernel = np.ones((3, 3), np.uint8)
            mask_black_clean = cv2.morphologyEx(
                mask_black, cv2.MORPH_OPEN, kernel, iterations=2
            )
            contours, _ = cv2.findContours(
                mask_black_clean, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
            )

            defect_count = 0
            roi_area = roi.shape[0] * roi.shape[1]
            min_defect_area = roi_area * 0.001

            for c in contours:
                if cv2.contourArea(c) > min_defect_area:
                    defect_count += 1
                    c[:, :, 0] += x1
                    c[:, :, 1] += y1
                    cv2.drawContours(frame, [c], -1, (0, 0, 255), 2)

            black_ratio = 1 - (np.sum(mask_black > 0) / mask_black.size)
            overlay = np.zeros_like(roi)
            overlay[mask_black > 0] = (0, 0, 0)
            overlay[mask_black == 0] = (0, 0, 255)
            roi_colored = cv2.addWeighted(roi, 0.5, overlay, 0.5, 0)
            frame[y1:y2, x1:x2] = roi_colored

            cv2.putText(
                frame,
                f"Film Coverage: {black_ratio*100:.1f}%",
                (10, 20),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 0),
                2,
            )
            cv2.putText(
                frame,
                f"Defects: {defect_count}",
                (10, 45),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 0, 255),
                2,
            )
            cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)
    return frame


# --- Custom ROI mouse callback ---
def roi_mouse_callback(event, x, y, flags, param):
    global drawing, x1, y1, x2, y2, roi_selected, temp_frame
    frame = param

    if event == cv2.EVENT_LBUTTONDOWN:
        drawing = True
        x1, y1 = x, y
    elif event == cv2.EVENT_MOUSEMOVE and drawing:
        temp = frame.copy()
        cv2.rectangle(temp, (x1, y1), (x, y), (0, 255, 0), 2)
        cv2.imshow("Calibration", temp)
    elif event == cv2.EVENT_LBUTTONUP:
        drawing = False
        x2, y2 = x, y
        roi_selected = True
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
        cv2.imshow("Calibration", frame)
        cv2.waitKey(200)
        cv2.destroyWindow("Calibration")
        print(f"ROI selected: {x1},{y1},{x2},{y2}")


# --- WebSocket handler ---
async def handle_client(websocket):
    global cap, camera_on, roi_selected, temp_frame
    print("Client connected")
    clients.add(websocket)
    try:
        async for message in websocket:
            if message == "START_CAMERA":
                if not camera_on:
                    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
                    camera_on = True
                    print("Camera started")

            elif message == "STOP_CAMERA":
                if cap:
                    cap.release()
                    cap = None
                camera_on = False
                print("Camera stopped")

            elif message == "CALIBRATE":
                if camera_on and cap:
                    ret, frame = cap.read()
                    if not ret:
                        print("Failed to grab frame")
                        continue

                    # Window at 50% screen size and centered
                    screen_res = (1920, 1080)
                    width, height = screen_res[0] // 2, screen_res[1] // 2
                    cv2.namedWindow("Calibration", cv2.WINDOW_NORMAL)
                    cv2.setWindowProperty("Calibration", cv2.WND_PROP_TOPMOST, 1)
                    cv2.resizeWindow("Calibration", width, height)
                    cv2.moveWindow(
                        "Calibration", screen_res[0] // 4, screen_res[1] // 4
                    )

                    temp_frame = frame.copy()
                    cv2.setMouseCallback("Calibration", roi_mouse_callback, temp_frame)
                    cv2.imshow("Calibration", temp_frame)
                    cv2.waitKey(0)  # Wait for user to select ROI
    except websockets.ConnectionClosed:
        print("Client disconnected")
    finally:
        clients.remove(websocket)
        if not clients and camera_on and cap:
            cap.release()
            cap = None
            camera_on = False
            print("Camera released (no clients)")


# --- Broadcast frames to clients ---
async def broadcast_frames():
    global cap, camera_on
    while True:
        if camera_on and cap and clients:
            ret, frame = cap.read()
            if ret:
                frame = process_frame(frame)
                _, buffer = cv2.imencode(".jpg", frame)
                frame_b64 = base64.b64encode(buffer).decode("utf-8")
                await asyncio.gather(*(client.send(frame_b64) for client in clients))
        await asyncio.sleep(0.03)


# --- Main ---
async def main():
    server = await websockets.serve(handle_client, "localhost", 8765)
    print("Camera WebSocket running on ws://localhost:8765")
    await broadcast_frames()


# --- Signal handler ---
def signal_handler(sig, frame):
    global cap
    print("\nExiting...")
    if cap:
        cap.release()
    cv2.destroyAllWindows()
    sys.exit(0)


signal.signal(signal.SIGINT, signal_handler)
signal.signal(signal.SIGTERM, signal_handler)

asyncio.run(main())
