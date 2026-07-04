function ImageViewer({ imagePath, altText }) {
  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-md bg-white">
      <img
        src={`http://localhost:8000/${imagePath}`}
        alt={altText || "Plant"}
        className="w-full h-80 object-cover"
        onError={(e) => {
          e.target.src = "https://via.placeholder.com/400x320?text=Image+Not+Found";
        }}
      />
    </div>
  );
}

export default ImageViewer;