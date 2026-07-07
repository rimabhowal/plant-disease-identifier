import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function ExportButton({ plantId }) {
  const { currentUser } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const handleExport = async () => {
    setExporting(true);
    setError("");
    try {
      const response = await fetch(
        `http://localhost:8000/api/plants/${plantId}/export?user_email=${currentUser.email}`
      );
      if (!response.ok) throw new Error("Export failed.");

      // Turn the response into a downloadable file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `plant-analysis-${plantId}.md`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Could not export the plant.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleExport}
        disabled={exporting}
        className="bg-green-700 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50"
      >
        {exporting ? "Exporting..." : "Export"}
      </button>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
    </div>
  );
}

export default ExportButton;