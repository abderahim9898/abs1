import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable";

// Hardcoded Google Apps Script URL
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyfHo8pSLqfvgKFsAIroYO5w6TwNuCLwfjpoBa4M7mhMuZdDcFluhz43F4ZGBsQWbtNdg/exec";
const SHEET_NAME = "ABSENCES";

export default function Index() {
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    const systemPreference = window.matchMedia(
      "(dir: rtl)"
    ).matches;
    setIsRTL(systemPreference);
  }, []);

  const handleBack = () => {
    // Optional: reset app or navigate elsewhere
    window.location.reload();
  };

  return (
    <DataTable
      scriptUrl={GOOGLE_APPS_SCRIPT_URL}
      sheetName={SHEET_NAME}
      onBack={handleBack}
      isRTL={isRTL}
    />
  );
}
