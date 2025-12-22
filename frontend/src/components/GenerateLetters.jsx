import React, { useState, useEffect } from "react";
import { TextField, Button, MenuItem, Container, Typography, Box, Card } from "@mui/material";
import axios from "axios";

const GenerateLetters = () => {
  const [letterType, setLetterType] = useState("permission"); // Default: Permission Letter
  const [inputs, setInputs] = useState({
    principalName: "",
    organizerName: "",
    guestName: "",
    date: "",
    time: "",
    venue: "",  // ✅ Added Venue
    department: "",
    topic: "", // New field for event topic
  });
  const [downloadLink, setDownloadLink] = useState("");

  const handleChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const generateLetter = async () => {
    const endpoint =
      letterType === "permission"
        ? "http://127.0.0.1:8000/generate-permission-letter/"
        : "http://127.0.0.1:8000/generate-invitation-letter/";

    try {
      const response = await axios.post(endpoint, inputs, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      setDownloadLink(url);

      // Reset inputs after letter generation
      setInputs({
        principalName: "",
        organizerName: "",
        guestName: "",
        date: "",
        time: "",
        venue: "",  // Reset venue field
        department: "",
        topic: "", // Reset topic field
      });

    } catch (error) {
      console.error("Error generating letter", error);
    }
  };

  // Reset input fields when letter type changes
  useEffect(() => {
    setInputs({
      principalName: "",
      organizerName: "",
      guestName: "",
      date: "",
      time: "",
      venue: "",  // Reset venue field
      department: "",
      topic: "", // Reset topic field
    });
  }, [letterType]);

  // Get today's date in YYYY-MM-DD format for the min date attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <Container maxWidth="sm" sx={{ textAlign: "center", mt: 5, p: 3, bgcolor: "#f5f5f5", borderRadius: 3 }}>
      <Card sx={{ borderRadius: 2, boxShadow: 3, padding: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: "#2c3e50" }}>
          📄 Generate Letter
        </Typography>

        {/* Select Letter Type */}
        <TextField
          select
          label="Select Letter Type"
          value={letterType}
          onChange={(e) => setLetterType(e.target.value)}
          fullWidth
          sx={{ mb: 2 }}
          variant="outlined"
        >
          <MenuItem value="permission">📜 Permission Letter</MenuItem>
          <MenuItem value="invitation">✉️ Invitation Letter</MenuItem>
        </TextField>

        <Box display="flex" flexDirection="column" gap={2}>
          {/* Conditional Fields: Principal first in Permission, Guest first in Invitation */}
          {letterType === "permission" ? (
            <>
              <TextField label="Principal's Name" name="principalName" value={inputs.principalName} onChange={handleChange} fullWidth variant="outlined" />
              <TextField label="Department" name="department" value={inputs.department} onChange={handleChange} fullWidth variant="outlined" />
              <TextField label="Event Organizer's Name" name="organizerName" value={inputs.organizerName} onChange={handleChange} fullWidth variant="outlined" />
            </>
          ) : (
            <>
              <TextField label="Guest's Name" name="guestName" value={inputs.guestName} onChange={handleChange} fullWidth variant="outlined" />
              <TextField label="Event Organizer's Name" name="organizerName" value={inputs.organizerName} onChange={handleChange} fullWidth variant="outlined" />
            </>
          )}

          {/* Common Fields */}
          <TextField label="Topic of Event" name="topic" value={inputs.topic} onChange={handleChange} fullWidth variant="outlined" /> {/* New Topic Field */}
          <TextField label="Venue" name="venue" value={inputs.venue} onChange={handleChange} fullWidth variant="outlined" /> {/* ✅ Added Venue Field */}
          
          {/* Date Picker (works for both letter types, restricted to today or future dates) */}
          <TextField 
            type="date" 
            name="date" 
            value={inputs.date} 
            onChange={handleChange} 
            fullWidth 
            variant="outlined" 
            inputProps={{ min: today }} // Set today's date as the minimum date
          />
          
          <TextField type="time" name="time" value={inputs.time} onChange={handleChange} fullWidth variant="outlined" />

          {/* Generate & Download Buttons */}
          <Button
            variant="contained"
            color="primary"
            onClick={generateLetter}
            sx={{
              mt: 2,
              backgroundColor: "#3498db",
              '&:hover': { backgroundColor: "#2980b9" },
            }}
          >
            ✍️ Generate Letter
          </Button>

          {downloadLink && (
            <Button
              variant="contained"
              color="success"
              href={downloadLink}
              download={`${letterType}_Letter.docx`}
              sx={{
                mt: 2,
                backgroundColor: "#2ecc71",
                '&:hover': { backgroundColor: "#27ae60" },
              }}
            >
              📥 Download Letter
            </Button>
          )}
        </Box>
      </Card>
    </Container>
  );
};

export default GenerateLetters;
