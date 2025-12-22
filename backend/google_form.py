import os
import json
import logging
from fastapi import FastAPI, HTTPException
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

app = FastAPI()

# Configure logging
logging.basicConfig(level=logging.INFO)

# Google API credentials setup
SERVICE_ACCOUNT_FILE = "useful-shell-387415-b7116d62ce3c.json"
SCOPES = ["https://www.googleapis.com/auth/forms.body"]

# Verify if service account file exists
if not os.path.exists(SERVICE_ACCOUNT_FILE):
    logging.error(f"❌ Service account file not found: {SERVICE_ACCOUNT_FILE}")
    raise FileNotFoundError(f"Service account file '{SERVICE_ACCOUNT_FILE}' is missing!")

# Load Google API credentials
credentials = service_account.Credentials.from_service_account_file(
    SERVICE_ACCOUNT_FILE, scopes=SCOPES
)
service = build("forms", "v1", credentials=credentials)

@app.post("/generate-form")
async def generate_google_form(data: dict):
    """Endpoint to create a Google Form dynamically."""
    
    try:
        # Log the incoming request data
        logging.info("📩 Received request: %s", json.dumps(data, indent=2))

        # Validate input
        if "title" not in data or "fields" not in data:
            raise HTTPException(status_code=400, detail="Missing required fields: 'title' or 'fields'")

        # Prepare form data for API
        form_data = {
            "info": {
                "title": data["title"],
                "description": data.get("description", "Generated via API")
            },
            "items": []
        }

        for field in data["fields"]:
            form_data["items"].append({
                "title": field,
                "questionItem": {
                    "question": {
                        "required": False,  # You can set it to True if needed
                        "choiceQuestion": {
                            "type": "RADIO",
                            "options": [{"value": "Option 1"}, {"value": "Option 2"}]
                        }
                    }
                }
            })

        # Log the request being sent to Google Forms API
        logging.info("📤 Sending API Request: %s", json.dumps(form_data, indent=2))

        # Send request to Google Forms API
        response = service.forms().create(body=form_data).execute()

        # Log the API response
        logging.info("✅ API Response: %s", json.dumps(response, indent=2))

        return {"formUrl": response.get("responderUri", "No URL Found")}

    except HttpError as e:
        logging.error("❌ Google Forms API Error: %s", e.content)
        raise HTTPException(status_code=500, detail="Google Forms API Error")

    except Exception as e:
        logging.error("❌ Unknown Error: %s", str(e))
        raise HTTPException(status_code=500, detail="Internal Server Error")
