import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function ImageUploadModal({ onClose, onSuccess }) {
  const { currentUser } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // When the user picks a file, store it and show a preview
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setError("");
    }
  };

  // Send the file to the backend for analysis
  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("user_email", currentUser.email);

      const response = await fetch("http://localhost:8000/api/analyze-plant", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Please try again.");
      }

      const result = await response.json();
      onSuccess(result.data); // send the new plant back to the dashboard
      onClose(); // close the modal
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold text-green-800 mb-4">Upload Plant Photo</h2>

        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="mb-4 block w-full text-sm text-gray-600"
        />

        {preview && (
          <img
            src={preview}
            alt="Preview"
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
        )}

        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

        {loading && (
          <p className="text-green-700 text-sm mb-3">
            🌿 Analyzing your plant... this may take a few seconds.
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleUpload}
            disabled={loading}
            className="flex-1 bg-green-700 text-white py-2 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze Plant"}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImageUploadModal;