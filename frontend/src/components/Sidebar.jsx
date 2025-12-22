import React from "react";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const Sidebar = ({ showSidebar, setShowSidebar, setCurrentSection }) => {
  const navigate = useNavigate();

  const handleQrClick = () => {
    const flaskHost = `${window.location.protocol}//${window.location.hostname}:5000/qr`;
    window.open(flaskHost, "_blank");
    setShowSidebar(false);
  };

  const handleGenerateCertificates = () => {
    navigate("/generate-certificate");
    setShowSidebar(false);
  };

  return (
    <Drawer anchor="left" open={showSidebar} onClose={() => setShowSidebar(false)}>
      <List>
        <ListItemButton onClick={() => setCurrentSection("chooseTemplate")}>
          <ListItemText primary="🖼️ Choose Flyer" />
        </ListItemButton>

        <Divider />
        <ListItemButton onClick={() => setCurrentSection("generateForm")}>
          <ListItemText primary="📝 Generate Google Form" />
        </ListItemButton>

        <Divider />
        <ListItemButton onClick={() => setCurrentSection("generateLetters")}>
          <ListItemText primary="📄 Generate Letters" />
        </ListItemButton>

        <Divider />
        <ListItemButton onClick={() => setCurrentSection("uploadSheet")}>
          <ListItemText primary="📄 Upload Google Sheet CSV" />
        </ListItemButton>

        <Divider />
        <ListItemButton onClick={handleQrClick}>
          <ListItemText primary="📱 Show QR Code" />
        </ListItemButton>

        <Divider />
        <ListItemButton onClick={handleGenerateCertificates}>
          <ListItemText primary="🏆 Generate Certificates" />
        </ListItemButton>

        <Divider />
        <ListItemButton onClick={() => setShowSidebar(false)}>
          <ListItemText primary="❌ Close" />
        </ListItemButton>
      </List>
    </Drawer>
  );
};

export default Sidebar;
