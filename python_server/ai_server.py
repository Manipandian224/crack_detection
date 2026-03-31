from flask import Flask, request, jsonify
import base64
from PIL import Image
import io
import cv2
import numpy as np
from ultralytics import YOLO

app = Flask(__name__)

try:
    model = YOLO("crack.pt")
    print("YOLOv8 model loaded successfully!")
except Exception as e:
    print(f"Warning: Failed to load YOLOv8 model at startup. Error: {e}")
    model = None

@app.route('/detect', methods=['POST'])
def detect():
    try:
        data = request.json
        image_base64 = data.get('image', '')

        if ',' in image_base64:
            image_base64 = image_base64.split(',')[1]

        image_data = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_data))
        
        if image.mode != 'RGB':
            image = image.convert('RGB')
            
        open_cv_image = np.array(image) 
        open_cv_image = open_cv_image[:, :, ::-1].copy()

        if model is None:
            return jsonify({"error": "YOLOv8 model failed to initialize."}), 500

        results = model(open_cv_image)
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
        
        confidence = 0
        has_crack = len(output_preds) > 0
        if has_crack:
            confidence = sum(p['confidence'] for p in output_preds) / len(output_preds)

        return jsonify({
            "result": "Crack Detected" if has_crack else "No Crack",
            "confidence": confidence,
            "predictions": output_preds
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)