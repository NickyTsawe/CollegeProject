from fastapi import FastAPI, Form
from fastapi.responses import FileResponse
from PIL import Image, ImageDraw, ImageFont
import os

app = FastAPI()

FLYER_TEMPLATES = {
    "template1": "flyer_template1.png",
    "template2": "flyer_template2.png",
    "template3": "flyer_template3.png",
}

OUTPUT_PATH = "flyer_final.png"

def generate_flyer(guest_name, topic, date, time, venue, selected_template):
    """Generates a flyer based on the selected template and event details."""
    
    if selected_template not in FLYER_TEMPLATES:
        return {"error": "Invalid flyer template selected!"}

    image_path = FLYER_TEMPLATES[selected_template]

    if not os.path.exists(image_path):
        return {"error": "Flyer template not found!"}

    print(f"✅ Generating flyer using template: {selected_template}")

    # Load the selected flyer template
    image = Image.open(image_path)
    draw = ImageDraw.Draw(image)

    # Load fonts
    try:
        topic_font = ImageFont.truetype("arialbd.ttf", 100)
        text_font = ImageFont.truetype("arialbd.ttf", 70)
        italic_font = ImageFont.truetype("arialbi.ttf", 70)
    except IOError:
        print("⚠️ Warning: Custom fonts not found. Using default font.")
        topic_font = text_font = italic_font = ImageFont.load_default()

    # Define text positions (UNCHANGED)
    topic_coords = (350, 550)
    guest_name_coords = (450, 850)
    time_coords = (150, 1200)
    date_coords = (700, 1200)
    venue_coords = (300, 1400)

    # Add text to flyer
    draw.text(topic_coords, topic, fill="black", font=topic_font)
    draw.text(guest_name_coords, f"By - {guest_name}", fill="black", font=text_font)
    draw.text(time_coords, f"Time: {time}", fill="black", font=text_font)
    draw.text(date_coords, f"Date: {date}", fill="black", font=italic_font)
    draw.text(venue_coords, f"Venue: {venue}", fill="black", font=text_font)

    # Save the flyer
    image.save(OUTPUT_PATH)
    print("✅ Flyer saved successfully!")

    return OUTPUT_PATH  # Return the flyer file path

@app.post("/generate_flyer/")
async def api_generate_flyer(
    guest_name: str = Form(...),
    topic: str = Form(...),
    date: str = Form(...),
    time: str = Form(...),
    venue: str = Form(...),
    selected_template: str = Form(...)
):
    """API endpoint to generate a flyer based on user input."""

    print(f"📥 Received Data:\nGuest: {guest_name}, Topic: {topic}, Date: {date}, Time: {time}, Venue: {venue}, Template: {selected_template}")

    flyer_path = generate_flyer(guest_name, topic, date, time, venue, selected_template)

    if isinstance(flyer_path, dict) and "error" in flyer_path:
        print("❌ Error generating flyer!")
        return flyer_path

    return FileResponse(flyer_path, media_type="image/png", filename="flyer.png")
