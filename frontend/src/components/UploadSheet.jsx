import React, { useState } from "react";
import { Box, Button, Typography, Input } from "@mui/material";
import axios from "axios";

const UploadSheet = () => {
  const [file, setFile] = useState(null);
  const [tableName, setTableName] = useState("");
  const [message, setMessage] = useState("");

  const handleFileChange = (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
    const nameWithoutExtension = uploadedFile.name.split(".")[0];
    setTableName(nameWithoutExtension);
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a CSV file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("table_name", tableName); // still needed in backend

    try {
      const res = await axios.post("http://localhost:8000/upload-csv/", formData);
      setMessage(res.data.message || res.data.error);
    } catch (err) {
      console.error(err);
      setMessage("Upload failed!");
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
      <Typography variant="h6" gutterBottom>
        Upload Google Sheet (CSV)
      </Typography>

      <Input
        type="file"
        inputProps={{ accept: ".csv" }}
        onChange={handleFileChange}
        fullWidth
      />

      {tableName && (
        <Typography sx={{ mt: 1, fontStyle: "italic" }} color="textSecondary">
          📦 Table will be created as: <b>{tableName}</b>
        </Typography>
      )}

      <Button variant="contained" sx={{ mt: 2 }} onClick={handleUpload}>
        Upload
      </Button>

      {message && (
        <Typography sx={{ mt: 2 }} color={message.includes("✅") ? "green" : "red"}>
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default UploadSheet;
