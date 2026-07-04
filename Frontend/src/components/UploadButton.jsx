function UploadButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-green-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-800 flex items-center gap-2"
    >
      <span>📷</span> Upload Plant Photo
    </button>
  );
}

export default UploadButton;