import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link } from "react-scroll"; 
import { useTheme } from "@mui/system";

const Navbar = ({ setShowSidebar, selectedEvent, setSelectedEvent }) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [openMenu, setOpenMenu] = React.useState(false);

  const theme = useTheme();

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
    setOpenMenu(true);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setOpenMenu(false);
  };

  return (
    <AppBar
      position="static"
      elevation={4}
      sx={{
        background: "linear-gradient(45deg, #1c1c1c, #333333)",
        color: "#fff",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: { xs: 2, sm: 3 },
            py: { xs: 1, sm: 2 },
          }}
        >
          {/* Left Section: Back Button and Title */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {selectedEvent && (
              <IconButton
                onClick={() => setSelectedEvent(null)}
                sx={{
                  color: "#fff",
                  "&:hover": {
                    color: "#f1f1f1",
                  },
                }}
              >
                <ArrowBackIcon />
              </IconButton>
            )}
            <Typography
              variant="h5"
              sx={{
                fontFamily: "'Poppins', sans-serif", // Applying Poppins font
                fontWeight: 700,
                fontSize: "1.75rem",
                letterSpacing: "1px",
              }}
            >
              {selectedEvent || "🎓 College Event Management"}
            </Typography>
          </Box>

          {/* Event Buttons (desktop only if no event selected) */}
          {!selectedEvent && (
            <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 3, justifyContent: "flex-end" }}>
              {["Guest Lecture", "Seminar", "Workshop"].map((event) => (
                <Button
                  key={event}
                  onClick={() => setSelectedEvent(event)}
                  sx={{
                    fontFamily: "'Montserrat', sans-serif", // Applying Montserrat font
                    fontWeight: 600,
                    fontSize: "1.1rem",
                    textTransform: "none",
                    color: "#fff",
                    transition: "background-color 0.3s ease-in-out",
                    "&:hover": {
                      backgroundColor: "#444",
                      borderRadius: "4px",
                    },
                  }}
                >
                  {event}
                </Button>
              ))}
            </Box>
          )}

          {/* Right Section: About Us Button and Sidebar Trigger */}
          <Box sx={{ display: "flex", gap: 2 }}>
            {!selectedEvent && (
              <Link to="aboutUs" smooth={true} duration={500}>
                <Button
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: "1.1rem",
                    textTransform: "none",
                    color: "#fff",
                    transition: "background-color 0.3s ease-in-out",
                    "&:hover": {
                      backgroundColor: "#444",
                      borderRadius: "4px",
                    },
                  }}
                >
                  About Us
                </Button>
              </Link>
            )}

            {/* Event Dropdown for mobile view */}
            {!selectedEvent && (
              <Box sx={{ display: { xs: "block", sm: "none" } }}>
                <IconButton onClick={handleMenuOpen} sx={{ color: "#fff" }}>
                  <MenuIcon />
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={openMenu}
                  onClose={handleMenuClose}
                >
                  {["Guest Lecture", "Seminar", "Workshop"].map((event) => (
                    <MenuItem
                      key={event}
                      onClick={() => {
                        setSelectedEvent(event);
                        handleMenuClose();
                      }}
                    >
                      {event}
                    </MenuItem>
                  ))}
                </Menu>
              </Box>
            )}

            {selectedEvent && (
              <IconButton onClick={() => setShowSidebar(true)} sx={{ color: "#fff" }}>
                <MenuIcon />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
