import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from docx import Document

router = APIRouter()  # ✅ Ensure this is defined correctly

TEMPLATE_PATH = "templates/permission_letter.docx"

# Define the request model to capture the necessary details
class PermissionLetterRequest(BaseModel):
    principal_name: str
    organizer_name: str
    guest_name: str
    event_date: str
    event_time: str
    event_location: str
    department: str

@router.post("/generate-permission-letter/")
async def generate_permission_letter(request: PermissionLetterRequest):
    """Generate a permission letter for organizing an event."""
    try:
        # Check if the template file exists
        if not os.path.exists(TEMPLATE_PATH):
            raise HTTPException(status_code=500, detail="Template file not found.")

        # Load the Word template
        doc = Document(TEMPLATE_PATH)

        # Replace placeholders in the template with input data
        for paragraph in doc.paragraphs:
            paragraph.text = (
                paragraph.text.replace("{PRINCIPAL_NAME}", request.principal_name)
                .replace("{ORGANIZER_NAME}", request.organizer_name)
                .replace("{GUEST_NAME}", request.guest_name)
                .replace("{EVENT_DATE}", request.event_date)
                .replace("{EVENT_TIME}", request.event_time)
              
                .replace("{DEPARTMENT}", request.department)
            )

        # Save the generated document with a dynamic filename
        file_name = f'permission_letter_{request.principal_name.replace(" ", "_")}.docx'
        doc.save(file_name)

        # Return the URL to download the generated file
        file_url = f"http://localhost:8000/download/{file_name}"
        return {"file_url": file_url}

    except Exception as e:
        # Catch any exceptions and raise a HTTP error with the message
        raise HTTPException(status_code=500, detail=f"Failed to generate Permission Letter: {str(e)}")
