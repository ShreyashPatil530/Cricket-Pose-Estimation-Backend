import cv2
from ultralytics import YOLO
import numpy as np
import pandas as pd
import os
import argparse

# Load YOLOv8-pose model
script_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(script_dir, 'yolov8n-pose.pt')
model = YOLO(model_path)

def calculate_angle(a, b, c):
    a, b, c = np.array(a), np.array(b), np.array(c)
    radians = np.arctan2(c[1]-b[1], c[0]-b[0]) - np.arctan2(a[1]-b[1], a[0]-b[0])
    angle = np.abs(radians*180.0/np.pi)
    if angle > 180.0:
        angle = 360 - angle
    return angle

def process_video(input_path, output_path, csv_path):
    print(f"Opening video: {input_path}")
    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        print(f"Error: Could not open video {input_path}")
        return

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    if fps == 0 or fps is None:
        fps = 30
    
    # Try H264 (avc1) for web compatibility, fallback to mp4v
    fourcc = cv2.VideoWriter_fourcc(*'avc1')
    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
    if not out.isOpened():
        print("Falling back to mp4v codec")
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

    data_list = []
    frame_count = 0

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # Skeleton detection
        results = model(frame, verbose=False)
        
        if results and len(results[0].keypoints) > 0:
            # results[0].plot() returns the annotated frame (Bgr)
            ann_frame = results[0].plot()
            
            kpts = results[0].keypoints.data[0].cpu().numpy()
            # Decide side based on shoulder visibility/position
            side = "right" if kpts[6][2] > kpts[5][2] else "left"
            pts = (6,8,10,12,14,16) if side == "right" else (5,7,9,11,13,15)
            
            # Elbow Angle
            e_a = calculate_angle(kpts[pts[0]][:2], kpts[pts[1]][:2], kpts[pts[2]][:2])
            # Knee Angle
            k_a = calculate_angle(kpts[pts[3]][:2], kpts[pts[4]][:2], kpts[pts[5]][:2])
            
            data_list.append({'frame': frame_count, 'side': side, 'elbow': e_a, 'knee': k_a})
            
            # Draw custom overlays
            overlay_txt = f"Side: {side.upper()} | ELBOW: {int(e_a)}deg | KNEE: {int(k_a)}deg"
            cv2.putText(ann_frame, overlay_txt, (30, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
            
            # Highlight points of interest
            for p_idx in pts:
                pos = (int(kpts[p_idx][0]), int(kpts[p_idx][1]))
                cv2.circle(ann_frame, pos, 5, (0, 0, 255), -1)

            out.write(ann_frame)
        else:
            out.write(frame)
        
        frame_count += 1
        if frame_count % 30 == 0:
            print(f"Processed {frame_count} frames...")

    cap.release()
    out.release()
    print(f"Finished. Saved video to {output_path}")
    pd.DataFrame(data_list).to_csv(csv_path, index=False)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', required=True)
    parser.add_argument('--output', required=True)
    parser.add_argument('--csv', required=True)
    args = parser.parse_args()
    process_video(args.input, args.output, args.csv)
