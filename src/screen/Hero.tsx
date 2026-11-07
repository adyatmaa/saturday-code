import React from "react";

// Hero component – a simple, reusable hero section you can drop into any page.
// Adjust the Tailwind classes as needed for your design system.
export const Hero = () => {
  return (
    <section className="bg-gray-100 py-20 px-4 md:px-8 lg:px-16">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
          Welcome to Your App
        </h1>
        <p className="text-lg md:text-xl text-gray-700 mb-8">
          Build great experiences with a clean, modular UI built on React and
          Tailwind.
        </p>
        <button
          type="button"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-3 transition-colors"
        >
          Get Started
        </button>
      </div>
    </section>
  );
};

export default Hero;
