import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import {
  TreePine, FileText, CreditCard, Search, Shield, Clock, Globe2,
  ArrowRight, CheckCircle2, ChevronRight, Leaf, Mountain, Users,
  Building2, Smartphone, Sun, Moon,
} from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

export default function Home() {
  const { user, loading } = useAuth();
  const { t, language } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [, setLocation] = useLocation();

  const services = [
    { key: "section_4_1_bangkok", icon: Building2, color: "from-emerald-500 to-green-600" },
    { key: "section_4_1_regional", icon: Mountain, color: "from-teal-500 to-emerald-600" },
    { key: "section_13_1", icon: Building2, color: "from-cyan-500 to-teal-600" },
    { key: "section_16", icon: TreePine, color: "from-green-500 to-emerald-600" },
    { key: "section_17", icon: Search, color: "from-blue-500 to-cyan-600" },
    { key: "section_18", icon: Leaf, color: "from-lime-500 to-green-600" },
    { key: "section_20", icon: TreePine, color: "from-emerald-600 to-green-700" },
  ];

  const features = [
    { icon: Globe2, titleKey: "landing.features.online", descKey: "landing.features.onlineDesc" },
    { icon: Search, titleKey: "landing.features.track", descKey: "landing.features.trackDesc" },
    { icon: CreditCard, titleKey: "landing.features.payment", descKey: "landing.features.paymentDesc" },
    { icon: Shield, titleKey: "landing.features.secure", descKey: "landing.features.secureDesc" },
  ];

  const stats = [
    { value: "12,450+", labelKey: "landing.stats.applications", icon: FileText },
    { value: "8,320+", labelKey: "landing.stats.permits", icon: CheckCircle2 },
    { value: "25,000+", labelKey: "landing.stats.users", icon: Users },
    { value: "77", labelKey: "landing.stats.provinces", icon: Mountain },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center shadow-md">
              <TreePine className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="font-bold text-sm text-foreground leading-tight">{t("app.title")}</p>
              <p className="text-[10px] text-muted-foreground">{t("app.subtitle")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="h-9 w-9 rounded-lg"
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            {user ? (
              <Button size="sm" onClick={() => setLocation("/applications")} className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white shadow-md">
                {t("nav.myApplications")} <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button size="sm" onClick={() => { window.location.href = getLoginUrl(); }} className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white shadow-md">
                {t("auth.signIn")}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/3 to-accent/5 dark:from-primary/10 dark:via-background dark:to-background" />
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-primary/5 to-transparent rounded-full blur-3xl" />

        <div className="relative container py-20 md:py-32">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6 border border-primary/20">
              <Leaf className="h-3.5 w-3.5" />
              {language === "th" ? "One Stop Service - กรมป่าไม้" : "One Stop Service - Royal Forest Department"}
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
              {t("landing.hero.title")}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 mt-1">
                {t("landing.hero.subtitle")}
              </span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              {t("landing.hero.desc")}
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => user ? setLocation("/apply") : (window.location.href = getLoginUrl())}
                className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white shadow-xl hover:shadow-2xl transition-all px-8 h-12 text-base"
              >
                {t("landing.hero.cta")} <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              <Button
                size="lg" variant="outline"
                onClick={() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" })}
                className="border-primary/30 text-primary hover:bg-primary/5 h-12 px-8 text-base"
              >
                {t("landing.hero.learnMore")}
              </Button>
            </motion.div>
          </motion.div>
        </div>

        {/* Stats Bar */}
        <div className="relative border-t border-border bg-background/60 backdrop-blur-sm">
          <div className="container py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="text-center"
                >
                  <stat.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                  <p className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{t(stat.labelKey)}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-background">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{t("landing.services.title")}</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">{t("landing.services.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {services.map((svc, i) => (
              <motion.div
                key={svc.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card
                  className="group cursor-pointer hover:shadow-lg transition-all duration-300 border-border hover:border-primary/30 overflow-hidden bg-card"
                  onClick={() => user ? setLocation(`/apply?service=${svc.key}`) : (window.location.href = getLoginUrl())}
                >
                  <CardContent className="p-5">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${svc.color} flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform`}>
                      <svc.icon className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mb-1.5 leading-snug">
                      {t(`service.${svc.key}.short`)}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {t(`service.${svc.key}`)}
                    </p>
                    <div className="flex items-center gap-1 mt-3 text-primary text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      {t("landing.hero.cta")} <ArrowRight className="h-3 w-3" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{t("landing.features.title")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="text-center p-6 border-border hover:shadow-md transition-all h-full bg-card">
                  <CardContent className="p-0">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <feat.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{t(feat.titleKey)}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{t(feat.descKey)}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile App Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl p-10 md:p-16 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative">
              <Smartphone className="h-12 w-12 mx-auto mb-6 opacity-80" />
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {language === "th" ? "ติดตามทุกที่ ทุกเวลา" : "Track Anytime, Anywhere"}
              </h2>
              <p className="text-green-100 max-w-xl mx-auto mb-8 leading-relaxed">
                {language === "th"
                  ? "รับการแจ้งเตือนสถานะคำขอ ชำระเงินออนไลน์ และดาวน์โหลดเอกสารได้จากมือถือ"
                  : "Receive application status notifications, pay online, and download documents from your mobile device"}
              </p>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 bg-transparent"
                onClick={() => user ? setLocation("/applications") : (window.location.href = getLoginUrl())}
              >
                {t("landing.hero.cta")} <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-10">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center">
                <TreePine className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">{t("app.title")}</p>
                <p className="text-[10px] text-muted-foreground">{t("app.subtitle")}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {language === "th"
                ? "© 2568 กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม สงวนลิขสิทธิ์"
                : "© 2025 Royal Forest Department, Ministry of Natural Resources and Environment. All rights reserved."}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
