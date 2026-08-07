import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Home, Building2, Users, Briefcase, ArrowRight, CheckCircle2 } from "lucide-react";

const userTypes = [
  {
    icon: Home,
    title: "Property Owners",
    subtitle: "List your property with full control",
    features: [
      "Toggle availability ON/OFF anytime",
      "3 activation chances per year",
      "Incentives for marking as rented/sold",
      "Dashboard with request analytics",
    ],
    cta: "List Your Property",
    gradient: "from-gold/20 to-gold/5",
    iconBg: "bg-gold/10",
    iconColor: "text-gold",
  },
  {
    icon: Users,
    title: "Tenants & Buyers",
    subtitle: "Find your perfect property faster",
    features: [
      "One-time requirement submission",
      "AI-powered property matching",
      "Limited requests to ensure quality",
      "Real-time availability updates",
    ],
    cta: "Start Searching",
    gradient: "from-success/20 to-success/5",
    iconBg: "bg-success/10",
    iconColor: "text-success",
  },
  {
    icon: Building2,
    title: "Verified Brokers",
    subtitle: "Grow your business with trust",
    features: [
      "Verification badge on all listings",
      "Priority in search results",
      "Access to premium leads",
      "Performance analytics dashboard",
    ],
    cta: "Join as Broker",
    gradient: "from-navy-light/20 to-navy-light/5",
    iconBg: "bg-navy-light/10",
    iconColor: "text-navy-light",
  },
  {
    icon: Briefcase,
    title: "Corporates",
    subtitle: "Streamline employee relocations",
    features: [
      "Bulk housing solutions",
      "Dedicated account manager",
      "Custom relocation workflows",
      "Inter-city employee relocations",
    ],
    cta: "Contact Sales",
    gradient: "from-gold/20 to-gold/5",
    iconBg: "bg-gold/10",
    iconColor: "text-gold",
  },
];

const UserTypes = () => {
  return (
    <section className="py-20 md:py-32 bg-background">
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
            For Everyone
          </span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Built for <span className="text-gradient-gold">Every User</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Whether you're buying, selling, renting, or relocating — JameenX has the tools you need.
          </p>
        </motion.div>

        {/* User Type Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {userTypes.map((type, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className={`bg-gradient-to-br ${type.gradient} rounded-3xl p-8 border border-border hover:border-gold/30 transition-all duration-500 hover:shadow-xl group`}
            >
              {/* Header */}
              <div className="flex items-start gap-4 mb-6">
                <div className={`w-14 h-14 rounded-2xl ${type.iconBg} flex items-center justify-center transition-transform group-hover:scale-110`}>
                  <type.icon className={`w-7 h-7 ${type.iconColor}`} />
                </div>
                <div>
                  <h3 className="font-display text-xl md:text-2xl font-bold text-foreground">
                    {type.title}
                  </h3>
                  <p className="text-muted-foreground">{type.subtitle}</p>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {type.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-gold shrink-0" />
                    <span className="text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button variant="gold" className="w-full group/btn">
                {type.cta}
                <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UserTypes;
