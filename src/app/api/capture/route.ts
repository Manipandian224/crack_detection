import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const imageUrl = body.imageUrl || '';

    if (!imageUrl) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    let base64Data = '';
    
    // Check if it's already a base64 string from a webcam stream
    if (imageUrl.startsWith('data:image')) {
      base64Data = imageUrl.split(',')[1];
    } else if (imageUrl.startsWith('http')) {
      // It's a Supabase Storage or external URL. We need to download and convert it to Base64
      const imageRes = await fetch(imageUrl);
      if (!imageRes.ok) {
        return NextResponse.json({ error: "Failed to download image from Storage URL" }, { status: 400 });
      }
      const arrayBuffer = await imageRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      base64Data = buffer.toString('base64');
    } else {
      return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
    }

    // Configurable YOLO API Endpoint
    const flaskUrl = process.env.YOLO_API_URL || "http://127.0.0.1:5000/detect";
    const apiKey = process.env.YOLO_API_KEY || "ul_e08dce5d9b8a2c8811fb2f1cd132b9e6fcfb99c4";

    const fetchHeaders: Record<string, string> = {
      "Content-Type": "application/json"
    };

    // If an API key is provided, bind it to standard Authorization headers
    if (apiKey) {
      fetchHeaders["Authorization"] = `Bearer ${apiKey}`;
      fetchHeaders["x-api-key"] = apiKey; // For compatibility with different generic API gateways
    }

    // Call Local or Remote Python AI Server
    const flaskRes = await fetch(flaskUrl, {
      method: "POST",
      headers: fetchHeaders,
      body: JSON.stringify({
        image: base64Data
      })
    });

    if (!flaskRes.ok) {
      const errorText = await flaskRes.text();
      console.error("Flask API error:", errorText);
      return NextResponse.json({ error: errorText }, { status: 500 });
    }

    const resultJSON = await flaskRes.json();
    console.log("Python Inference Result:", resultJSON);

    // Extract predictions
    const predictions = resultJSON.predictions || [];

    const hasCrack = predictions.length > 0;
    const confidence = resultJSON.confidence || 0;
    const result = resultJSON.result || (hasCrack ? "Crack Detected" : "No Crack");

    return NextResponse.json({
      result,
      confidence,
      predictions,
      imageUrl
    });

  } catch (error) {
    console.error('Error in YOLOv8 inference:', error);
    return NextResponse.json(
      { error: 'Failed to process image' },
      { status: 500 }
    );
  }
}