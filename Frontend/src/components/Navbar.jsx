function Navbar() {
  return (
    <nav className="bg-green-700 text-white px-6 py-4 flex justify-between items-center">
      <h1 className="text-2xl font-bold">🌿 PlantCare AI</h1>
      <div className="space-x-4">
        <a href="#" className="hover:text-green-200">Login</a>
        <a href="#" className="bg-white text-green-700 px-4 py-2 rounded-lg font-semibold hover:bg-green-100">
          Sign Up
        </a>
      </div>
    </nav>
  );
}

export default Navbar;