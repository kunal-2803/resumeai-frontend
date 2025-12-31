import { motion } from 'framer-motion';
import { Mail, Phone, Linkedin, Github, Globe, MapPin } from 'lucide-react';
import type { ResumeData, ContactInfo } from '@/utils/constants';

interface ResumePreviewProps {
  resumeData: ResumeData;
  className?: string;
}

const ResumePreview = ({ resumeData, className = '' }: ResumePreviewProps) => {
  const { summary, skills, experience, projects, education, contact } = resumeData;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`bg-card border border-border rounded-lg shadow-lg overflow-hidden ${className}`}
    >
      {/* Resume Paper */}
      <div className="bg-card p-8 max-w-[800px] mx-auto font-serif">
        {/* Header */}
        {contact && (
          <header className="text-center mb-6 pb-4 border-b border-border">
            <h1 className="text-2xl font-bold text-foreground mb-2">{contact.name}</h1>
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
              {contact.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {contact.email}
                </span>
              )}
              {contact.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  {contact.phone}
                </span>
              )}
              {contact.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {contact.location}
                </span>
              )}
              {contact.linkedin && (
                <span className="flex items-center gap-1">
                  <Linkedin className="w-3.5 h-3.5" />
                  LinkedIn
                </span>
              )}
              {contact.github && (
                <span className="flex items-center gap-1">
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </span>
              )}
              {contact.portfolio && (
                <span className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" />
                  Portfolio
                </span>
              )}
            </div>
          </header>
        )}

        {/* Summary */}
        {summary && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">
              Professional Summary
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
          </section>
        )}

        {/* Skills */}
        {skills && skills.length > 0 && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 text-xs bg-muted rounded text-muted-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {experience && experience.length > 0 && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">
              Work Experience
            </h2>
            <div className="space-y-4">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <h3 className="font-semibold text-sm text-foreground">{exp.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {exp.company}
                        {exp.location && ` • ${exp.location}`}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  {exp.bullets && exp.bullets.length > 0 && (
                    <ul className="list-disc list-outside ml-4 space-y-1">
                      {exp.bullets.map((bullet, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects && projects.length > 0 && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">
              Projects
            </h2>
            <div className="space-y-4">
              {projects.map((project) => (
                <div key={project.id}>
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-sm text-foreground">{project.name}</h3>
                    {project.link && (
                      <span className="text-xs text-primary">{project.link}</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{project.description}</p>
                  {project.technologies && project.technologies.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Technologies:</span>{' '}
                      {project.technologies.join(', ')}
                    </p>
                  )}
                  {project.bullets && project.bullets.length > 0 && (
                    <ul className="list-disc list-outside ml-4 space-y-1 mt-1">
                      {project.bullets.map((bullet, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {education && education.length > 0 && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">
              Education
            </h2>
            <div className="space-y-3">
              {education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-sm text-foreground">{edu.degree}</h3>
                      <p className="text-sm text-muted-foreground">
                        {edu.institution}
                        {edu.location && ` • ${edu.location}`}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">{edu.graduationDate}</span>
                  </div>
                  {edu.gpa && (
                    <p className="text-xs text-muted-foreground">GPA: {edu.gpa}</p>
                  )}
                  {edu.highlights && edu.highlights.length > 0 && (
                    <ul className="list-disc list-outside ml-4 space-y-0.5 mt-1">
                      {edu.highlights.map((highlight, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground">
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </motion.div>
  );
};

export default ResumePreview;
