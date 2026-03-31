import os
import base64
import numpy as np
import cv2
from flask import Flask, request, jsonify
from flask_cors import CORS
from ultralytics import YOLO

app = Flask(__name__)
CORS(app)

# Initialize the YOLOv8 model
try:
    model = YOLO("crack.pt")
    print("Custom model loaded successfully")
except Exception as e:
    print(f"Failed to load local model: {e}")
    model = None

# Home route
@app.route('/')
def home():
    return "YOLO Crack Detection Server Running"

# Detection route
@app.route('/detect', methods=['POST'])
def detect():
    data = request.json
    if not data or 'image' not in data:
        return jsonify({'error': 'No image provided'}), 400
    
    base64_img = data['image']
    
    if base64_img.startswith('data:image'):
        base64_img = base64_img.split(',')[1]
        
    try:
        img_data = base64.b64decode(base64_img)
        np_arr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    except Exception as e:
        return jsonify({'error': f'Failed to decode image: {str(e)}'}), 400

    if img is None:
        return jsonify({'error': 'Image decoding resulted in None'}), 400

    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500

    try:
        results = model(img, conf=0.15)  # lowered threshold for better crack detection
        output_preds = []
        
        for r in results:
            boxes = r.boxes
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                cls = int(box.cls[0])
                
                width = x2 - x1
                height = y2 - y1
                center_x = x1 + width / 2
                center_y = y1 + height / 2
                
                output_preds.append({
                    'x': center_x,
                    'y': center_y,
                    'width': width,
                    'height': height,
                    'confidence': conf,
                    'class': model.names[cls]
                })

        has_crack = len(output_preds) > 0
        confidence = 0
        if has_crack:
            confidence = sum([p['confidence'] for p in output_preds]) / len(output_preds)
        
        return jsonify({
            'result': 'Crack Detected' if has_crack else 'No Crack',
            'confidence': confidence,
            'predictions': output_preds
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Inference failed: {str(e)}'}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)