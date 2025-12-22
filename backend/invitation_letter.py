import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from docx import Document

router = APIRouter()

TEMPLATE_PATH = "templates/invitation_letter.docx"

class InvitationRequest(BaseModel):
    recipient: str
    event_name: str
    event_date: str
    event_location: str

@router.post("/generate/")
async def generate_invitation_letter(request: InvitationRequest):
    try:
        if not os.path.exists(TEMPLATE_PATH):
            raise HTTPException(status_code=500, detail="Template file not found.")

        # Load Word Template
        doc = Document(TEMPLATE_PATH)

        # Replace placeholders in the template
        for paragraph in doc.paragraphs:
            paragraph.text = (
                paragraph.text.replace("{RECIPIENT}", request.recipient)
                .replace("{EVENT_NAME}", request.event_name)
                .replace("{EVENT_DATE}", request.event_date)
                .replace("{EVENT_LOCATION}", request.event_location)
            )

        # Save new document
        file_name = f'invitation_letter_{request.recipient.replace(" ", "_")}.docx'
        doc.save(file_name)

        # Return file URL
        file_url = f"http://localhost:8000/download/{file_name}"
        return {"file_url": file_url}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate Invitation Letter: {str(e)}")
