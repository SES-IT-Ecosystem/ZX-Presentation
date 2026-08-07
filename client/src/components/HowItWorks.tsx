import { motion } from "framer-motion";
import { Search, ToggleRight, Bell, Key, Shield, Clock, Sparkles, Users } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Submit Your Requirement",
    description: "Tell us what you're looking for just once. Our AI matches you with perfect properties automatically.",
    color: "bg-gold/10 text-gold",
  },
  {
    icon: ToggleRight,
    title: "Owners Control Availability",
    description: "Properties are only visible when owners switch them ON. No more chasing rented properties.",
    color: "bg-success/10 text-success",
  },
  {
    icon: Bell,
    title: "Get Instant Matches",
    description: "Receive notifications for properties that match your exact criteria. Limited requests ensure quality interactions.",
    color: "bg-navy-light/10 text-navy-light",
  },
  {
    icon: Key,
    title: "Connect & Close",
    description: "Connect with verified owners or brokers. Complete your transaction with full transparency.",
    color: "bg-gold/10 text-gold",
  },
];

const features = [
  {
    icon: Shield,
    title: "Verified Listings Only",
    description: "Every property and broker goes through our verification process.",
  },
  {
    icon: Clock,
    title: "Real-Time Availability",
    description: "Auto-disable after 30 days ensures fresh, accurate listings.",
  },
  {
    icon: Sparkles,
    title: "Limited Activation Chances",
    description: "Owners get 3 chances/year, encouraging honest listing behavior.",
  },
  {
    icon: Users,
    title: "Corporate Relocations",
    description: "Specialized workflows for company employee relocations.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 md:py-32 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="text-gold font-medium text-sm tracking-wider uppercase mb-2 block">
            How JameenX Works
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            A Smarter Way to Find <span className="text-gradient-gold">Property</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Our unique availability model eliminates the frustration of outdated listings and ghost properties.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="relative"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-border to-transparent" />
              )}

              <div className="bg-card rounded-2xl p-6 border border-border hover:border-gold/30 transition-all duration-300 hover:shadow-lg group">
                {/* Step Number */}
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${step.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                    <step.icon className="w-6 h-6" />
                  </div>
                  <span className="text-4xl font-display font-bold text-border group-hover:text-gold/30 transition-colors">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="bg-primary rounded-3xl p-8 md:p-12"
        >
          <div className="text-center mb-10">
            <h3 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground mb-2">
              Why JameenX is Different
            </h3>
            <p className="text-primary-foreground/70">
              Built on trust, transparency, and technology
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/10 hover:bg-primary-foreground/15 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-gold" />
                </div>
                <h4 className="font-semibold text-primary-foreground mb-2">
                  {feature.title}
                </h4>
                <p className="text-primary-foreground/60 text-sm">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
