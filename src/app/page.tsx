"use client";

import Image from "next/image";
import { useState } from "react";

// InputDesign component from the provided design
function InputDesign() {
  return (
    <img
      src="https://cdn.builder.io/api/v1/image/assets/TEMP/865091c43c4542ac607040a04fc0af02dcce6742?placeholderIfAbsent=true"
      className="object-contain grow shrink self-stretch my-auto aspect-[1.42] min-w-60 w-[360px] max-md:max-w-full"
      alt="Product showcase"
    />
  );
}

export default function Home() {
  const [email, setEmail] = useState("");

  return (
    <div className="flex flex-col min-h-screen font-[family-name:var(--font-geist-sans)]">
      {/* Navigation */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <a href="/" className="flex items-center">
                <span className="text-xl font-bold text-gray-900">
                  JobHatch
                </span>
              </a>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="text-gray-600 hover:text-gray-900">
                Features
              </a>
              <a href="#pricing" className="text-gray-600 hover:text-gray-900">
                Pricing
              </a>
              <a
                href="#testimonials"
                className="text-gray-600 hover:text-gray-900"
              >
                Testimonials
              </a>
              <a href="#faq" className="text-gray-600 hover:text-gray-900">
                FAQ
              </a>
            </nav>
            <div className="flex items-center space-x-4">
              <a href="/login" className="text-gray-600 hover:text-gray-900">
                Login
              </a>
              <a
                href="/signup"
                className="rounded-full bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                Sign Up
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="flex flex-col space-y-6">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900">
                  Find Your Dream Job With JobHatch
                </h1>
                <p className="text-xl text-gray-600">
                  The smarter way to discover opportunities that match your
                  skills and aspirations.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <div className="flex-grow max-w-md">
                    <div className="relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                      />
                    </div>
                  </div>
                  <button className="px-6 py-3 rounded-full bg-black text-white font-medium hover:bg-gray-800 transition-colors">
                    Get Started
                  </button>
                </div>
                <p className="text-sm text-gray-500">
                  Join over 10,000 job seekers who found their perfect match.
                </p>
              </div>
              <div className="flex justify-center">
                <InputDesign />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900">
                Why Choose JobHatch
              </h2>
              <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                Our platform is designed to make your job search efficient and
                effective.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "Smart Matching",
                  description:
                    "Our AI-powered algorithm matches your skills with the perfect job opportunities.",
                  icon: "🎯",
                },
                {
                  title: "Career Insights",
                  description:
                    "Get valuable insights about salary ranges, required skills, and market demand.",
                  icon: "📊",
                },
                {
                  title: "Application Tracking",
                  description:
                    "Keep track of all your applications in one place with status updates.",
                  icon: "📝",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900">
                How JobHatch Works
              </h2>
              <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                A simple three-step process to find your dream job.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: "1",
                  title: "Create Your Profile",
                  description:
                    "Sign up and build your professional profile with your skills and experience.",
                },
                {
                  step: "2",
                  title: "Get Matched",
                  description:
                    "Our algorithm will match you with jobs that fit your profile and preferences.",
                },
                {
                  step: "3",
                  title: "Apply and Connect",
                  description:
                    "Apply to jobs with a single click and connect directly with employers.",
                },
              ].map((step, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center text-xl font-bold mb-4">
                    {step.step}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900">
                What Our Users Say
              </h2>
              <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                Hear from people who found their dream jobs using JobHatch.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  name: "Sarah Johnson",
                  role: "Software Engineer",
                  company: "TechCorp",
                  quote:
                    "JobHatch helped me find a job that perfectly matches my skills and career goals. The process was smooth and efficient.",
                },
                {
                  name: "Michael Chen",
                  role: "Marketing Manager",
                  company: "BrandWave",
                  quote:
                    "After months of searching, I found my dream job in just two weeks with JobHatch. The matching algorithm is truly impressive.",
                },
                {
                  name: "Emily Rodriguez",
                  role: "UX Designer",
                  company: "DesignHub",
                  quote:
                    "The personalized job recommendations saved me so much time. I'm now working at a company that values my skills and creativity.",
                },
              ].map((testimonial, index) => (
                <div key={index} className="bg-white p-8 rounded-xl shadow-sm">
                  <div className="flex flex-col h-full">
                    <div className="flex-grow">
                      <p className="text-gray-600 italic mb-6">
                        "{testimonial.quote}"
                      </p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                        {testimonial.name.charAt(0)}
                      </div>
                      <div className="ml-4">
                        <p className="font-bold text-gray-900">
                          {testimonial.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {testimonial.role} at {testimonial.company}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900">
                Simple, Transparent Pricing
              </h2>
              <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                Choose the plan that works best for your job search needs.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {[
                {
                  name: "Basic",
                  price: "Free",
                  description: "Perfect for casual job seekers",
                  features: [
                    "10 job applications per month",
                    "Basic profile",
                    "Job matching algorithm",
                    "Email notifications",
                  ],
                  cta: "Get Started",
                  highlighted: false,
                },
                {
                  name: "Pro",
                  price: "$12",
                  period: "per month",
                  description: "For serious job hunters",
                  features: [
                    "Unlimited job applications",
                    "Enhanced profile with portfolio",
                    "Priority matching",
                    "Application tracking",
                    "Resume review",
                  ],
                  cta: "Try Pro",
                  highlighted: true,
                },
                {
                  name: "Enterprise",
                  price: "$29",
                  period: "per month",
                  description: "For career professionals",
                  features: [
                    "All Pro features",
                    "Career coaching sessions",
                    "Interview preparation",
                    "Salary negotiation assistance",
                    "Priority support",
                  ],
                  cta: "Contact Sales",
                  highlighted: false,
                },
              ].map((plan, index) => (
                <div
                  key={index}
                  className={`rounded-xl p-8 ${
                    plan.highlighted
                      ? "bg-black text-white ring-2 ring-black"
                      : "bg-white border border-gray-200"
                  }`}
                >
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline mb-2">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    {plan.period && (
                      <span
                        className={`ml-1 text-sm ${plan.highlighted ? "text-gray-300" : "text-gray-500"}`}
                      >
                        {plan.period}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mb-6 ${plan.highlighted ? "text-gray-300" : "text-gray-600"}`}
                  >
                    {plan.description}
                  </p>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <span
                          className={`mr-2 ${plan.highlighted ? "text-green-400" : "text-green-500"}`}
                        >
                          ✓
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`w-full py-2 px-4 rounded-full font-medium ${
                      plan.highlighted
                        ? "bg-white text-black hover:bg-gray-100"
                        : "bg-black text-white hover:bg-gray-800"
                    } transition-colors`}
                  >
                    {plan.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                Find answers to common questions about JobHatch.
              </p>
            </div>
            <div className="max-w-3xl mx-auto space-y-6">
              {[
                {
                  question: "How does JobHatch match me with jobs?",
                  answer:
                    "Our AI-powered algorithm analyzes your skills, experience, and preferences to find job opportunities that match your profile. The more information you provide, the better the matches will be.",
                },
                {
                  question: "Is JobHatch free to use?",
                  answer:
                    "Yes, JobHatch offers a free Basic plan that allows you to apply for up to 10 jobs per month. We also offer Pro and Enterprise plans with additional features for serious job seekers.",
                },
                {
                  question: "Can I cancel my subscription anytime?",
                  answer:
                    "Absolutely! You can cancel your subscription at any time. If you cancel, you'll continue to have access to your paid features until the end of your billing period.",
                },
                {
                  question: "How do I create a strong profile?",
                  answer:
                    "To create a strong profile, make sure to include your skills, experience, education, and career goals. Add a professional photo and keep your information up-to-date. Our system will guide you through the process.",
                },
                {
                  question: "Can employers contact me directly?",
                  answer:
                    "Yes, employers can contact you directly through our platform if they're interested in your profile. You'll receive notifications when employers reach out to you.",
                },
              ].map((faq, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-black text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-6">
                Ready to Find Your Dream Job?
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Join thousands of job seekers who found their perfect match with
                JobHatch.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="px-4 py-3 rounded-full text-black focus:outline-none focus:ring-2 focus:ring-white"
                />
                <button className="px-6 py-3 rounded-full bg-white text-black font-medium hover:bg-gray-200 transition-colors">
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">JobHatch</h3>
              <p className="text-gray-400">
                The smarter way to find your dream job and advance your career.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Product</h3>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#features"
                    className="text-gray-400 hover:text-white"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="text-gray-400 hover:text-white">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    For Employers
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    For Job Seekers
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Company</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Legal</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white">
                    Cookie Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400">
              © 2023 JobHatch. All rights reserved.
            </p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white">
                <span className="sr-only">Twitter</span>
                <svg
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <span className="sr-only">LinkedIn</span>
                <svg
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <span className="sr-only">Facebook</span>
                <svg
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                    clipRule="evenodd"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
