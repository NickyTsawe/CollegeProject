import React, { useState } from "react";
import { TextField, Button, Container, Typography, Chip, Box, Paper, Snackbar, Alert } from "@mui/material";
import axios from "axios";

const GenerateForm = () => {
  const [customFields, setCustomFields] = useState([]);
  const [input, setInput] = useState("");
  const [formLink, setFormLink] = useState("");
  const [sheetLink, setSheetLink] = useState(""); 
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  // List of default fields
  const defaultFields = ["Name", "Roll No", "Email", "Department"];

  // Add custom field
  const addField = () => {
    const trimmedInput = input.trim();
    if (trimmedInput === "") return;

    // Check if the field is a default field or already exists in custom fields
    if (defaultFields.some(field => field.toLowerCase() === trimmedInput.toLowerCase())) {
      setSnackbarMessage("Field already exists!");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    if (customFields.some(field => field.toLowerCase() === trimmedInput.toLowerCase())) {
      setSnackbarMessage("Field already exists!");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    setCustomFields([...customFields, trimmedInput]);
    setInput(""); // Clear input field
  };

  // Remove a field
  const removeField = (fieldToRemove) => {
    setCustomFields(customFields.filter(field => field !== fieldToRemove));
  };

  // Generate Google Form and Retrieve Sheet Link
  const generateForm = async () => {
    try {
      const response = await axios.post("http://127.0.0.1:8000/create-form/", { additional_fields: customFields });

      setFormLink(response.data.form_link);
      setSheetLink(response.data.sheet_link);  // ✅ Store the Sheet link

      setSnackbarMessage("Google Form and Sheet generated successfully!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      console.error("Error creating form", error);
      setSnackbarMessage("Failed to create Google Form. Try again.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  const isDuplicate = customFields.some(field => field.toLowerCase() === input.trim().toLowerCase());

  return (
    <Container maxWidth="sm" sx={{ textAlign: "center", mt: 5, p: 3, bgcolor: "#f5f5f5", borderRadius: 3 }}>
      <Typography variant="h4" gutterBottom>
        📄 Google Form Generator
      </Typography>

      {/* Fixed Fields */}
      <Paper sx={{ p: 2, my: 2, bgcolor: "#e3f2fd" }}>
        <Typography variant="h6">Fixed Fields:</Typography>
        <Chip label="Name" color="primary" sx={{ m: 0.5 }} />
        <Chip label="Roll No" color="primary" sx={{ m: 0.5 }} />
        <Chip label="Email" color="primary" sx={{ m: 0.5 }} />
        <Chip label="Department" color="primary" sx={{ m: 0.5 }} />
      </Paper>

      {/* Add Custom Fields */}
      <TextField
        fullWidth
        label="Enter Additional Field Name"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={(e) => e.key === "Enter" && addField()}
        sx={{ my: 2 }}
      />

      <Button 
        variant="contained" 
        color="primary" 
        onClick={addField} 
        disabled={isDuplicate || !input.trim()}>
        ➕ Add Field
      </Button>

      {/* Display Custom Fields */}
      <Box sx={{ my: 2 }}>
        {customFields.map((field, index) => (
          <Chip
            key={index}
            label={field}
            onDelete={() => removeField(field)}
            sx={{ m: 0.5 }}
            color="secondary"
          />
        ))}
      </Box>

      <Button variant="contained" color="success" onClick={generateForm} sx={{ mt: 2 }}>
        🚀 Generate Form
      </Button>

      {formLink && sheetLink && (
        <Box sx={{ mt: 3, textAlign: "left", overflow: "hidden" }}>
          <Typography variant="h6">Your Google Form:</Typography>
          <Box sx={{ wordBreak: "break-word", marginBottom: 2 }}>
            <a href={formLink} target="_blank" rel="noopener noreferrer">
              {formLink}
            </a>
          </Box>
          <Typography variant="h6" sx={{ mt: 2 }}>Your Google Sheet:</Typography>
          <Box sx={{ wordBreak: "break-word" }}>
            <a href={sheetLink} target="_blank" rel="noopener noreferrer">
              {sheetLink}
            </a>
          </Box>
        </Box>
      )}

      {/* Snackbar for Feedback */}
      <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={() => setSnackbarOpen(false)}>
        <Alert severity={snackbarSeverity} onClose={() => setSnackbarOpen(false)}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default GenerateForm;
