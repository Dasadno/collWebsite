import Header from "../components/Header.jsx";
import Hero from "../components/Hero.jsx";
import Features from "../components/Features.jsx";
import Metrics from "../components/Metrics.jsx";
import Steps from "../components/Steps.jsx";
import Testimonials from "../components/Testimonials.jsx";
import Pricing from "../components/Pricing.jsx";
import LeadForm from "../components/LeadForm.jsx";
import Footer from "../components/Footer.jsx";

export default function Landing() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Features />
        <Metrics />
        <Steps />
        <Testimonials />
        <Pricing />
        <LeadForm />
      </main>
      <Footer />
    </>
  );
}
