import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  Target,
  Zap,
  Shield,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Edit3,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Target,
      title: 'ATS Optimization',
      description:
        'Our AI analyzes job descriptions and optimizes your resume to pass Applicant Tracking Systems.',
    },
    {
      icon: Sparkles,
      title: 'AI-Powered Improvements',
      description:
        'Get intelligent suggestions to enhance each section of your resume with action verbs and metrics.',
    },
    {
      icon: BarChart3,
      title: 'Score & Analytics',
      description:
        'See exactly how well your resume matches the job with detailed compatibility scores.',
    },
    {
      icon: Edit3,
      title: 'Section-by-Section Editing',
      description:
        'Edit each part of your resume individually with AI assistance for maximum impact.',
    },
  ];

  const steps = [
    {
      step: 1,
      title: 'Upload Your Resume',
      description: 'Start with your existing resume in PDF, DOC, or paste text directly.',
    },
    {
      step: 2,
      title: 'Add Job Description',
      description: 'Paste the target job posting or extract it from a URL.',
    },
    {
      step: 3,
      title: 'AI Optimization',
      description: 'Our AI tailors your resume to match the job requirements.',
    },
    {
      step: 4,
      title: 'Review & Download',
      description: 'Edit sections, view your ATS score, and download the final resume.',
    },
  ];

  const stats = [
    { value: '40%', label: 'Average Score Increase' },
    { value: '3x', label: 'More Interviews' },
    { value: '95%', label: 'ATS Pass Rate' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
        <div className="container mx-auto px-4 py-20 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium mb-6"
            >
              <Sparkles className="w-4 h-4" />
              AI-Powered Resume Builder
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Land More Interviews with{' '}
              <span className="text-primary">ATS-Optimized</span> Resumes
            </h1>

            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Upload your resume, paste a job description, and let our AI create a perfectly
              tailored, ATS-friendly resume that gets you noticed by recruiters.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button
                size="lg"
                onClick={() => navigate('/upload')}
                className="text-base px-8 shadow-lg hover:shadow-glow transition-shadow"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-base px-8"
                onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              >
                See How It Works
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center gap-8 md:gap-16 mt-12 pt-8 border-t border-border"
            >
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <p className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Everything You Need to Get Hired
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our AI-powered platform handles the heavy lifting so you can focus on preparing for
              interviews.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all group"
                >
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="w-6 h-6 text-primary group-hover:text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get your optimized resume in just four simple steps.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-6">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="flex gap-4 p-6 bg-card border border-border rounded-xl"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                    {step.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center bg-card border border-border rounded-2xl p-8 md:p-12 shadow-lg"
          >
            <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6">
              <FileText className="w-8 h-8 text-primary-foreground" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Ready to Transform Your Resume?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join thousands of job seekers who have improved their resumes and landed more
              interviews.
            </p>
            <Button
              size="lg"
              onClick={() => navigate('/upload')}
              className="text-base px-8 shadow-lg hover:shadow-glow transition-shadow"
            >
              Start Building Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <div className="flex items-center justify-center gap-6 mt-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-success" />
                Free to start
              </span>
              <span className="flex items-center gap-1">
                <Shield className="w-4 h-4 text-success" />
                Data secure
              </span>
              <span className="flex items-center gap-1">
                <Zap className="w-4 h-4 text-success" />
                Instant results
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <FileText className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">ResumeAI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 ResumeAI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
