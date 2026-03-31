import os
import time
import io
from PIL import Image
from ultralytics import YOLO
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables from .env.local in the root directory
load_dotenv(dotenv_path="../.env.local")

SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("Error: Missing Supabase credentials in .env.local")
    exit(1)

# Initialize Supabase Client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Load YOLOv8 Model
model_path = "crack.pt"
if not os.path.exists(model_path):
    print(f"Warning: {model_path} not found. Using default yolov8n.pt for testing.")
    model_path = "yolov8n.pt"

try:
    model = YOLO(model_path)
    print(f"YOLOv8 Model loaded: {model_path}")
except Exception as e:
    print(f"Error loading YOLO model: {e}")
    exit(1)

def get_processed_images():
    """Fetch list of already processed image names from Supabase DB."""
    try:
      response = supabase.table("crack_detection").select("image_name").execute()
      return {item["image_name"] for item in response.data}
    except Exception as e:
      print(f"Error fetching processed images: {e}")
      return set()

def process_image(file_info):
    """Download, analyze, and save results for a single image."""
    file_name = file_info["name"]
    print(f"Processing image: {file_name}...")

    try:
        # 1. Download image from Supabase Storage
        res = supabase.storage.from_("crack-images").download(file_name)
        image = Image.open(io.BytesIO(res))

        # 2. Run Inference
        results = model(image)
        
        # 3. Parse Results
        crack_detected = False
        max_conf = 0.0
        
        for r in results:
            if len(r.boxes) > 0:
                crack_detected = True
                max_conf = float(max(r.boxes.conf))
        
        # 4. Save to Database
        data = {
            "image_name": file_name,
            "crack_detected": crack_detected,
            "confidence": max_conf
        }
        
        supabase.table("crack_detection").insert(data).execute()
        print(f"✓ Saved result for {file_name}: Crack={crack_detected}, Conf={max_conf:.2f}")

    except Exception as e:
        print(f"Error processing {file_name}: {e}")

def main():
    print("Starting Automated Crack Detection Worker...")
    print("Polling 'crack-images' bucket every 10 seconds...")

    while True:
        try:
            # 1. List files in storage bucket
            files = supabase.storage.from_("crack-images").list()
            
            if not files:
                print("No files found in bucket.")
            else:
                # 2. Get list of already processed images
                processed_images = get_processed_images()
                
                # 3. Find new images
                new_files = [f for f in files if f["name"] not in processed_images and f["name"] != ".emptyFolderPlaceholder"]
                
                if new_files:
                    print(f"Found {len(new_files)} new images to process.")
                    for file_info in new_files:
                        process_image(file_info)
                else:
                    print("No new images to process.")

        except Exception as e:
            print(f"Worker Loop Error: {e}")

        # 4. Wait for 10 seconds
        time.sleep(10)

if __name__ == "__main__":
    main()
