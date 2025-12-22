import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import EventForm from "../components/EventForm";
import GenerateForm from "../components/GenerateForm";
import GenerateLetters from "../components/GenerateLetters";
import ChooseFlyer from "../components/ChooseTemplate";

function EventManager({ showSidebar, setShowSidebar, selectedEvent, currentSection, setCurrentSection }) {
  const [eventDetailsEntered, setEventDetailsEntered] = useState(false);

  return (
    <>
      <Sidebar
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        setCurrentSection={setCurrentSection} // Ensure Sidebar receives setCurrentSection
        eventDetailsEntered={eventDetailsEntered}
      />

      {currentSection === "eventForm" && <EventForm setCurrentSection={setCurrentSection} />}
      {currentSection === "chooseFlyer" && <ChooseFlyer setCurrentSection={setCurrentSection} />}
      {currentSection === "generateForm" && <GenerateForm />}
      {currentSection === "generateLetters" && <GenerateLetters />}
    </>
  );
}

export default EventManager;
