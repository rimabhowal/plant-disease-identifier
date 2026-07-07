import { Link } from "react-router-dom";
function Hero() {
  return (
    <section className="bg-green-50 text-center px-6 py-20">
      <h2 className="text-4xl font-bold text-green-800 mb-4">
        Identify Plant Diseases Instantly with AI
      </h2>
      <p className="text-lg text-gray-600 mb-8">
        Upload a photo of your plant and let our AI detect diseases, pests,
        and health issues in seconds.
      </p>
      <Link to="/signup" className="bg-green-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-800">
        Get Started
      </Link>
    </section>
  );
}

export default Hero;