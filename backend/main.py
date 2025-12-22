import os
import logging
import json
import uvicorn
import mysql.connector
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from google.oauth2 import service_account
from googleapiclient.discovery import build
from pydantic import BaseModel
from typing import List
from docx import Document
from fastapi.responses import StreamingResponse
from PIL import Image, ImageDraw, ImageFont
from io import BytesIO
from fastapi.responses import FileResponse
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import sessionmaker, Session, declarative_base
from fastapi import Depends 
import googleapiclient.discovery_cache
from docx.shared import Pt
from fastapi.responses import JSONResponse
from fastapi import UploadFile, File, Form
from io import StringIO
import pandas as pd
from sqlalchemy import create_engine
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
import socket
import uuid
import io
import qrcode
import time
import threading
from fastapi.responses import HTMLResponse



# Initialize logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins, you can restrict this to specific URLs
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods, you can specify specific ones like ["POST", "GET"]
    allow_headers=["*"],  # Allows all headers
)

# Constants
FORM_ID = "17wn7blz0zrZi559qrUO9k9W5hOfVqKeDqvcW5lK6oz0"
SERVICE_ACCOUNT_FILE = 'useful-shell-387415-b7116d62ce3c.json'
SCOPES = ['https://www.googleapis.com/auth/forms.body']

def get_google_service():
    creds = service_account.Credentials.from_service_account_file(
        SERVICE_ACCOUNT_FILE, scopes=SCOPES)
    service = build('forms', 'v1', credentials=creds)
    return service

class FormRequest(BaseModel):
    additional_fields: list

@app.post("/create-form/")
async def create_form(request: FormRequest):
    service = get_google_service()

    # If no additional fields are provided, just generate the form and sheet links
    if not request.additional_fields:
        form_link = f"https://docs.google.com/forms/d/{FORM_ID}/viewform"
        sheet_link = "https://docs.google.com/spreadsheets/d/1mXwlb4_8-kEY4l_Apz8YiopiRE-IFvGGDVCfLupRJjw"
        return JSONResponse(content={"form_link": form_link, "sheet_link": sheet_link}, status_code=200)

    # Get existing form structure (optional, just for reference)
    try:
        existing_form = service.forms().get(formId=FORM_ID).execute()
        items = existing_form.get('items', [])
        
        # Prepare the new fields if any additional fields are provided
        new_fields = []
        for field in request.additional_fields:
            new_fields.append({
                "createItem": {
                    "item": {
                        "title": field,
                        "questionItem": {
                            "question": {
                                "required": False,
                                "textQuestion": {}
                            }
                        }
                    },
                    "location": {"index": len(items)}  # Ensure it's appended at the last position
                }
            })

        # Update form with new fields at the end
        if new_fields:
            response = service.forms().batchUpdate(formId=FORM_ID, body={"requests": new_fields}).execute()

        # Generate the form and sheet links
        form_link = f"https://docs.google.com/forms/d/{FORM_ID}/viewform"
        sheet_link = "https://docs.google.com/spreadsheets/d/1mXwlb4_8-kEY4l_Apz8YiopiRE-IFvGGDVCfLupRJjw"
        
        return JSONResponse(content={"form_link": form_link, "sheet_link": sheet_link}, status_code=200)

    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to create form")

# -------------------------- Flyer Generator Functionality -------------------------- #
# Load flyer template details from JSON
TEMPLATE_FILE = "flyer_templates.json"
DEFAULT_FONT_PATH = "templates/arial.ttf"

if not os.path.exists(TEMPLATE_FILE):
    raise Exception(f"⚠️ Missing configuration file: {TEMPLATE_FILE}")

with open(TEMPLATE_FILE, "r") as f:
    FLYER_TEMPLATES = json.load(f)

class FlyerRequest(BaseModel):
    template: str
    topic: str
    guest_name: str
    date: str
    time: str
    venue: str

def hex_to_rgb(hex_color):
    """Convert HEX color code to RGB tuple."""
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

@app.post("/generate-flyer/")
async def generate_flyer(request: FlyerRequest):
    """Generate a flyer dynamically based on the template configuration."""
    try:
        template_data = FLYER_TEMPLATES.get(request.template)
        if not template_data:
            raise HTTPException(status_code=400, detail="Invalid or missing flyer template.")

        flyer_template_path = template_data["image"]
        coordinates = template_data["coordinates"]
        font_sizes = template_data["font_size"]
        colors = template_data["color"]
        font_styles = template_data.get("font_style", {})  # Optional font styles

        if not os.path.exists(flyer_template_path):
            raise HTTPException(status_code=400, detail="Flyer template file not found.")

        flyer = Image.open(flyer_template_path).convert("RGB")
        draw = ImageDraw.Draw(flyer)

        # Load fonts with fallback to default
        try:
            fonts = {
                "topic": ImageFont.truetype(font_styles.get("topic", DEFAULT_FONT_PATH), font_sizes["topic"]),
                "guest_name": ImageFont.truetype(font_styles.get("guest_name", DEFAULT_FONT_PATH), font_sizes["guest_name"]),
                "date": ImageFont.truetype(DEFAULT_FONT_PATH, font_sizes["date"]),
                "time": ImageFont.truetype(DEFAULT_FONT_PATH, font_sizes["time"]),
                "venue": ImageFont.truetype(DEFAULT_FONT_PATH, font_sizes["venue"])
            }
        except IOError:
            raise HTTPException(status_code=500, detail="Font files not found.")

        # Draw text using dynamic coordinates, colors, and bold fonts where applicable
        draw.text(tuple(coordinates["topic"]), request.topic, fill=hex_to_rgb(colors["topic"]), font=fonts["topic"])
        draw.text(tuple(coordinates["guest_name"]), f"  {request.guest_name}", fill=hex_to_rgb(colors["guest_name"]), font=fonts["guest_name"])
        draw.text(tuple(coordinates["date"]), f"Date: {request.date}", fill=hex_to_rgb(colors["date"]), font=fonts["date"])
        draw.text(tuple(coordinates["time"]), f"Time: {request.time}", fill=hex_to_rgb(colors["time"]), font=fonts["time"])
        draw.text(tuple(coordinates["venue"]), f"Venue: {request.venue}", fill=hex_to_rgb(colors["venue"]), font=fonts["venue"])

        # Save to a BytesIO object instead of a file
        img_byte_arr = BytesIO()
        flyer.save(img_byte_arr, format="PNG")
        img_byte_arr.seek(0)

        return StreamingResponse(img_byte_arr, media_type="image/png")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate flyer: {str(e)}")


MYSQL_USER = "root"
MYSQL_PASSWORD = "root"
MYSQL_HOST = "localhost"
MYSQL_DB = "project"

@app.post("/upload-csv/")
async def upload_csv(file: UploadFile = File(...), table_name: str = Form(...)):
    try:
        contents = await file.read()
        df = pd.read_csv(StringIO(contents.decode("utf-8")))

        engine = create_engine(f"mysql+mysqlconnector://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}/{MYSQL_DB}")
        df.to_sql(table_name, con=engine, if_exists='replace', index=False)

        return {"message": f"✅ Data uploaded to MySQL table `{table_name}` successfully!"}
    except Exception as e:
        return {"error": str(e)}        

# -------------------------- File Download Endpoint -------------------------- #

@app.get("/download/{file_path:path}")
# Existing download function
async def download_file(file_path: str):
    """Endpoint to download generated flyers or documents."""
    full_path = os.path.join(os.getcwd(), file_path)
    if os.path.exists(full_path):
        return FileResponse(full_path)
    else:
        raise HTTPException(status_code=404, detail="File not found.")

# Letter Request Model
class LetterRequest(BaseModel):
    principalName: str = None
    organizerName: str
    guestName: str = None
    date: str
    time: str
    venue: str  # ✅ Add this field for the venue
    department: str = None
    topic: str  # ✅ New field for event topic

# Create permission letter with centered heading
def create_permission_letter(principal_name, organizer_name, date, venue, time, department, topic):
    doc = Document()
    
    # Add the centered heading for Fergusson College, Pune
    header = doc.add_paragraph()
    header.alignment = 1  # Center alignment
    run = header.add_run("Fergusson College, Pune")
    run.bold = True
    run.font.size = Pt(14)
    
    # Add the Permission Letter content
   # doc.add_heading('Permission Letter', level=1)
    doc.add_paragraph(f'Subject: Request for conducting a seminar on "{topic}"\n\n')
    doc.add_paragraph(f'Respected {principal_name},\n\n')
    doc.add_paragraph(
        f'This is to inform you that the {department} Department of Fergusson College is planning to conduct a seminar on "{topic}" '
        f'scheduled on {date} at {time} in {venue}. The seminar is open to all faculties and students of Fergusson College.\n\n'
        f'We plan to highlight the importance of {topic} through this program. We humbly request you to grant us permission '
        f'for conducting this seminar on the above-mentioned date. We also request you to spare some of your valuable time in gracing the occasion.\n\n')
    doc.add_paragraph(f'Sincerely,\n{organizer_name}\nFergusson College, Pune')

    file_stream = io.BytesIO()
    doc.save(file_stream)
    file_stream.seek(0)
    return file_stream

# Create invitation letter with centered heading
def create_invitation_letter(guest_name, organizer_name, date, time, topic, venue):
    doc = Document()
    
    # Add the centered heading for Fergusson College, Pune
    header = doc.add_paragraph()
    header.alignment = 1  # Center alignment
    run = header.add_run("Fergusson College, Pune")
    run.bold = True
    run.font.size = Pt(14)
    
    # Add a space between the heading and the rest of the content
    doc.add_paragraph()

    # Add the Invitation Letter content
   # doc.add_heading('Invitation Letter', level=1)
    doc.add_paragraph(f'Subject: Invitation to Conduct a Seminar on "{topic}" at Fergusson College\n\n')
    doc.add_paragraph(f'Respected {guest_name},\n\n')
    doc.add_paragraph(
        f'On behalf of Fergusson College, we are honored to invite you to conduct a seminar on "{topic}" '
        f'at our college. The seminar is scheduled to be held on {date} at {time} in {venue}. Your presence and insights would be highly appreciated, as we believe that your expertise in the field of {topic} will add immense value to our students and faculty members.\n\n'
        f'We are excited about the opportunity to hear from you and engage with our college community on this important topic.\n\n'
        f'We sincerely hope that you will be able to grace us with your presence and contribute to the success of this event.\n\n'
    )
    doc.add_paragraph(f'Sincerely,\n{organizer_name}\nFergusson College, Pune')

    # Create a file stream and return the generated document
    file_stream = io.BytesIO()
    doc.save(file_stream)
    file_stream.seek(0)
    return file_stream

# API for generating permission letter
@app.post("/generate-permission-letter/")
async def generate_permission_letter_api(data: LetterRequest):
    file_stream = create_permission_letter(
        principal_name=data.principalName,
        organizer_name=data.organizerName,
        date=data.date,
        venue=data.venue,
        time=data.time,
        department=data.department,
        topic=data.topic  # ✅ New field added
    )
    return StreamingResponse(file_stream, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                             headers={"Content-Disposition": "attachment; filename=Permission_Letter.docx"})

# API for generating invitation letter
@app.post("/generate-invitation-letter/")
async def generate_invitation_letter_api(data: LetterRequest):
    file_stream = create_invitation_letter(
        guest_name=data.guestName,
        organizer_name=data.organizerName,
        date=data.date,
        venue=data.venue,
        time=data.time,
        topic=data.topic  # ✅ New field added
    )
    return StreamingResponse(file_stream, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                             headers={"Content-Disposition": "attachment; filename=Invitation_Letter.docx"})

MYSQL_USER = "root"
MYSQL_PASSWORD = "root"
MYSQL_HOST = "localhost"
MYSQL_DB = "omproject"

@app.post("/upload-csv/")
async def upload_csv(file: UploadFile = File(...), table_name: str = Form(...)):
    try:
        contents = await file.read()
        df = pd.read_csv(StringIO(contents.decode("utf-8")))

        engine = create_engine(f"mysql+mysqlconnector://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}/{MYSQL_DB}")
        df.to_sql(table_name, con=engine, if_exists='replace', index=False)

        return {"message": f"✅ Data uploaded to MySQL table `{table_name}` successfully!"}
    except Exception as e:
        return {"error": str(e)}



# -------------------------- Root Endpoint -------------------------- #

@app.get("/")
async def root():
    return {"message": "🎉 Welcome to the College Event Management API!"}
