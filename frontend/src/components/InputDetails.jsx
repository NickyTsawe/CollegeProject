import React, { useState } from "react";
import { TextField, Button, Box } from "@mui/material";

const InputDetails = ({ onComplete }) => {
  const [details, setDetails] = useState({
    guestName: "",
    venue: "",
    department: "",
    date: "",
    time: "",
  });

  const handleSubmit = () => {
    console.log("Details:", details);
    onComplete();
  };

  return (
    <Box>
      <TextField fullWidth label="Guest Name" onChange={(e) => setDetails({ ...details, guestName: e.target.value })} sx={{ mb: 2 }} />
      <TextField fullWidth label="Venue" onChange={(e) => setDetails({ ...details, venue: e.target.value })} sx={{ mb: 2 }} />
      <TextField fullWidth label="Department" onChange={(e) => setDetails({ ...details, department: e.target.value })} sx={{ mb: 2 }} />
      <TextField fullWidth type="date" onChange={(e) => setDetails({ ...details, date: e.target.value })} sx={{ mb: 2 }} />
      <TextField fullWidth type="time" onChange={(e) => setDetails({ ...details, time: e.target.value })} sx={{ mb: 2 }} />
      <Button variant="contained" onClick={handleSubmit}>Next</Button>
    </Box>
  );
};

export default InputDetails;
