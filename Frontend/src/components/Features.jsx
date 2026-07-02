function Features() {
  const features = [
    { icon: "📷", title: "Upload a Photo", desc: "Snap or upload a picture of your plant in seconds." },
    { icon: "🤖", title: "AI Diagnosis", desc: "Our AI analyzes the image and detects diseases or pests." },
    { icon: "🌱", title: "Get Solutions", desc: "Receive clear advice on how to treat and care for your plant." },
    { icon: "📊", title: "Track History", desc: "Save and revisit past analyses for all your plants." },
  ];

  return (
    <section className="px-6 py-16 bg-white">
      <h3 className="text-3xl font-bold text-center text-green-800 mb-12">
        How It Works
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
        {features.map((feature, index) => (
          <div key={index} className="bg-green-50 p-6 rounded-xl text-center shadow-sm">
            <div className="text-4xl mb-4">{feature.icon}</div>
            <h4 className="text-xl font-semibold text-green-800 mb-2">{feature.title}</h4>
            <p className="text-gray-600">{feature.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;